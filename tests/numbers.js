const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('http://127.0.0.1:8765/?demo');await p.waitForTimeout(1500);
const exp=await p.evaluate(()=>{const db=S.db,n=x=>+x||0;return db.ed_events.map(ev=>{const id=ev.id;
 const v=db.ed_event_vendors.filter(r=>r.event_id===id&&r.status!=='Cancelled'),pp=db.ed_event_people.filter(r=>r.event_id===id&&n(r.amount)>0),x=db.ed_expenses.filter(r=>r.event_id===id);
 const committed=[...v.map(r=>n(r.cost)),...pp.map(r=>n(r.amount)),...x.map(r=>n(r.amount))].reduce((a,c)=>a+c,0);
 const paid=v.reduce((s,r)=>s+(r.pay_status==='Paid In Full'?n(r.cost):Math.min(n(r.paid),n(r.cost))),0)+pp.filter(r=>r.pay_status==='Paid In Full').reduce((s,r)=>s+n(r.amount),0)+x.filter(r=>r.pay_status==='Paid In Full').reduce((s,r)=>s+n(r.amount),0);
 const given=db.ed_offerings.filter(r=>r.event_id===id).reduce((s,r)=>s+n(r.cash)+n(r.checks)+n(r.online)+n(r.other),0);
 const t=db.ed_tasks.filter(r=>r.event_id===id);
 return {id,title:ev.title,budget:n(ev.budget),committed,paid,owed:committed-paid,given,tasks:t.length,done:t.filter(r=>r.done).length,goal:ev.volunteer_goal,sections:JSON.stringify(ev.sections||'').slice(0,80)}})});
const tiles=()=>p.evaluate(()=>[...document.querySelectorAll('main .stat')].map(s=>[(s.querySelector('.k')||{}).textContent,(s.querySelector('.v')||{}).textContent]));
// ministry pages
await p.click('.bottomnav [data-a=nav][data-v=ministry]');await p.waitForTimeout(500);
for(const k of ['budget','giving','todo','equipment']){await p.click('.bottomnav [data-a=min-tab][data-v='+k+']');await p.waitForTimeout(400);console.log(k,JSON.stringify(await tiles()))}
console.log(await p.evaluate(()=>{const db=S.db,n=x=>+x||0;return JSON.stringify({gifts:db.ed_gifts.map(g=>[g.on_date,g.amount,g.cash,g.checks,g.online,g.other,g.fund]),budget:db.ed_budget.map(b=>[b.year,b.planned]),todos:db.ed_todos.map(t=>[t.done,t.due_on]),off:db.ed_offerings.map(r=>[r.on_date,n(r.cash)+n(r.checks)+n(r.online)+n(r.other)]),eq:db.ed_equipment.length,evy:db.ed_events.map(x=>x.starts_on)})}));
await p.click('[data-a=nav][data-v=home]');await p.waitForTimeout(400);console.log('home',JSON.stringify(await tiles()));
console.log(await p.evaluate(()=>{const db=S.db,t=new Date();const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const today=iso(t);const wk=new Date(t);wk.setDate(wk.getDate()+7);return JSON.stringify({today,upcoming:db.ed_events.filter(x=>(x.ends_on||x.starts_on)>=today).length,tasksOpenDueWithin7:db.ed_tasks.filter(x=>!x.done&&x.due_on&&x.due_on<=iso(wk)).length,tasksOpenThisWeekNotOverdue:db.ed_tasks.filter(x=>!x.done&&x.due_on&&x.due_on>=today&&x.due_on<=iso(wk)).length})}));
console.log('errors',JSON.stringify(e));await b.close()})()
