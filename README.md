# FrontDesk Agent

> A simulated front-desk agent that qualifies an enquiry in chat, scores intent, and books a slot.

Small service businesses lose enquiries after hours, and the ones that do arrive often lack the four answers needed to act: need, timeline, budget and contact details. This demo shows that first conversation end to end, in the browser.

🚀 **Live Interactive Demo:** [Launch App](https://frontdesk.productbyronee.me)
🌐 **Full Executive Portfolio:** [productbyronee.me](https://productbyronee.me)

![FrontDesk Agent home screen, Every enquiry, qualified and booked before your team wakes, with Run the 60-second demo and See the admin view buttons and dental, clinic, real estate and coaching options](docs/preview-desktop.jpg)

![Phone preview](docs/preview-phone.jpg)

## Who it is for

Owners and operators of dental, clinic, real estate and coaching businesses who want to see how an automated first response could qualify and book enquiries, and product builders studying that flow.

## What it does

- **Guided qualification chat:** asks about need, timeline, budget, name and phone, with quick-reply chips and free-text parsing.
- **Transparent lead scoring:** scores intent from 0 to 100, labelled Hot, Warm or Cold, with a visible breakdown.
- **FAQ answers:** answers common questions for each of the four business types from scripted data.
- **Slot picker:** offers calendar-style appointment slots, with Sundays closed, and confirms in chat.
- **Admin inbox:** shows the lead with status management and CSV export, using fictional sample leads.
- **Enquiry form:** captures interest in a real setup, with no payment taken anywhere in the app.

## What to try first

1. Pick a business type, then run the demo chat as a customer with a real need and budget.
2. Watch the lead score change as you answer, then choose a slot to confirm the booking.
3. Open the admin view to see the lead land in the inbox, and export it as CSV.

## Status

Simulated demo, enquiry only. Availability, leads and replies are scripted, so it proves the flow and scoring experience, not live AI quality or conversion. Demo data is fictional, stored only in your browser, and nothing is sent to a server. No payments are taken anywhere in this app, and no earnings or booking-volume guarantee is made.

## Run locally

Requires Node 18 or later. There are no dependencies to install.

```bash
npm run dev     # http://localhost:5173
npm test        # unit tests for scoring, slots, parsing and escaping
npm run build   # copies the static app to dist/
```

## Tech stack

Vanilla JavaScript and CSS, with pure logic in `src/logic.js`, the chat and admin interface in `src/main.js`, and zero-dependency scripts for serving and building.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first and run `npm test` before submitting. Keep the demo simulated and enquiry only, with no secrets, personal data or payment integrations.

## Licence

The [LICENSE](LICENSE) file contains MIT License text, copyright Ronee Medhi. GitHub currently reports the licence as NOASSERTION, so read the file itself for the exact wording.
