# Front desk: privacy text

Copy-paste wording for any website that runs the AI front desk. It describes what the system actually does (checked against the code on 23 Oct 2026). Replace the `[brackets]`.

> **Not legal advice.** This is plain, accurate wording about how the front desk handles data. A business should check it fits its own privacy policy, ideally with an adviser. Australian businesses with turnover under A$3M are often exempt from the Privacy Act, but clear disclosure is still good practice.

---

## 1. Short notice (next to the chat, or in its first message)

The chat already opens with: *"I'm an AI, so I can only answer from this website's content, and I'll link to where I found each answer."* If the business wants a privacy line too:

> This chat is answered by an AI assistant. Please don't share sensitive information. See our [privacy policy](#) for how chats are handled.

---

## 2. Privacy policy section

**AI chat assistant**

Our website has a chat assistant powered by artificial intelligence (AI). It answers questions using only the information on this website, and it can book a call or pass your details to us if you ask.

**What we collect**
- The messages you type in the chat.
- Your name, email address or phone number, only if you choose to give them (for example, to book a call or ask us to contact you).
- A random identifier stored in your browser, so a conversation can continue if you reload the page. It doesn't identify you personally, and the chat uses no cookies.
- A scrambled (hashed) version of your IP address, used only to stop the chat being flooded with messages. It's deleted after 2 days.

**How it's used**
- To answer your questions and, if you ask, to book a call or pass your enquiry to [Business name].
- To show [Business name] which questions the assistant couldn't answer, so the website's information can be improved.
- To find and fix problems with the assistant.

**Who processes it, and where**

| Provider | What for | Where |
|---|---|---|
| OpenAI | Generates the assistant's replies | United States |
| Supabase | Stores chats, enquiries and bookings | Singapore |
| Vercel | Runs the website and the chat | Singapore |
| Cal.com | Calendar bookings (only if you book) | [check the Cal.com account's data region] |
| Resend | Sends notification emails to [Business name] | Japan |
| Langfuse | Records how each reply was produced, for troubleshooting. Emails and phone numbers are removed first | Japan |

Under OpenAI's API terms, chat content isn't used to train OpenAI's models by default.

**How long we keep it**
- **Chat conversations** and questions the assistant couldn't answer: deleted automatically after **90 days**.
- **Enquiries and bookings** you choose to make: kept as business records until you ask us to delete them, or as long as we need them for our business.
- **Hashed IP data:** deleted after 2 days.

**Automated decisions**

The assistant doesn't make decisions about you that have legal or similarly significant effects. It answers questions from our website, and books calls or passes on your details only when you ask. Any decision about our services is made by a person at [Business name].

**Your choices**

You don't have to use the chat, and you don't have to give your contact details. To access or delete what you've shared with us, contact [Business name] at [email address].

---

## 3. Filled in for codelifewithharsh.com

Live on `/privacy` as section "AI chat assistant" (`app/(site)/privacy/page.tsx`). It shows only while the bubble is switched on (`NEXT_PUBLIC_DESK_WIDGET_KEY`). There, Cal.com's region reads "See Cal.com's privacy policy", and requests go through the Contact page.

Same as section 2, with:
- **[Business name]:** Harsh Goyal (codelifewithharsh)
- **[email address]:** harshgoyal1415@gmail.com

---

## Notes for Harsh (not for visitors)

- **Keep this true if the system changes:**
  - Retention is set by `tenants.settings.retentionDays` (default 90). The job runs daily: `app/api/desk/cron/retention`.
  - Providers or regions are listed in `.env.example` and ARCHITECTURE.md.
- **Before publishing, confirm two details:**
  - the Cal.com data region
  - Langfuse's trace retention on your plan, in Langfuse → Settings
- **Australian law (from 10 Dec 2026):** privacy policies must describe automated decisions that significantly affect individuals. The "Automated decisions" paragraph covers this for the current behaviour.
