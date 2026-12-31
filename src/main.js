import { VERTICALS, TIMELINES, scoreLead, parseFreeText, generateSlots, escapeHtml, SEED_LEADS, sanitizeLeads, sanitizeEnquiries } from './logic.js';

const $ = s => document.querySelector(s);
const store = {
  get leads(){ try { return JSON.parse(localStorage.getItem('frontdesk-leads')) || null; } catch { return null; } },
  set leads(v){ try { localStorage.setItem('frontdesk-leads', JSON.stringify(v)); } catch {} },
};
let vertical = 'dental';
let leads = sanitizeLeads(store.leads);
if (!leads.length) leads = structuredClone(SEED_LEADS);
let answers, step, selectedSlot;

const STEPS = [
  { key:'need', ask:v=>`Hi 👋 I'm the ${v.business} assistant. What can we help you with today?`, options:v=>v.needs },
  { key:'timeline', ask:()=>'Got it. How soon are you hoping to get this sorted?', options:()=>TIMELINES },
  { key:'budget', ask:()=>'And roughly, what budget range should we plan around? (No payment here — this just helps us prepare the right options.)', options:v=>v.budgets },
  { key:'name', ask:()=>'Perfect. What name should I put on the booking?', free:true },
  { key:'phone', ask:(v,a)=>`Thanks ${a.name||''}. Best mobile number for a confirmation call / WhatsApp?`, free:true,
    validate:v=>/^[+\d][\d\s-]{7,}$/.test(v.trim()) || 'That number looks short — please include at least 8 digits.' },
  { key:'slot', ask:()=>'Last step: pick a slot on the right (or below on mobile) and tap “Confirm booking”. I\'ll hold it for you. 📅', slotStep:true },
];

