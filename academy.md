# AI Academy by @codelifewithharsh — Website Spec

## Overview
This is the Academy section of Harsh Goyal's portfolio website. The academy is a platform for multiple courses — but right now, only one course is live: **AI Unlocked** (an AI bootcamp for teens). The page should feel premium, modern, and minimal. Think Apple-level clean design with dark theme (matching the @codelifewithharsh brand).

---

## Page Structure

### 1. HERO SECTION

**Heading:** `AI Academy`
**Subheading:** `by @codelifewithharsh`
**Tagline:** `The AI skills school won't teach.`
**CTA Button:** `Explore Courses ↓` (scrolls to courses section)

- Clean, dark background
- Subtle animated gradient or glow effect behind the heading
- Harsh's AI avatar on one side (placeholder image for now)
- The vibe should feel like a premium tech product launch, not a coaching institute

---

### 2. COURSES SECTION

**Section Title:** `Courses`
**Section Subtitle:** `Hands-on. Project-based. Built for the real world.`

Display courses as cards. Currently only ONE card is active. The layout should support more cards in the future (grid layout).

#### Course Card — AI Unlocked

- **Badge:** `NOW ENROLLING` (highlighted, accent color)
- **Course Name:** `AI Unlocked`
- **One-liner:** `From AI user to AI builder. In 5 sessions.`
- **Age Group:** `12–15 years`
- **Format:** `Live Online • Weekends`
- **Duration:** `5 Sessions • 1.5 hrs each`
- **CTA Button:** `View Details →`

Clicking "View Details" either expands the card or scrolls to a detailed section below.

#### Future Course Placeholder (Optional)

- A subtle "Coming Soon" card with:
  - `More courses dropping soon.`
  - `Follow @codelifewithharsh for updates.`
- This card should be visually muted/greyed out compared to the active course.

---

### 3. COURSE DETAIL SECTION — AI Unlocked

This section appears when someone clicks "View Details" on the course card, or it can be a separate section below.

#### 3a. What They'll Build (THE HOOK)

**Section Title:** `What your child walks away with`

Show as a visual grid of 6 items (icons + short text):

1. 🤖 **Personal AI Chatbot** — Built from scratch, shareable link
2. 🎵 **AI-Generated Song** — Their own lyrics, real produced track
3. 🧠 **Trained ML Model** — Image recognition they trained themselves
4. 🎙️ **Study Podcast** — Their textbook turned into audio
5. 🎨 **AI Avatar & Resume** — Professional creative profile
6. 📊 **AI Presentation** — Built in 60 seconds using Gamma

This section alone should convince a parent. The tangible outputs are the selling point.

#### 3b. 5-Session Journey

Show as a horizontal timeline or vertical steps:

| # | Session | One-liner |
|---|---------|-----------|
| 1 | What is AI, really? | Demos, basics, first AI song |
| 2 | Talk to AI Like a Pro | Prompt engineering + competitions |
| 3 | Your AI Toolbox | 8+ tools for school & creativity |
| 4 | Train Your Own AI | Build real image recognition |
| 5 | Build, Create, Graduate | Personal AI agent + showcase |

Keep it visual and clean. No paragraphs. Just session number, name, and one short line.

#### 3c. Quick Details

Show as a clean info strip or small cards:

- **Batch Size:** 5–8 students
- **Age:** 12–15 years (Class 7–10)
- **Mode:** Live on Google Meet
- **Schedule:** Weekends, June 2026
- **Requires:** Laptop + Internet + Curiosity
- **Language:** Hinglish

#### 3d. Enrol CTA

**Text:** `Next batch starts June 2026 · Limited seats`
**Primary Button:** `Enrol via WhatsApp →` (links to `https://wa.me/917717418723?text=Hi%20Harsh%2C%20I%E2%80%99m%20interested%20in%20AI%20Unlocked%20for%20my%20child.%20Please%20share%20the%20course%20details%2C%20schedule%2C%20fees%2C%20and%20next%20batch%20availability.`)
**Secondary Link:** `DM on Instagram →` (links to Instagram profile)

---

### 4. ABOUT THE INSTRUCTOR

**Section Title:** `Meet Harsh`

Keep this extremely minimal:

- Photo (real photo, not avatar)
- **Harsh Goyal**
- `Software Engineer at Zeta • BITS Pilani '24`
- `Teaching AI to thousands on Instagram. Now teaching it to your kids.`
- Instagram link: `@codelifewithharsh`

That's it. No bio. No long story. The three facts (BITS, Zeta, Instagram) do all the work.

---

### 5. FOOTER

- `AI Academy by @codelifewithharsh`
- Instagram link
- WhatsApp contact link
- `© 2026`

---

## Design Notes

### Theme
- **Dark mode primary** (deep navy/charcoal — `#0F172A` or similar)
- **Accent:** Purple (`#7C3AED`) — matches the slide deck and brand
- **Secondary accent:** Pink (`#EC4899`) or Yellow (`#FACC15`) for highlights
- **Text:** White and light gray
- **Font:** Clean sans-serif (Inter, DM Sans, or similar)

### Vibe
- Minimal. Not cluttered. Lots of whitespace (or dark-space).
- Should feel like a tech product page, not an ed-tech landing page
- No stock photos. No generic illustrations of kids with laptops.
- Subtle animations welcome (fade-in on scroll, hover effects on cards)
- Mobile-first — most parents will open this from a WhatsApp link on their phone

### What to AVOID
- No long paragraphs of text
- No testimonial section (we don't have any yet — will add after first batch)
- No pricing on the page (handled in WhatsApp conversation)
- No registration form (WhatsApp is the enrollment method)
- No "we" language — use "I" (it's one person, that's the strength)
- No stock imagery at all

---

## Pages / Routes

- `/academy` — The main academy page (everything described above)
- The academy page should be accessible from the main portfolio site via a floating button or nav link labeled "Academy"

---

## Assets Needed

1. Harsh's real photo (for instructor section)
2. Harsh's AI avatar (for hero section)
3. Course thumbnail/cover image for AI Unlocked card (can be AI-generated)

All images are placeholders for now — use colored divs or gradient placeholders.

---

## Summary

The page should answer 3 questions in under 30 seconds:
1. **What is this?** → AI Academy that teaches teens real AI skills
2. **What will my child get?** → 6 tangible projects they can show off
3. **How do I enrol?** → WhatsApp message, one tap

Everything else is secondary.
