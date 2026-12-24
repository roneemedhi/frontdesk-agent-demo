# FrontDesk Agent — Lead Qualification + Appointment-Setting Demo

A working, simulated front-desk agent for **dental, clinic, real estate and coaching** businesses. It qualifies a lead in a chat (need → timeline → budget → name → phone), scores intent transparently (0–100, Hot/Warm/Cold), answers FAQs, books a calendar-style slot, and drops the lead into an admin inbox with status management and CSV export.

**Enquiry-only. No payments are taken anywhere in this app.** Demo data is fictional and stored only in the visitor's browser (`localStorage`); nothing is sent to a server.

🚀 **Live Interactive Demo:** [Launch App](https://idempotent-order-engine.pages.dev)  
🌐 **Full Executive Portfolio:** [productbyronee.me](https://productbyronee.me)

## Run it (₹0, zero dependencies)

```bash
npm run dev     # http://localhost:5173
npm test        # node:test unit tests for scoring / slots / parsing / XSS escaping
npm run build   # copies static app to dist/
```

Requires Node ≥ 18. No `npm install` needed — vanilla JS/CSS by design, so it can be hosted on any static free tier after approval.

## What's inside

| Piece | Detail |
|---|---|
| `src/logic.js` | Pure, tested logic: vertical scripts, FAQ data, lead scoring, intent parsing, slot generation, seed leads |
| `src/main.js` | Chat state machine, quick-reply chips + free-text parsing, score ring/breakdown, slot picker, admin inbox, CSV export, enquiry form |
| `src/styles.css` | Original editorial design (ivory / deep teal / coral / gold, serif display type), floating nav pill, 3D-tilt chat card, dark mode, reduced-motion, responsive phone → ultrawide |
| `tests/` | 7 unit tests covering hot/cold scoring, slot rules (no Sundays), intent parsing, XSS escaping |
| `scripts/` | Zero-dependency dev server + static build |

## Admin access

The page includes `https://auth.productbyronee.me/admin-check.js` and listens for the `admin-unlocked` event to show full-access admin state. **No password is hardcoded** — in production the admin view must be gated server-side by that shared auth service. In this public demo the inbox is visible with fictional leads (fictional leads) so it can be evaluated end to end.

## Production path (not in this demo, needs approval first)

1. Server-side LLM + business knowledge base (RAG with citations) replacing the scripted state machine, with hallucination guardrails and human handoff.
2. Real calendar (Google Calendar / Cal.com) + WhatsApp Business API for confirmations and reminders.
3. CRM/webhook push for Hot leads, consent + DPDP-compliant data handling, audit logs.
4. Payments only if/when explicitly approved with fixed-amount, server-verified links — never payer-entered amounts.

## Honest limits

This is a simulation: availability, leads and replies are scripted, so it proves the flow and scoring UX, not live AI quality or conversion. No earnings or booking-volume guarantee is made.

MIT licensed. © Ronee Medhi · [productbyronee.me](https://productbyronee.me) · [LinkedIn](https://www.linkedin.com/in/roneemedhi)
