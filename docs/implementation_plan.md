# AI Omnichannel Auto-Responder SaaS Architecture Plan

The goal is to build a production-ready, multi-tenant application that handles missed calls, intelligently engages with leads via both SMS and WhatsApp, and provides a real-time Next.js dashboard for human operators to monitor and take over conversations.

## Proposed System Architecture

### 1. The Omnichannel Messaging Engine (SMS + WhatsApp)
To create a seamless workflow, you must decouple the *business logic* from the *transport channel*. Both SMS and WhatsApp will be normalized into a single `Conversation` model in your database.

**The "Waterfall Profile" Strategy:**
1. **Missed Call Detected:** Twilio fires the `no-answer` webhook to your backend.
2. **Channel Attempt 1 (WhatsApp):** Your system first attempts to send a pre-approved Meta WhatsApp "Template Message" (e.g., *"Hi, sorry we missed your call. How can we help today?"*) to the caller's number.
3. **Fallback (SMS):** If the Twilio API returns an error indicating the number is not registered on WhatsApp, the backend instantly catches the error and falls back to sending a standard SMS.
4. **Unified Threading:** Regardless of whether the customer replies via SMS or WhatsApp, the inbound webhook pushes the message to the unified `Messages` database table. The Next.js frontend will display it as a single continuous thread, similar to how iMessage handles green vs. blue bubbles natively.
5. **Direct Inbound Support:** If a user never calls and instead reaches out directly via WhatsApp first (e.g., via a website link or QR code), Twilio hits the same webhook. The system instantly creates a new `Conversation`, sets it to `bot_active`, and the AI takes over the inquiry.

### 2. State Management & The Human Handoff Protocol
The system must know when the AI should reply and when it should stay silent because a human has taken over.

**Database Structure (Prisma/PostgreSQL concept):**
*   `Tenant`: The business owner's account (e.g., the Tree Trimming company).
*   `Contact`: The customer who called (Phone number, Name, Lead Score).
*   `Conversation`: Links Tenant and Contact. Contains a crucial field: `status` (`'bot_active' | 'human_active' | 'resolved'`).
*   `Message`: The individual chat bubbles (`body`, `channel: 'sms'|'whatsapp'`, `sender: 'ai'|'human'|'customer'`).

**The Handoff Workflow:**
1.  **AI Mode:** While `status == 'bot_active'`, every time a customer messages, the backend adds it to the database, sends the chat history to the LLM (GPT-4o), and dispatches the LLM's response back via the active channel.
2.  **Triggering Handoff:** If the LLM determines the user is frustrated, requests a human, or books a highly specific quote, it calls an internal tool/function `escalate_to_human()`.
3.  **Handoff Execution:** The system updates `status = 'human_active'`. The AI is now explicitly muted. It sends one final message: *"Let me grab a team member for you."*
4.  **Agent Dashboard (Next.js):** The human operator sees the conversation light up in their Next.js interface. When the human types a reply, the backend checks the last used channel (SMS or WhatsApp) and dispatches the message down that same pipe.

### 3. The Next.js Technical Stack & Frontend Interface
Because this requires conversations to appear instantly without refreshing the page, the Next.js app needs real-time capabilities.

*   **Framework:** Next.js (App Router) for the dashboard, Server Actions, and API routes (for receiving Twilio webhooks).
*   **Database & ORM:** PostgreSQL managed via Prisma or Drizzle ORM.
*   **Real-time Engine:** **Supabase** (which provides out-of-the-box PostgreSQL realtime listeners) or **Pusher**. This allows the React frontend to subscribe to the `Messages` table. The moment Twilio drops a new inbound text into the database, the agent's screen updates instantly.
*   **UI Components:** TailwindCSS and Shadcn/UI for a clean, Slack-like or Intercom-like chat interface.
    *   *Left Sidebar:* List of active conversations, sorted by urgency or "Unread/Needs Human".
    *   *Middle Pane:* The chat UI. Each bubble has a small icon indicating if it was sent via SMS (green text icon) or WhatsApp (green phone icon), and whether the AI or a Human replied.
    *   *Right Pane:* Customer CRM details (AI-extracted intent, requested appointment time, contact info).

### 4. Headless Subsystems (CRM & Billing)
To keep the application lightweight but highly functional, the Next.js app will act as a unified "Single Pane of Glass" by integrating with headless APIs:
*   **Billing/Subscription Management:** Managed via APIs from platforms like Stripe or LemonSqueezy. The Next.js dashboard fetches subscription status, handles plan upgrades, and displays revenue natively.
*   **CRM (Customer Relationship Management):** Managed via APIs from platforms like HubSpot or Attio. The Next.js app retrieves contact histories via API and pushes updates straight back to the CRM. Users never context-switch between applications.

## User Review Required

> [!WARNING]
> **WhatsApp Meta Compliance**
> WhatsApp has a very strict anti-spam policy. You cannot send arbitrary "first messages" to users over WhatsApp. When the system initiates the chat after a missed call, you **must** use a pre-approved "Template Message". Once the customer replies to that template, a 24-hour window opens up where the AI and Human agents can say whatever they want. 

## Open Questions

1. **Real-time Infrastructure:** Do you have a preference for real-time syncing? (e.g., Supabase Postgres subscriptions vs. external services like Pusher vs. polling?)
2. **Channel Preference:** Do you agree with the "Waterfall" approach (Try WhatsApp first, fallback to SMS), or should we just ask the business owner to configure a preferred default channel per tenant?
3. **AI Provider:** Are we aiming to build the AI brain using OpenAI (GPT-4o) or Anthropic (Claude 3.5)?

## Verification Plan

### Phase 1: Core Plumbing
- Set up Twilio Sandbox for WhatsApp and standard SMS.
- Build Next.js API routes to catch Twilio webhooks and execute the fallback logic.
- Verify that sending a text to the Twilio number logs it in the database via the webhook.

### Phase 2: AI & Handoff Integration
- Connect the AI orchestrator to intercept incoming messages.
- Implement the "Function Call" for `escalate_to_human()`.
- Verify that once escalated, the AI stops responding to further incoming messages on that thread.

### Phase 3: Next.js Real-time Dashboard
- Build the chat interface.
- Implement the websocket/real-time layer to ensure the dashboard instantly reflects new messages and allows the human agent to reply out.
