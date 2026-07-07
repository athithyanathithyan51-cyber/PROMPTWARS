# Smart Bharat — AI-Powered Civic Companion
### DEVENGERS PromptWars 2026 Submission

---

## 1. Problem Understanding

Citizens in India often struggle to navigate government services — finding the right scheme, understanding document requirements, or reporting civic issues through fragmented, unclear channels. Smart Bharat solves this by giving every citizen a single AI-powered entry point to government services, personalized scheme discovery, and civic issue reporting, in their own language.

- **Target user:** Any Indian citizen seeking government service information, scheme eligibility, or a way to report local civic issues.
- **Why this approach:** A single conversational AI interface removes the need to know which department or portal to visit — the citizen just asks, in plain language, in the language they're comfortable with.

---

## 2. Solution Overview

**One-line pitch:** An AI civic companion that answers government service questions, recommends personalized schemes, and lets citizens report and track public issues — in 5 Indian languages.

**Core features:**
- AI chat assistant (Gemini 2.5 Flash) for government service, scheme, and document queries
- Personalized scheme recommendation engine based on age, occupation, and state
- Civic issue reporting with in-session complaint tracking
- Multilingual responses (English, Hindi, Tamil, Bengali, Marathi)
- Quick-access cards for common queries (Birth Certificate, PM Awas Yojana, etc.)

**Differentiator:** Rather than a static FAQ or a rigid form-based portal, the AI layer adapts explanations to the citizen's language and personal profile — turning a one-size-fits-all government website into a personalized conversation.

---

## 3. Architecture

```
[Citizen] → [Next.js Frontend] → [/api/chat API Route] → [Gemini 2.5 Flash API] → [Response rendered in chat]
```

- **Frontend:** Next.js (App Router) + Tailwind CSS, single-page app with tabbed panels (Chat / Schemes Finder / Report Issue / Complaints)
- **Backend:** One serverless API route (`/api/chat`) that proxies requests to Gemini — this keeps the API key server-side only, never exposed to the browser
- **AI model:** Gemini 2.5 Flash, via Google's Generative Language API
- **Data flow:** User input (chat message or form data) → formatted into a Gemini `contents` payload with a task-specific system instruction → response text extracted and rendered back into the relevant UI panel

---

## 4. Tech Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js (App Router), Tailwind CSS |
| Backend | Next.js API Route (serverless) |
| AI/API | Google Gemini 2.5 Flash |
| Deployment | Vercel |
| Version control | GitHub (public repo) |

---

## 5. Prompt Engineering / AI Workflow

### Prompt 1 — Core civic assistant system prompt
- **Initial approach:** A generic instruction like "You are a helpful assistant" was considered, but this risked vague, generic answers with no civic focus.
- **Problem with it:** Too broad — no guarantee of accuracy or appropriate tone for government-related queries, and no language-switching behavior.
- **Refined version:**
  > "You are Smart Bharat, an AI civic assistant for Indian citizens. Explain government services, schemes, and document requirements in simple, clear language. Be helpful, accurate, and concise. If asked in a specific language, respond fully in that language."
- **Why the refinement worked:** Explicitly anchoring the assistant's identity and domain ("civic assistant," "government services, schemes, document requirements") narrows the model's responses to relevant, on-topic answers, while the "simple, clear language" instruction keeps explanations accessible to citizens unfamiliar with bureaucratic jargon.

### Prompt 2 — Multilingual response handling
- **Initial approach:** Considered building a separate translation layer after generating an English response.
- **Problem with it:** Adds latency (two model calls instead of one) and risks translation quality loss compared to native generation in the target language.
- **Refined version:** Append a dynamic instruction to the system prompt based on the selected language: `"Respond in [selected language]."`
- **Why the refinement worked:** Gemini natively generates fluent, contextually accurate responses in the target language in a single call — no separate translation step needed, keeping the system simple and fast.

### Prompt 3 — Personalized scheme recommendations
- **Initial approach:** A generic "list government schemes" prompt with no user context.
- **Problem with it:** Produces a static, one-size-fits-all list regardless of who's asking — not truly "personalized."
- **Refined version:** Structure the prompt to include the citizen's actual profile data (age, occupation, state) and explicitly request 3-4 schemes with eligibility reasoning:
  > "Based on this citizen profile — Age: [age], Occupation: [occupation], State: [state] — recommend 3-4 relevant Indian government schemes with a one-line eligibility explanation for each."
- **Why the refinement worked:** Injecting structured user data directly into the prompt lets Gemini reason about actual eligibility fit rather than returning a generic list, directly satisfying the "recommend relevant public services" requirement in the problem statement.

### Overall prompting strategy
- Each feature (chat, schemes, language) uses a **purpose-specific system instruction** rather than one shared generic prompt — this keeps responses focused and reduces off-topic or hallucinated answers.
- Language switching is handled via **prompt composition** (appending an instruction) rather than a separate model or translation pipeline, keeping the architecture simple within the time constraints of the hackathon.
- Edge cases (e.g., no API key configured, malformed request body) are handled with explicit error responses from the API route rather than silent failures, so the frontend can surface clear error messages instead of crashing.

---

## 6. Security & Implementation Notes

- [x] No API keys or secrets committed to GitHub — verified via `.gitignore` (`.env*` excluded) and `git status` before every commit
- [x] All keys configured via Vercel environment variables, read server-side only through `process.env.GEMINI_API_KEY`
- [x] Input validation on the API route (`messages` array required, structured error responses on invalid input)
- [x] No user input is ever directly interpolated into executable code — it's passed as plain text content to the Gemini API only

---

## 7. Setup / How to Run Locally

```bash
git clone https://github.com/athithyanathithyan51-cyber/PROMPTWARS
cd PROMPTWARS
npm install
# create a .env.local file with:
# GEMINI_API_KEY=your_key_here
npm run dev
```

---

## 8. Known Limitations

- Complaint tracking is session-based only (React state) — no persistent database, so complaints reset on page reload. This was a deliberate scope decision to keep the build achievable within the 4-hour window.
- Scheme recommendations are generated live by the AI model rather than sourced from a verified government database — responses should be treated as a starting point for research, not authoritative eligibility confirmation.
- Occasional transient `503 Service Unavailable` errors can occur on Gemini's free tier under load; a simple retry resolves this.

---

## 9. Links

- **GitHub repo (public):** https://github.com/athithyanathithyan51-cyber/PROMPTWARS
- **Live deployed link:** https://promptwars-rho.vercel.app/

---

## Final Submission Checklist

- [x] Public GitHub repo is live and updated
- [x] Deployment link opens and works correctly
- [x] API keys configured in deployment platform, NOT in GitHub
- [x] All features tested end-to-end, no runtime errors
- [x] AI responses generate correctly
- [x] Registered on Hack2Skill
- [x] This README/prompt-workflow doc is filled in completely