function msg(text, who='agent'){
  const d=document.createElement('div'); d.className=`msg ${who}`; d.textContent=text;
  $('#chat').append(d); $('#chat').scrollTop=$('#chat').scrollHeight;
}
function chips(options, onPick){
  const box=$('#chips'); box.innerHTML='';
  options.forEach(o=>{ const b=document.createElement('button'); b.type='button'; b.className='chip'; b.textContent=o;
    b.onclick=()=>onPick(o); box.append(b); });
}
function renderScore(){
  const s=scoreLead({...answers, slot:selectedSlot});
  $('#scoreNum').textContent=s.total; $('#scoreRing').style.setProperty('--p',s.total);
  const badge=$('#gradeBadge'); badge.textContent=answers.need?`${s.grade} lead`:'—'; badge.className=`badge ${answers.need?s.grade:''}`;
  $('#nextAction').textContent=answers.need?s.nextAction:'Start the chat →';
  $('#breakdown').innerHTML=Object.entries(s.breakdown).map(([k,v])=>
    `<div class="bar-row"><span>${k}</span><div class="bar"><i style="width:${Math.min(100,v*3.4)}%"></i></div><span>${v}</span></div>`).join('');
  $('#confirmBooking').disabled=!(selectedSlot && answers.phone);
  return s;
}
function askStep(){
  const s=STEPS[step]; if(!s) return;
  msg(s.ask(VERTICALS[vertical], answers));
  chips(s.options? s.options(VERTICALS[vertical]) : [], v=>answer(v));
  renderScore();
}
function answer(value){
  const s=STEPS[step]; if(!s || s.slotStep) return;
  if(s.validate){ const r=s.validate(value); if(r!==true){ msg(r); return; } }
  msg(value,'user');
  if(s.key==='budget'){ answers.budget=value; answers.budgetIndex=VERTICALS[vertical].budgets.indexOf(value); }
  else answers[s.key]=value;
  step++; askStep();
}
function renderSlots(){
  $('#slots').innerHTML=generateSlots().map(day=>`<div><div class="slot-day">${escapeHtml(day.label)}</div>
    <div class="slot-times">${day.times.map(t=>`<button type="button" class="slot" data-slot="${escapeHtml(day.label)} ${t.time}" ${t.taken?'disabled':''} aria-pressed="false">${t.time}</button>`).join('')}</div></div>`).join('');
  document.querySelectorAll('.slot:not(:disabled)').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('.slot').forEach(x=>x.setAttribute('aria-pressed','false'));
    b.setAttribute('aria-pressed','true'); selectedSlot=b.dataset.slot;
    $('#bookingHint').textContent=`Selected: ${selectedSlot}. ${answers.phone?'Tap Confirm booking.':'Finish the chat, then confirm.'}`;
    renderScore();
  });
}
function renderFaq(filter=''){
  const list=VERTICALS[vertical].faqs.filter(([q,a])=>(q+a).toLowerCase().includes(filter.toLowerCase()));
  $('#faqList').innerHTML=list.length? list.map(([q,a])=>`<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('')
    : '<p class="hint">No FAQ matches — try “insurance”, “price” or “book”.</p>';
}
function renderAdmin(){
  const f=$('#adminFilter').value;
  const rows=leads.filter(l=>!f||l.vertical===f);
  $('#adminEmpty').hidden=rows.length>0;
  $('#leadTable tbody').innerHTML=rows.map(l=>`<tr>
    <td><strong>${escapeHtml(l.name)}</strong><br><small>${escapeHtml(l.id)} · ${escapeHtml(l.source||'Website chat')}</small></td>
    <td>${VERTICALS[l.vertical]?.emoji||''} ${escapeHtml(VERTICALS[l.vertical]?.label||l.vertical)}</td>
    <td>${escapeHtml(l.need)}<br><small>${escapeHtml(l.timeline||'')}</small></td>
    <td><span class="badge ${l.grade}">${l.total} · ${l.grade}</span></td>
    <td>${escapeHtml(l.slot||'—')}</td>
    <td><select data-id="${escapeHtml(l.id)}" aria-label="Status for ${escapeHtml(l.name)}">
      ${['New','Hot — call now','Booked','Nurturing','Closed'].map(s=>`<option ${s===l.status?'selected':''}>${s}</option>`).join('')}
    </select></td></tr>`).join('');
  document.querySelectorAll('#leadTable select').forEach(sel=>sel.onchange=()=>{
    const lead=leads.find(l=>l.id===sel.dataset.id); if(lead){ lead.status=sel.value; store.leads=leads; renderAdmin(); }
  });
  const hot=leads.filter(l=>l.grade==='Hot').length, booked=leads.filter(l=>l.slot).length;
  const avg=leads.length?Math.round(leads.reduce((s,l)=>s+l.total,0)/leads.length):0;
  $('#stats').innerHTML=[[leads.length,'Total leads'],[hot,'Hot leads'],[booked,'Slots booked'],[avg,'Avg. score']]
    .map(([n,l])=>`<div class="stat"><strong>${n}</strong><span>${l}</span></div>`).join('');
}
function setVertical(id){
  vertical=id; const v=VERTICALS[id];
  document.querySelectorAll('.vtab').forEach(t=>t.setAttribute('aria-selected', String(t.dataset.id===id)));
  $('#bizName').textContent=v.business; $('#bizTag').textContent=v.tagline; $('#bizAvatar').textContent=v.emoji;
  answers={}; step=0; selectedSlot=null; $('#chat').innerHTML=''; renderSlots(); renderFaq($('#faqSearch').value);
  $('#bookingHint').textContent='Answer the agent, then choose a time. Sundays closed.';
  askStep();
}

// Build vertical tabs + selects
$('#verticalTabs').innerHTML=Object.values(VERTICALS).map(v=>
  `<button type="button" role="tab" class="vtab" data-id="${v.id}" aria-selected="${v.id===vertical}">${v.emoji} ${v.label}</button>`).join('');
document.querySelectorAll('.vtab').forEach(t=>t.onclick=()=>setVertical(t.dataset.id));
const opts=Object.values(VERTICALS).map(v=>`<option value="${v.id}">${v.emoji} ${v.label}</option>`).join('');
$('#enquiryVertical').innerHTML=opts; $('#adminFilter').innerHTML='<option value="">All verticals</option>'+opts;
$('#adminFilter').onchange=renderAdmin;
$('#faqSearch').oninput=e=>renderFaq(e.target.value);
$('#restart').onclick=()=>setVertical(vertical);

$('#composer').onsubmit=e=>{
  e.preventDefault(); const input=$('#chatInput'); const text=input.value.trim().slice(0,1000); if(!text) return; input.value='';
  const s=STEPS[step];
  if(s && !s.slotStep && !s.options){ answer(text); return; }
  if(s?.options){ const match=s.options(VERTICALS[vertical]).find(o=>o.toLowerCase().includes(text.toLowerCase())||text.toLowerCase().includes(o.split(' ')[0].toLowerCase()));
    if(match){ answer(match); return; } }
  msg(text,'user');
  const intent=parseFreeText(text);
  msg(intent==='pricing' ? 'Happy to explain pricing at your consultation — it depends on the right option for you, and there is no payment to book. Shall we continue?' :
      intent==='urgent' ? 'Sorry to hear that — I have flagged this as urgent. Let us get you the earliest slot.' :
      intent==='booking' ? 'Of course — a couple of quick questions first so we book the right appointment.' :
      'Thanks! Let us continue so I can book you in.');
  if(s?.options) chips(s.options(VERTICALS[vertical]), v=>answer(v));
};

$('#confirmBooking').onclick=()=>{
  if(!selectedSlot || !answers.phone) return;
  const s=renderScore();
  const lead={ id:'L-'+Math.floor(1043+Math.random()*800), name:answers.name||'Website lead', vertical,
    need:answers.need, timeline:answers.timeline, budgetIndex:answers.budgetIndex, phone:answers.phone,
    slot:selectedSlot, status:'Booked', source:'Website chat (demo)', ...s };
  leads=[lead,...leads]; store.leads=leads; renderAdmin();
  msg(`✅ Booked! ${lead.name}, you're in for ${selectedSlot} at ${VERTICALS[vertical].business}. Lead score ${s.total}/100 (${s.grade}). The team will confirm on ${answers.phone}. No payment taken.`);
  msg(`You just experienced the full flow in under a minute. Scroll to Admin to see yourself at the top of the inbox. 👇`,'system');
  chips(['↺ Try another business'], ()=>{ document.querySelector('.verticals').scrollIntoView({behavior:'smooth'}); });
  $('#confirmBooking').disabled=true; $('#bookingHint').textContent='Booked — see Admin below.';
};

$('#exportCsv').onclick=()=>{
  const csv=['id,name,vertical,need,timeline,score,grade,slot,status',
    ...leads.map(l=>[l.id,l.name,l.vertical,l.need,l.timeline,l.total,l.grade,l.slot||'',l.status]
      .map(x=>`"${String(x??'').replace(/"/g,'""')}"`).join(','))].join('\n');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  a.download='frontdesk-leads-demo.csv'; a.click(); URL.revokeObjectURL(a.href);
};

$('#enquiryForm').onsubmit=e=>{
  e.preventDefault(); const data=Object.fromEntries(new FormData(e.target));
  const clean={name:String(data.name||'').trim().slice(0,100),vertical:String(data.vertical||'').slice(0,50),
    volume:String(data.volume||'').slice(0,50),msg:String(data.msg||'').trim().slice(0,2000)};
  if(!clean.name){ $('#enquiryDone').textContent='Please add your name so the enquiry can be saved.'; return; }
  try{ const all=sanitizeEnquiries(JSON.parse(localStorage.getItem('frontdesk-enquiries')||'[]'));
    all.push({...clean,at:new Date().toISOString()});
    localStorage.setItem('frontdesk-enquiries',JSON.stringify(sanitizeEnquiries(all))); }catch{}
  $('#enquiryDone').textContent=`✅ Thanks ${clean.name} — enquiry saved in this demo browser. In production this would notify Ronee directly. No payment taken.`;
  e.target.reset();
};

// Admin unlock via shared auth service (no hardcoded password anywhere).
window.addEventListener('admin-unlocked', ()=>{ $('#adminBadge').textContent='✓ Admin unlocked via auth.productbyronee.me · full access'; });
document.addEventListener('admin-unlocked', ()=>{ $('#adminBadge').textContent='✓ Admin unlocked via auth.productbyronee.me · full access'; });

setVertical('dental'); renderAdmin();

// Theme toggle: theme.js set data-theme before paint; keep the button in sync.
(function () {
  var btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  function sync() {
    var dark = document.documentElement.dataset.theme === 'dark';
    btn.textContent = dark ? 'Light' : 'Dark';
    btn.setAttribute('aria-pressed', String(dark));
    btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  btn.addEventListener('click', function () {
    var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try { localStorage.setItem('frontdesk-agent-demo:theme', next); } catch (e) {}
    sync();
  });
  sync();
})();
