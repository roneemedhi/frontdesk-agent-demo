// Pure, testable logic for the simulated qualification agent. No network, no keys.
export const VERTICALS = {
  dental: {
    id:'dental', label:'Dental clinic', emoji:'🦷', business:'Brightpath Dental Studio',
    tagline:'Implants, aligners & pain-free dentistry',
    needs:['Tooth pain / urgent','Implant consultation','Aligners / braces','Cleaning & check-up','Whitening'],
    budgets:['Under ₹5,000','₹5,000–₹25,000','₹25,000–₹75,000','₹75,000+','Insurance / not sure'],
    faqs:[
      ['Do you offer a first consultation?','Yes — a 30-minute assessment with X-ray review. The agent books it; the clinic confirms by phone.'],
      ['Is treatment painful?','Sedation and single-visit options are discussed at consultation. Urgent pain is triaged same-day where slots allow.'],
      ['Do you accept insurance / EMI?','Most insurers and no-cost EMI plans are supported. Bring your policy card to the visit.'],
      ['How long do implants take?','Typically 2–3 visits over 6–10 weeks, depending on bone health. You get a written plan before committing.'],
    ],
  },
  clinic: {
    id:'clinic', label:'Clinic / wellness', emoji:'🩺', business:'Northgate Family Clinic',
    tagline:'GP, physio, dermatology & preventive care',
    needs:['Fever / general illness','Physio / back pain','Skin concern','Health check-up','Follow-up visit'],
    budgets:['Under ₹1,000','₹1,000–₹3,000','₹3,000–₹10,000','₹10,000+','Insurance / not sure'],
    faqs:[
      ['Can I book for today?','Same-day slots are released each morning. The agent shows live-style availability in this demo.'],
      ['Do you do home visits?','Home visits are available within 5 km for elderly and post-surgery patients.'],
      ['What should I bring?','Photo ID, prior reports and your current medication list.'],
      ['Are reports shared digitally?','Yes, reports are shared on WhatsApp/email after the doctor reviews them.'],
    ],
  },
  realestate: {
    id:'realestate', label:'Real estate', emoji:'🏡', business:'Meridian Homes Realty',
    tagline:'Homes, site visits & honest pricing',
    needs:['Buy a home','Rent a home','Sell my property','Site visit this week','Investment advice'],
    budgets:['Under ₹50 lakh','₹50L–₹1 Cr','₹1–2 Cr','₹2 Cr+','Exploring / not sure'],
    faqs:[
      ['Are prices negotiable?','Listed prices include guidance on typical negotiation range per project — no inflated MRP games.'],
      ['Can you arrange a site visit?','Yes, accompanied visits with pickup in the city on weekends.'],
      ['Do you help with home loans?','Yes, pre-approval checks with 6 partner banks at no fee to you.'],
      ['What is your brokerage?','Transparent, agreed in writing before any visit. No hidden charges.'],
    ],
  },
  coaching: {
    id:'coaching', label:'Coaching', emoji:'🎯', business:'Ascend Coaching Collective',
    tagline:'Career, exam & leadership coaching',
    needs:['Career switch','Exam preparation','Leadership coaching','Interview prep','Free discovery call'],
    budgets:['Under ₹10,000','₹10,000–₹50,000','₹50,000–₹1.5L','₹1.5L+','Exploring / not sure'],
    faqs:[
      ['Is the first call free?','Yes — a 30-minute discovery call with a written action sketch, no obligation.'],
      ['Online or in person?','Both. Most clients mix weekly online sessions with a monthly in-person review.'],
      ['How fast will I see results?','Coaching is not a guarantee. Typical plans run 8–12 weeks with measurable milestones.'],
      ['Can I pause or reschedule?','Reschedule free up to 12 hours before a session.'],
    ],
  },
};

export const TIMELINES = ['Today / urgent','This week','This month','Just researching'];
const TIMELINE_SCORE = {'Today / urgent':30,'This week':24,'This month':14,'Just researching':4};
const BUDGET_SCORE = [6,14,22,26,8]; // by index in vertical.budgets

