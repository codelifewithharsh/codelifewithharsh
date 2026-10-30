// Owner dashboard queries. Everything runs through withTenant() as desk_app,
// so RLS limits every read to the signed-in owner's tenant. Eval traffic
// (source = 'eval', visitor_id 'eval:…') is hidden unless asked for.

import { withTenant } from "./db";

export type Overview = {
  conversations: number;
  visitorMessages: number;
  bookings: number;
  leads: number;
  handoffs: number;
  unanswered: number;
};

export type ConversationRow = { id: string; startedAt: Date; lastMessageAt: Date; visitorMessages: number; firstMessage: string; outcome: string | null };
export type LeadRow = { id: string; name: string; email: string | null; phone: string | null; need: string; createdAt: Date; conversationId: string | null };
export type BookingRow = { id: string; name: string; email: string; startTime: Date; status: string; createdAt: Date; conversationId: string | null };
export type HandoffRow = { id: string; reason: string; summary: string; createdAt: Date; conversationId: string | null };
export type GapCluster = { label: string; count: number; lastAsked: Date; examples: string[] };

const DAY_RANGE = 30;

export async function loadDashboard(tenantId: string, opts: { includeEval?: boolean } = {}) {
  const ev = !!opts.includeEval;
  return withTenant(tenantId, async (tx) => {
    // Inlined, not a bind parameter: parameters cost an extra round trip to
    // resolve their types, which would undo the batching below. DAY_RANGE is a constant.
    const since = tx.unsafe(`now() - interval '${DAY_RANGE} days'`);
    const sourceOk = ev ? tx`true` : tx`source = 'chat'`;
    const visitorOk = ev ? tx`true` : tx`c.visitor_id not like 'eval:%'`;

    // Sent together: postgres.js pipelines concurrent queries on the
    // transaction's connection, so this costs ~one round trip instead of six.
    const [[overview], conversations, leads, bookings, handoffs, unanswered] = await Promise.all([
      tx<Overview[]>`
      select
        (select count(*)::int from desk.conversations c where c.started_at > ${since} and ${visitorOk}) as conversations,
        (select count(*)::int from desk.messages m join desk.conversations c on c.id = m.conversation_id
           where m.role = 'user' and m.created_at > ${since} and ${visitorOk}) as "visitorMessages",
        (select count(*)::int from desk.bookings where status = 'booked' and created_at > ${since} and ${sourceOk}) as bookings,
        (select count(*)::int from desk.leads where created_at > ${since} and ${sourceOk}) as leads,
        (select count(*)::int from desk.handoffs where created_at > ${since} and ${sourceOk}) as handoffs,
        (select count(*)::int from desk.unanswered_questions where created_at > ${since} and ${sourceOk}) as unanswered
      `,
      tx<ConversationRow[]>`
      select c.id, c.started_at as "startedAt", c.last_message_at as "lastMessageAt",
        (select count(*)::int from desk.messages m where m.conversation_id = c.id and m.role = 'user') as "visitorMessages",
        coalesce((select left(m.content, 140) from desk.messages m where m.conversation_id = c.id and m.role = 'user'
                  order by m.created_at limit 1), '') as "firstMessage",
        case
          when exists (select 1 from desk.bookings b where b.conversation_id = c.id) then 'booking'
          when exists (select 1 from desk.handoffs h where h.conversation_id = c.id) then 'handoff'
          when exists (select 1 from desk.leads l where l.conversation_id = c.id) then 'lead'
        end as outcome
      from desk.conversations c
      where ${visitorOk}
      order by c.last_message_at desc
      limit 25
      `,
      tx<LeadRow[]>`
      select id, name, email, phone, need, created_at as "createdAt", conversation_id as "conversationId"
      from desk.leads where ${sourceOk} order by created_at desc limit 25
      `,
      tx<BookingRow[]>`
      select id, name, email, start_time as "startTime", status, created_at as "createdAt", conversation_id as "conversationId"
      from desk.bookings where ${sourceOk} order by start_time desc limit 25
      `,
      tx<HandoffRow[]>`
      select id, reason, summary, created_at as "createdAt", conversation_id as "conversationId"
      from desk.handoffs where ${sourceOk} order by created_at desc limit 25
      `,
      tx<{ question: string; createdAt: Date; embedding: string | null }[]>`
      select question, created_at as "createdAt", embedding::text as embedding
      from desk.unanswered_questions where ${sourceOk} and created_at > now() - interval '90 days'
      order by created_at desc limit 300
      `,
    ]);

    return { overview, conversations, leads, bookings, handoffs, gaps: clusterQuestions(unanswered) };
  });
}

