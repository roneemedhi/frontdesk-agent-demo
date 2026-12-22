import test from 'node:test'; import assert from 'node:assert/strict';
import {scoreLead,parseFreeText,generateSlots,escapeHtml,VERTICALS,SEED_LEADS} from '../src/logic.js';
test('hot lead scores >=70',()=>{const s=scoreLead({need:'Tooth pain / urgent',timeline:'Today / urgent',budgetIndex:3,phone:'+91 98765 43210',name:'Asha',slot:'Tomorrow 11:00'});assert.ok(s.total>=70);assert.equal(s.grade,'Hot');});
test('researcher is cold',()=>{const s=scoreLead({need:'Whitening',timeline:'Just researching',budgetIndex:4});assert.equal(s.grade,'Cold');});
test('score capped at 100, empty is 0',()=>{assert.equal(scoreLead({}).total,0);assert.ok(scoreLead({need:'urgent',timeline:'Today / urgent',budgetIndex:3,phone:'12345678',name:'Al',slot:'x'}).total<=100);});
test('intent parsing',()=>{assert.equal(parseFreeText('how much does it cost?'),'pricing');assert.equal(parseFreeText('I have pain, urgent'),'urgent');assert.equal(parseFreeText('book appointment'),'booking');});
test('slots: 5 days, no Sundays, some taken',()=>{const s=generateSlots(new Date('2026-12-23T10:00:00'));assert.equal(s.length,5);assert.ok(s.every(d=>new Date(d.date+'T12:00').getDay()!==0));assert.ok(s.flatMap(d=>d.times).some(t=>t.taken));});
test('xss escape',()=>{assert.equal(escapeHtml('<script>"x"</script>'),'&lt;script&gt;&quot;x&quot;&lt;/script&gt;');});
test('four verticals with faqs, seed leads scored',()=>{assert.deepEqual(Object.keys(VERTICALS).sort(),['clinic','coaching','dental','realestate']);for(const v of Object.values(VERTICALS))assert.ok(v.faqs.length>=4);for(const l of SEED_LEADS)assert.ok(l.total>0&&l.grade);});
