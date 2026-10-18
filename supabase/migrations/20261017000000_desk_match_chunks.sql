-- Front desk: hybrid retrieval (pgvector + Postgres full-text, merged with RRF).
--
-- SECURITY INVOKER on purpose: it runs as `desk_app`, so the RLS policies on
-- `chunks` and `documents` limit results to the current tenant. No tenant
-- argument exists, so there's nothing for a caller to get wrong.

create or replace function desk.match_chunks(
  query_embedding extensions.vector(1536),
  query_text      text,
  match_count     int default 5,
  candidate_count int default 20,
  rrf_k           int default 60
)
returns table (
  chunk_id     uuid,
  document_id  uuid,
  url          text,
  title        text,
  heading_path text,
  content      text,
  similarity   double precision,  -- cosine similarity, for every returned row
  text_score   double precision,  -- ts_rank_cd, null if not a full-text hit
  vector_rank  int,               -- 1-based rank in the vector list, null if absent
  text_rank    int,               -- 1-based rank in the full-text list, null if absent
  rrf_score    double precision
)
language sql
stable
security invoker
-- `<=>` lives in `extensions`. Callers should `set local hnsw.iterative_scan =
-- relaxed_order` first (lib/desk/retrieval does) so the HNSW scan keeps
-- returning candidates when RLS filters out other tenants' rows. Supabase
-- won't let a non-superuser attach that setting to the function itself.
set search_path = desk, extensions, pg_catalog
as $$
  with
  vector_hits as materialized (
    select c.id, c.embedding <=> query_embedding as distance
    from desk.chunks c
    order by c.embedding <=> query_embedding
    limit candidate_count
  ),
  vector_ranked as (
    select id, row_number() over (order by distance) as rank
    from vector_hits
  ),
  -- websearch_to_tsquery parses the visitor's text safely. Its terms are then
  -- OR-ed, because AND-ing every word of a natural-language question rarely
  -- matches anything; ts_rank_cd still rewards chunks that match more terms.
  query as (
    select nullif(
      replace(websearch_to_tsquery('english', query_text)::text, ' & ', ' | '),
      ''
    ) as q
  ),
  text_hits as (
    select c.id, ts_rank_cd(c.tsv, to_tsquery('english', query.q)) as score
    from desk.chunks c, query
    where query.q is not null
      and c.tsv @@ to_tsquery('english', query.q)
    order by score desc
    limit candidate_count
  ),
  text_ranked as (
    select id, score, row_number() over (order by score desc) as rank
    from text_hits
  ),
  fused as (
    select
      coalesce(v.id, t.id) as id,
      v.rank as vector_rank,
      t.rank as text_rank,
      t.score as text_score,
      coalesce(1.0 / (rrf_k + v.rank), 0) + coalesce(1.0 / (rrf_k + t.rank), 0) as rrf_score
    from vector_ranked v
    full outer join text_ranked t on t.id = v.id
  )
  select
    c.id,
    c.document_id,
    d.url,
    d.title,
    c.heading_path,
    c.content,
    1 - (c.embedding <=> query_embedding),
    f.text_score,
    f.vector_rank::int,
    f.text_rank::int,
    f.rrf_score::double precision
  from fused f
  join desk.chunks c on c.id = f.id
  join desk.documents d on d.id = c.document_id
  order by f.rrf_score desc, c.id
  limit match_count
$$;

revoke all on function desk.match_chunks(extensions.vector, text, int, int, int) from public, anon, authenticated;
grant execute on function desk.match_chunks(extensions.vector, text, int, int, int) to desk_app;