const parseVector = (s: string) => s.slice(1, -1).split(",").map(Number);
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
const norm = (a: number[]) => Math.sqrt(dot(a, a));

/**
 * Gaps report: greedy clustering of unanswered questions by cosine similarity
 * of their embeddings (newest first). Questions without an embedding are
 * grouped by exact (normalised) text. Enough for the tens-to-hundreds of
 * questions a small business sees.
 */
export function clusterQuestions(
  rows: { question: string; createdAt: Date; embedding: string | number[] | null }[],
  threshold = 0.8
): GapCluster[] {
  type C = { centroid: number[] | null; key: string; items: { q: string; at: Date }[] };
  const clusters: C[] = [];
  for (const r of rows) {
    const v = r.embedding == null ? null : typeof r.embedding === "string" ? parseVector(r.embedding) : r.embedding;
    const key = r.question.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
    let best: C | null = null;
    let bestSim = threshold;
    for (const c of clusters) {
      if (v && c.centroid) {
        const sim = dot(v, c.centroid) / (norm(v) * norm(c.centroid));
        if (sim >= bestSim) {
          best = c;
          bestSim = sim;
        }
      } else if (!v && !c.centroid && c.key === key) {
        best = c;
        break;
      }
    }
    if (best) {
      if (v && best.centroid) {
        const n = best.items.length;
        best.centroid = best.centroid.map((x, i) => (x * n + v[i]) / (n + 1));
      }
      best.items.push({ q: r.question, at: r.createdAt });
    } else {
      clusters.push({ centroid: v, key, items: [{ q: r.question, at: r.createdAt }] });
    }
  }
  return clusters
    .map((c) => ({
      label: c.items[0].q,
      count: c.items.length,
      lastAsked: c.items.reduce((m, i) => (i.at > m ? i.at : m), c.items[0].at),
      examples: [...new Set(c.items.map((i) => i.q))].slice(0, 4),
    }))
    .sort((a, b) => b.count - a.count || b.lastAsked.getTime() - a.lastAsked.getTime());
}

export async function loadConversation(tenantId: string, conversationId: string) {
  return withTenant(tenantId, async (tx) => {
    const [[conv], messages] = await Promise.all([
      tx<{ id: string; startedAt: Date; visitorId: string }[]>`
        select id, started_at as "startedAt", visitor_id as "visitorId" from desk.conversations where id = ${conversationId}
      `,
      tx<{ role: string; content: string; sources: { n: number; url: string; title: string }[]; createdAt: Date; toolResults: ToolResult[] | null }[]>`
        select role, content, sources, created_at as "createdAt",
          case when role = 'tool' then (
            select jsonb_agg(jsonb_build_object('toolName', p->>'toolName', 'value', p->'output'->'value'))
            from jsonb_array_elements(case when jsonb_typeof(model_message->'content') = 'array' then model_message->'content' else '[]'::jsonb end) p
            where p->>'type' = 'tool-result'
          ) end as "toolResults"
        from desk.messages where conversation_id = ${conversationId}
        order by created_at, id
      `,
    ]);
    if (!conv) return null;
    const rows = messages.map(({ toolResults, ...m }) => {
      if (m.role !== "tool" || !toolResults?.length) return m;
      // Shop tools and gap logging read better as a sentence than as their JSON output.
      const described = toolResults.map(describeShopTool);
      return described.every(Boolean) ? { ...m, content: described.join("\n") } : m;
    });
    return { conversation: conv, messages: rows.filter((m) => m.content.trim()) };
  });
}

