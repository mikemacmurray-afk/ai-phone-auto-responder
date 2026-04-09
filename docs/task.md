# Implementation Checklist

- `[/]` **Phase 1: Core Plumbing & Setup**
  - `[x]` Initialize Next.js application
  - `[x]` Install necessary dependencies (Prisma, Twilio, etc.)
  - `[x]` Define Prisma Database Schema (Tenant, Contact, Conversation, Message)
  - `[x]` Stub out the Next.js API route to catch Twilio webhooks (`/api/webhooks/twilio`)
  - `[/]` Implement the "Waterfall" logic (Try WhatsApp -> Fallback to SMS)
- `[ ]` **Phase 2: AI & Handoff Integration**
  - `[ ]` Integrate OpenRouter for dynamic model routing
  - `[ ]` Implement `escalate_to_human()` function call logic
  - `[ ]` Add middleware/logic to halt AI when `status == 'human_active'`
- `[ ]` **Phase 3: Next.js Real-time Dashboard**
  - `[ ]` Set up styling (Tailwind, modern aesthetic)
  - `[ ]` Build Agent Dashboard Layout (Sidebar, Chat Window, CRM panel)
  - `[ ]` Implement real-time channel (Supabase/polling) to update chat automatically
  - `[ ]` Add ability for human agent to send messages outbound through Twilio
  - `[ ]` Build Tenant Configuration UI (Toggle AI, edit prompts, update static replies, select LLM model)

## Current Progress
- Starting Phase 1 by initializing the Next.js application framework.