export const MAX_INPUT = 1000000;
export function clampNumber(value, min = 0, max = MAX_INPUT) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}
const asText = (v, max = 1000) => typeof v === 'string' ? v.slice(0, max) : '';
export function scoreLead(a = {}) {
  if (!a || typeof a !== 'object') a = {};
  const breakdown = { need:0, timeline:0, budget:0, contact:0, slot:0 };
  const need = asText(a.need, 200);
  if (need) breakdown.need = /urgent|pain|today|site visit|discovery/i.test(need) ? 24 : 18;
  breakdown.timeline = TIMELINE_SCORE[asText(a.timeline, 100)] || 0;
  // Budget index is clamped through 0..1,000,000, then to the real options.
  if (a.budgetIndex !== undefined && a.budgetIndex !== null && Number.isFinite(Number(a.budgetIndex))) {
    const idx = Math.min(BUDGET_SCORE.length - 1, Math.floor(clampNumber(a.budgetIndex)));
    breakdown.budget = BUDGET_SCORE[idx] ?? 0;
  }
  const phone = asText(a.phone, 40), name = asText(a.name, 100);
  if (phone && /^[+\d][\d\s-]{7,}$/.test(phone.trim())) breakdown.contact += 8;
  if (name.trim().length >= 2) breakdown.contact += 4;
  if (a.slot) breakdown.slot = 8;
  const total = Math.round(clampNumber(Object.values(breakdown).reduce((s,v)=>s+v,0), 0, 100));
  const grade = total >= 70 ? 'Hot' : total >= 45 ? 'Warm' : 'Cold';
  const nextAction = grade==='Hot' ? 'Call within 15 minutes' : grade==='Warm' ? 'WhatsApp + call today' : 'Nurture sequence';
  return { total, grade, breakdown, nextAction };
}

export function parseFreeText(text='') {
  const t = asText(text, 10000).toLowerCase();
  if (/\b(price|cost|fee|charge|how much)\b/.test(t)) return 'pricing';
  if (/\b(book|appointment|slot|visit|schedule)\b/.test(t)) return 'booking';
  if (/\b(pain|urgent|emergency|today|asap)\b/.test(t)) return 'urgent';
  if (/\b(hi|hello|hey)\b/.test(t)) return 'greeting';
  return 'general';
}

export function generateSlots(now = new Date(), days = 5) {
  // Days clamped through 0..1,000,000, then to a sane demo window.
  days = Math.min(10, Math.max(1, Math.floor(clampNumber(days))));
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) now = new Date();
  const times = ['09:30','11:00','12:30','15:00','16:30','18:00'];
  const out = [];
  for (let d=1; out.length<days && d<14; d++) {
    const date = new Date(now); date.setDate(now.getDate()+d);
    if (date.getDay()===0) continue; // closed Sundays
    const label = date.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
    // Deterministic pseudo-availability so demo + tests are stable per date.
    const seed = date.getDate()*7 + date.getMonth()*13;
    out.push({ date: date.toISOString().slice(0,10), label,
      times: times.map((time,i)=>({ time, taken: (seed+i*3)%5===0 })) });
  }
  return out;
}

export const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export const SEED_LEADS = [
  { id:'L-1042', name:'Demo Lead A', vertical:'dental', need:'Implant consultation', timeline:'This week', budgetIndex:3, phone:'+91 98XXX XX210', slot:'Tomorrow 11:00', status:'Booked', source:'Website chat' },
  { id:'L-1041', name:'Demo Lead B', vertical:'realestate', need:'Site visit this week', timeline:'Today / urgent', budgetIndex:2, phone:'+91 99XXX XX884', slot:'Tomorrow 16:30', status:'Hot — call now', source:'Instagram DM (simulated)' },
  { id:'L-1040', name:'Demo Lead C', vertical:'coaching', need:'Career switch', timeline:'This month', budgetIndex:1, phone:'+91 97XXX XX512', slot:'', status:'Nurturing', source:'Website chat' },
  { id:'L-1039', name:'Demo Lead D', vertical:'clinic', need:'Physio / back pain', timeline:'This week', budgetIndex:2, phone:'+91 96XXX XX731', slot:'Day after 09:30', status:'Booked', source:'Google profile (simulated)' },
].map(l => ({ ...l, ...scoreLead(l) }));

// Repair stored leads: cap the list, cap every string, recompute scores so
// a corrupted or hand-edited localStorage value can never show NaN.
export function sanitizeLeads(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((l) => l && typeof l === 'object').slice(0, 100).map((l, i) => {
    const clean = {
      id: asText(l.id, 40) || `L-demo-${i + 1}`,
      name: asText(l.name, 100) || 'Demo lead',
      vertical: VERTICALS[l.vertical] ? l.vertical : 'dental',
      need: asText(l.need, 200), timeline: asText(l.timeline, 100),
      budgetIndex: Math.min(4, Math.floor(clampNumber(l.budgetIndex))),
      phone: asText(l.phone, 40), slot: asText(l.slot, 100),
      status: ['New','Hot — call now','Booked','Nurturing','Closed'].includes(l.status) ? l.status : 'New',
      source: asText(l.source, 100) || 'Website chat',
    };
    return { ...clean, ...scoreLead(clean) };
  });
}
export function sanitizeEnquiries(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((e) => e && typeof e === 'object').slice(-100).map((e) => ({
    name: asText(e.name, 100), vertical: VERTICALS[e.vertical] ? e.vertical : 'dental',
    volume: asText(e.volume, 50), msg: asText(e.msg, 2000), at: asText(e.at, 40),
  })).filter((e) => e.name || e.msg);
}