type ToolResult = { toolName: string; value: unknown };
type ShownProduct = { handle: string; name: string; price: number; url: string };

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** One line for a tool result that reads better as a sentence (shop tools, mark_unanswered); null for the rest. */
export function describeShopTool({ toolName, value }: ToolResult): string | null {
  const v = (value ?? {}) as { products?: ShownProduct[]; shown?: boolean | number; label?: string };
  if (toolName === "show_products") {
    const items = (v.products ?? []).map((p) => `${p.name} (${inr(p.price)})`);
    return items.length ? `Showed product cards: ${items.join(", ")}` : "Tried to show products (none matched)";
  }
  if (toolName === "share_link") return v.shown ? `Shared button: ${v.label}` : "Link not shown again (already shared)";
  if (toolName === "mark_unanswered") return "Logged as an unanswered question (gaps report)";
  return null;
}

export type ShopInsights = {
  /** Product cards shown, all conversations together. */
  productsShown: number;
  topProducts: { handle: string; name: string; url: string; count: number }[];
  linkShares: { label: string; count: number }[];
  /** Per conversation: "products", plus the label of each link shared. */
  conversationTags: Record<string, string[]>;
  /** Start time of each conversation in the window (activity chart). */
  startedAt: Date[];
  /** How each conversation ended, one bucket each: products shown wins, then a gap, else answered. */
  outcomes: { products: number; answered: number; unanswered: number };
};

/** Shop mode: what the assistant showed and shared, read from its saved tool results. */
export async function loadShopInsights(tenantId: string, opts: { includeEval?: boolean } = {}): Promise<ShopInsights> {
  const ev = !!opts.includeEval;
  const [rows, started, gapConversations] = await withTenant(tenantId, (tx) => {
    const since = tx.unsafe(`now() - interval '${DAY_RANGE} days'`);
    const visitorOk = ev ? tx`true` : tx`c.visitor_id not like 'eval:%'`;
    const sourceOk = ev ? tx`true` : tx`source = 'chat'`;
    return Promise.all([
      tx<{ conversationId: string; toolName: string; value: { products?: ShownProduct[]; shown?: boolean; label?: string } }[]>`
      select m.conversation_id as "conversationId", p->>'toolName' as "toolName", p->'output'->'value' as value
      from desk.messages m
      join desk.conversations c on c.id = m.conversation_id
      cross join lateral jsonb_array_elements(
        case when jsonb_typeof(m.model_message->'content') = 'array' then m.model_message->'content' else '[]'::jsonb end
      ) p
      where m.role = 'tool' and m.created_at > ${since} and ${visitorOk}
        and p->>'type' = 'tool-result' and p->>'toolName' in ('show_products', 'share_link')
    `,
      tx<{ id: string; startedAt: Date }[]>`
      select c.id, c.started_at as "startedAt" from desk.conversations c where c.started_at > ${since} and ${visitorOk}
    `,
      tx<{ conversationId: string }[]>`
      select distinct conversation_id as "conversationId" from desk.unanswered_questions
      where conversation_id is not null and created_at > ${since} and ${sourceOk}
    `,
    ]);
  });

  const products = new Map<string, ShopInsights["topProducts"][number]>();
  const links = new Map<string, number>();
  const tags: Record<string, Set<string>> = {};
  let productsShown = 0;
  for (const r of rows) {
    const t = (tags[r.conversationId] ??= new Set());
    if (r.toolName === "show_products") {
      for (const p of r.value?.products ?? []) {
        productsShown++;
        const e = products.get(p.handle) ?? { handle: p.handle, name: p.name, url: p.url, count: 0 };
        e.count++;
        products.set(p.handle, e);
      }
      if (r.value?.products?.length) t.add("products");
    } else if (r.value?.shown && r.value.label) {
      links.set(r.value.label, (links.get(r.value.label) ?? 0) + 1);
      t.add(r.value.label);
    }
  }
  const gaps = new Set(gapConversations.map((g) => g.conversationId));
  const outcomes = { products: 0, answered: 0, unanswered: 0 };
  for (const c of started) {
    if (tags[c.id]?.has("products")) outcomes.products++;
    else if (gaps.has(c.id)) outcomes.unanswered++;
    else outcomes.answered++;
  }
  return {
    startedAt: started.map((c) => c.startedAt),
    outcomes,
    productsShown,
    topProducts: [...products.values()].sort((a, b) => b.count - a.count),
    linkShares: [...links].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count),
    conversationTags: Object.fromEntries(Object.entries(tags).map(([k, v]) => [k, [...v]])),
  };
}
