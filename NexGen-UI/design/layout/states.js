/* Visual fixtures only. These are isolated display states for the UI reference. */
function showPreview(key){
const meta=views.find(v=>v.key===key)||views[0],id=parseInt(meta.key,10);
const det=(title,content)=>modal(title,content);
const row=(a,b,extra='')=>`<div class="row ${extra}"><span>${a}</span><b>${b}</b></div>`;
const alertBox=(a,b,theme='neutral')=>`<div class="noticebox ${theme}">${icon(theme==='ok'?'check':'alert')}<div><b>${a}</b>${b}</div></div>`;
const btn=(s,style='')=>`<button type="button" class="btn ${style}">${s}</button>`;
const foot=(s,t='Cancel',cl='primary')=>`<div class="row wrap">${btn(t)}${btn(s,cl)}</div>`;
const field=(k,v='',wide=false,placeholder='')=>`<label class="${wide?'full':''}">${k}<input placeholder="${placeholder}" value="${v}" readonly></label>`;
const pick=(k,v,wide=false)=>`<label class="${wide?'full':''}">${k}<select><option>${v}</option></select></label>`;
const area=(k,v,rows=2)=>`<label class="full">${k}<textarea readonly rows="${rows}">${v}</textarea></label>`;
const option=(title,note,on=false)=>`<div class="option ${on?'on':''}"><input aria-label="${title}" type="radio" ${on?'checked':''}><div><b>${title}</b><small>${note}</small></div></div>`;
const profile=(i,role)=>`<span class="nameplate">${avatar(i)}<span><b>${names[i]}</b><small>${role}</small></span></span>`;
const legend=(ss,selected)=>`<div class="subnav">${ss.map((t,i)=>`<span class="${i===selected?'sel':''}">${t}</span>`).join('')}</div>`;
const itemLine=(name,desc,ico='next',iconName='projects')=>`<div class="simple"><span class="glyph">${icon(iconName)}</span><span class="grow"><b>${name}</b><small>${desc}</small></span>${icon(ico,'end')}</div>`;
const elements=(parts)=>'<div class="stack">'+parts.join('')+'</div>';
const draw=(...parts)=>$('#content').innerHTML=elements(parts);
const displays=(data)=>'<div class="metrics card">'+data.map(([name,v,note,ic])=>`<div class="metric"><span class="mini">${icon(ic)}${name}</span><b>${v}</b><small>${note}</small></div>`).join('')+'</div>';
const grid=(head,entries)=>`<div class="ledgerTable"><div class="r head">${head.map(t=>'<span>'+t+'</span>').join('')}</div>${entries.map(r=>`<div class="r"><span>${r[0]}</span>${r.slice(1).map((v,i)=>`<span><small>${head[i+1]}</small>${v}</span>`).join('')}</div>`).join('')}</div>`;
const before=(a,b)=>`<div class="row wrap">${a}<div class="flex wrap">${b}</div></div>`;
const go=(p='home',filter='All',client='',owner=-1)=>navigate(p,filter,client,owner);
clearTimeout(noticeTimer);$('#notice').textContent='';
items=initial();
if(id===2||id===3){
 document.body.innerHTML=`<div class="signin"><div class="poster">${poster(0)}<div class="logo">${logo}<span>NexGen<small>Creators</small></span></div><div class="copy"><h1>Make every<br>production<br><em>flow.</em></h1></div><div class="sidecaption"><span>From the first shot to final delivery</span>${icon('focus')}</div></div>
 <div class="authside"><div class="authbox"><div><h2>Welcome back</h2><p class="muted">Sign in to your studio workspace.</p></div>
 ${field('Username',id===3?'asha.rao':'',true,'Enter your username')}
 <label>Password<div class="pw"><input readonly placeholder="Enter your password" value="${id===3?'••••••••••':''}"><b>Show</b></div></label>
 ${id===3?alertBox('Sign-in failed','Check your username and password, then try again.','fail'):''}
 ${btn('Sign in '+icon('arrow'),'primary')}<div class="authfoot">${icon('people')} Studio administrator access</div></div></div></div>`;
 return;
}
let context=id>=4&&id<=17||id===21||id===46||id===47||id===48?'projects':id>=22&&id<=27?'agenda':id>=29&&id<=30?'people':id>=31&&id<=38?'money':id>=39&&id<=45?'crew':'home';
go(context);
if(meta.source==='extra'){
 $('.sample').outerHTML=`<div class="syncarea"><div class="flex">${icon('projects')}Data tools</div><div class="flex">${icon(id===52?'alert':'check')}${id===52?'Offline':id===51?'Saving changes…':id===53||id===55?'Check changes':'All changes saved'}</div></div>`;
 $('.profile').insertAdjacentHTML('beforeend','<span style="margin-left:auto">'+icon('more')+'</span>');
 $('.mobtop .small').outerHTML=avatar(0);
}
if(id>=5&&id<=9)go('projects',['Active','Shoot','Edit','Review','Delivered'][id-5]);
if(id===10)edit();
if(id===11)edit(get(0));
if(id>=12&&id<=15)open(get([0,1,2,4][id-12]));
if(id===16)det('Project finances',`<div class="flex">${thumb(get(1))}<div><h3>Summer in a Can</h3><small>Zest Soda</small></div></div><div class="fields">${field('Agreed fee (₹)','55000')}${field('Project expenses (₹)','5500')}</div>
<div class="disclosure">${row('Fee','₹55,000')}${row('Expenses','− ₹5,500')}${row('Linked team pay','− ₹8,000')}${row('Project net','₹41,500','total')}</div>
<div class="detail">${dl('Received','₹30,000')}${dl('Remaining balance','₹25,000')}</div>
<div class="hint">Team pay comes from the work log. Leave it out of project expenses to avoid counting it twice.</div>${foot('Save changes','Payment history')}`);
if(id===17)det('Delete project?',`<div class="flex">${thumb(get(1))}<div><h3>Summer in a Can</h3><small>Zest Soda</small></div></div>${alertBox('This action cannot be undone.','The project and its payment history will be removed. Two work logs will remain as unassigned work.','fail')}${foot('Delete project','Cancel','action-red')}`);
if(id>=18&&id<=20){search();const q=$('#query');q.value=['','Northline','Skyline'][id-18];q.oninput()}
if(id===21)draw(`<div class="card emptyBoard"><div class="glyph">${icon('projects')}</div><h2>Start your first project</h2><p class="muted">Add a client and project name to get started.</p>${btn(icon('plus')+' New project','primary')}</div>`);
if(id===23){
 const cal=[...Array(35)].map((_,i)=>{
 const n=i===0?30:i<32?i:i-31;
 const title=({11:'Studio Sessions',17:'Morning Ritual',21:'Room to Breathe',22:'Summer in a Can',24:'After Hours',29:'Golden Hour',33:'Field Notes'})[i];
 return `<div class="day ${i===29?'curr':''} ${!i||i>31?'dim':''}"><span class="num">${n}</span>${title?`<span class="caltag ${i<29?'past':''}">${title}</span>`:''}</div>`
 }).join('');
 draw(`<div class="card panel"><div class="paneltitle row wrap"><div class="flex"><button class="smalltab" style="transform:rotate(180deg)">${icon('next')}</button><h2>December 2026</h2><button class="smalltab">${icon('next')}</button></div><div class="flex"><button class="smalltab">Today</button><div class="gapbar"><span>Agenda</span><span class="sel">Month</span></div></div></div>
 <div class="calendar">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(v=>'<div class="wk">'+v+'</div>').join('')}${cal}</div></div>`,
 panel('Tuesday, 29 December',`<div class="simple"><b>4:30 PM</b>${thumb(get(0))}<div class="grow"><b>Golden Hour</b><small>Pawna Lake · Kabir Shah</small></div>${badge(get(0))}${icon('next','end')}</div>`));
}
if(id===24)sheet(get(0));
if(id===25)det('Schedule a shoot',`<div class="fields">${pick('Project','Golden Hour · Northline Outdoors',true)}${field('Shoot date','29 Dec 2026')}${field('Start time','4:30 PM')}${pick('Duration','2 hours')}${pick('Lead','Kabir Shah')}${field('Crew','Meera Jain, Dev Patel',true)}${field('Location','Pawna Lake · South jetty',true)}${area('Equipment and notes','Wide lens, tripod and ND filters. Prioritize the sunset sequence.')}</div>${alertBox('Crew available','No overlapping bookings for this time.','ok')}${foot('Schedule shoot')}`);
if(id===26){
 edit();const f=$('#editform');
 Object.entries({title:'Location scouting',client:'Forma Living',owner:'1',date:today,time:'16:30',place:'Pawna Lake',fee:'12000'}).forEach(([k,v])=>f.elements[k].value=v);
 f.requestSubmit();dlg.scrollTop=dlg.scrollHeight;
}
if(id===27)det('Update shoot outcome',`<div class="flex">${thumb(get(0))}<div><h3>Golden Hour</h3><small>29 December · 4:30 PM</small></div></div>${pick('Outcome','Postponed')}<div class="fields">${field('New date','30 Dec 2026')}${field('Call time','4:30 PM')}</div>${area('Reason','Weather delay. Confirm access to the jetty before arrival.')}<div class="hint">This project stays in Shoot. The call sheet will show the new date.</div>${foot('Reschedule shoot')}`);
if(id===28){for(const p of shots())p.stage='Edit';render()}
if(id===30)go('projects','All',clients()[0]);
if(id===32){
 let chart=[['Aug',0,0],['Sep',0,0],['Oct',0,0],['Nov',0,0],['Dec',100,100*71100/318000],['Jan',100*42000/318000,100*8200/318000]];
 let series=chart.map(([m,n,r])=>`<div class="cbar"><i style="height:${n}%"></i><i style="height:${r}%"></i><b>${m}</b></div>`).join('');
 let fees=[8000,5500,4400,3200,2800,2600,3200],labor=[11200,8000,8600,6800,5000,5600,4400];
 let tot=fees.reduce((v,t)=>v+t,0),pay=labor.reduce((v,t)=>v+t,0),net=sum(p=>p.fee)-tot-pay;
 draw(legend(['Payments','Costs & margins'],1),
 displays([['Booked fees','₹3,60,000','7 projects','rupee'],['Expenses',money(tot),'Project expenses','money'],['Team pay',money(pay+1500),'Includes unassigned','crew'],['Studio net',money(net-1500),'Before overhead','check']]),
 `<div class="barside"><section class="card padded" style="padding-bottom:41px"><h3>Value by shoot month</h3><div class="keyline"><span>Booked fees</span><span>Linked costs</span></div><div class="chartbody">${series}</div></section>
 <section class="card padded"><h3>How net is calculated</h3><div class="disclosure" style="margin-top:13px">${row('Booked fees','₹3,60,000')}${row('Expenses','− '+money(tot))}${row('Linked pay','− '+money(pay))}${row('Project net',money(net),'total')}${row('Unassigned labor','− ₹1,500')}${row('Studio net',money(net-1500),'total')}</div></section></div>`,
 panel('Project margins',grid(['Project','Fee','Linked costs','Net'],items.map((p,i)=>[`<b>${p.title}</b><small>${p.client}</small>`,money(p.fee),money(fees[i]+labor[i]),'<b>'+money(p.fee-fees[i]-labor[i])+'</b>']))));
}
if(id===33||id===34||id===35||id===36||id===57){
 payment(get(id===36?6:4));if([34,35,57].includes(id)){const f=$('#payform');f.elements.amount.value='5000';f.elements.amount.oninput();if(id!==34){f.requestSubmit();if(id===35){clearTimeout(noticeTimer);$('#notice').textContent='';payment(get(4))}}}
}
if(id===37)det('Record a receipt',`<div class="flex">${thumb(get(4))}<div><h3>Morning Ritual</h3><small>Brew Studio · ₹20,000 outstanding</small></div></div><div class="fields">${field('Amount received (₹)','5000.25')}${field('Received on','29 Dec 2026')}${pick('Payment method','Bank transfer')}${field('Reference','BRW-029')}${area('Note','Second installment')}</div><div class="disclosure">${row('Previous balance','₹20,000')}${row('New balance','₹14,999.75','total')}</div>${foot('Record receipt')}`);
if(id===38)det('Payment follow-up',`<div class="flex">${thumb(get(4))}<div><h3>Brew Studio</h3><small>Morning Ritual · ₹20,000 outstanding</small></div></div><div class="fields">${field('Payment due','28 Dec 2026')}${field('Follow up on','30 Dec 2026')}</div>${area('Reminder draft','Hi Brew Studio, I’m following up on the remaining ₹20,000 for Morning Ritual, due 28 December. Could you confirm the expected payment date? Thank you.',5)}<div class="hint">Copy the text to your preferred messaging app. No message will be sent here.</div>${foot('Copy reminder','Save draft')}`);

if(id===40)go('projects','All','',1);
if(id===41){
 const roles=['Editor','Camera operator','Producer','Editor'];
 const earnings=[[12500,10000],[16800,11200],[11600,9600],[10200,10200]];
 draw(before(legend(['Assignments','Payouts'],1),btn('Payroll CSV')+btn(icon('plus')+' Log work','primary')),
 displays([['Members','4','Active team','crew'],['Earned','₹51,100','Including unassigned','rupee'],['Paid','₹41,000','To date','check'],['Due','₹10,100','3 members','clock']]),
 panel('Member totals',grid(['Member','Earned','Paid','Due'],earnings.map(([v,u],i)=>[profile(i,roles[i]),money(v),money(u),`<b class="${v>u?'bad':'good'}">${money(v-u)}</b>`]))),
 panel('Recent work',grid(['Assignment','Units','Rate','Earned'],[[0,'Summer in a Can','Edit',2,2000],[1,'Golden Hour','Camera shoot',1,5600],[3,'After Hours','Edit',0.25,501],[2,'Room to Breathe','Other',3,1000]].map(([i,job,ty,n,r])=>[`<b>${job}</b><small>${names[i]} · ${ty}</small>`,n,money(r),money(n*r)]))));
}
if(id===42||id===43){
 const old=id===43;
 det(old?'Edit team member':'Add team member',`<div class="fields">${field('Name',old?'Dev Patel':'',false,'Full name')}${field('Role',old?'Editor':'',false,'Role or specialty')}</div>
 <div><h3>Default rates</h3><small>Used when you create a new work log.</small></div><div class="fields">
 ${['Phone shoot','Camera shoot','Edit unit','Other unit'].map((v,i)=>field(v+' (₹)',old?[1100,3200,501,750][i]:'',false,'0')).join('')}</div>
 ${old?alertBox('Work history protected','Existing entries retain their original rates. This member has work history and cannot be deleted.') :''}
 ${foot(old?'Save changes':'Add member')}`);
}
if(id===44||id===45){
 const done=id===45;
 det(done?'Edit work entry':'Log work',`<div class="fields">${pick('Team member','Dev Patel')}${pick('Work type','Edit')}${pick('Project','After Hours · Pulse Audio',true)}${field('Work date','29 Dec 2026')}${field('Units','0.25')}${field('Rate per unit (₹)','501')}${field('Amount paid (₹)',done?'125.25':'0')}${area('Notes','Social cut · closing titles')}</div>
 <div class="disclosure">${row('Earned · 0.25 × ₹501','₹125.25')}${row('Remaining',done?'₹0.00':'₹125.25','total')}</div>
 ${done?alertBox('Paid in full','Recorded on 29 December 2026.','ok'):''}${foot(done?'Save changes':'Save work log')}`);
}
if(id===46){
 const comment=(n,stamp,body)=>`<div class="comment"><div class="row">${profile(n,'29 Dec 2026')}<b class="timecode">${stamp}</b></div><p>${body}</p></div>`;
 draw(`<div class="row wrap"><div class="flex">${thumb(get(2))}<div><h2>Room to Breathe</h2><small>Forma Living · Meera Jain</small></div></div>${badge(get(2))}</div>
 <div class="reviewGrid"><section class="card padded stack"><div class="row"><h3>Version 2</h3><small>Uploaded 28 Dec 2026</small></div>
 <div class="film">${poster(2)}<span class="play">▶</span><div class="timeline">00:18 &nbsp; / &nbsp; 00:50</div></div>
 <div class="row"><small>Approval due today</small><b>Awaiting approval</b></div>${foot('Approve cut','Request changes')}</section>
 <section class="card padded"><h3 style="margin-bottom:15px">Review notes <span class="count">2</span></h3>
 ${comment(2,'00:18','Hold this wide shot for another second before the next cut.')}${comment(0,'00:43','Confirm the closing frame with the client before delivery.')}
 ${area('Note at 00:18','',2)}<div style="height:12px"></div>${btn('Add note','primary')}</section></div>`);
}
if(id===47)det('Request changes',`<div class="flex">${thumb(get(2))}<div><h3>Room to Breathe</h3><small>Version 2 · Forma Living</small></div></div>
 <div class="fields">${pick('Assign to','Meera Jain')}${field('Next deadline','30 Dec 2026')}${area('Revision notes','00:18 · Extend the wide shot by one second.\n00:43 · Update the closing frame.',4)}</div>
 <div class="hint">Version 2 and its notes will be kept. This project will return to Edit.</div>${foot('Return to Edit')}`);
if(id===48){filter='Shoot';$('#content').innerHTML=table();det('Export data',`<p class="muted">Choose which records to include.</p>
 ${option('Filtered projects','2 projects · Shoot',true)}${option('All projects','7 projects · All stages')}${option('Payroll CSV','Team work logs and pay due')}
 ${foot('Export CSV')}`)}
if(id===49)det('Restore workspace',`<div class="hint">nexgen-creators-backup.json</div>
 <div class="disclosure">${row('Projects','7')}${row('Members','4')}${row('Work logs','32')}</div>
 ${alertBox('Replace shared data?','Both administrators will see the restored data. Save a copy of the current workspace before continuing.','warn')}${btn('Download current backup')}${foot('Replace workspace','Cancel','action-red')}`);
if(id===50)det('Check your backup',`<div class="hint">nexgen-creators-backup.json</div>${alertBox('Import stopped','Two records need your attention. Your shared data has not changed.','fail')}
 <div class="sources">${itemLine('Project 3 · Fee','Enter a valid number in rupees.','alert','rupee')}${itemLine('Work log 12 · Member','The selected team member is missing.','alert','crew')}</div>
 ${foot('Choose another file','Close')}`);
if(id===51)$('#content').insertAdjacentHTML('afterbegin',`<div class="syncTop">${alertBox('Saving changes…','Updating the shoot time for Golden Hour.')}</div>`);
if(id===52)$('#content').insertAdjacentHTML('afterbegin',`<div class="syncTop"><div class="noticebox warn">${icon('alert')}<div class="grow"><b>Offline · Changes unsaved</b>Keep this tab open to preserve your draft.</div>${btn('Retry')}</div></div>`);
if(id===53)det('Review a payment change',`<div class="flex">${thumb(get(1))}<div><h3>Summer in a Can</h3><small>Zest Soda · Amount received</small></div></div>
 ${alertBox('A newer amount was saved','Choose which payment amount to keep. Your notes will be preserved.','warn')}
 <div class="disclosure">${row('When you started','₹20,000')}</div>${option('Latest shared value · ₹45,000','Updated by Kabir Shah',true)}${option('Your draft · ₹30,000','Will replace the latest amount')}${foot('Confirm value','Back to draft')}`);
if(id===54)det('Studio account',`<div class="row">${profile(0,'Studio admin')}<span class="stage Delivered">Synced</span></div><div class="sources">${itemLine('Export data','Projects and payroll CSV','next','projects')}${itemLine('Full backup','Download the current workspace','next','check')}${itemLine('Restore from backup','Review a JSON file','next','clock')}</div>${btn('Sign out')}`);
if(id===55)det('Sign out with unsaved work?',`<p>Your changes to Golden Hour have not been saved.</p>${alertBox('Save before you leave','Retry the save, or stay signed in to keep editing. Discarding will remove this draft.','warn')}
 ${btn('Retry save','primary')}${btn('Stay signed in')}<button class="textbtn bad">Discard draft and sign out</button>`);
if(id===56)more();
if(id===58){get(1).due='2027-01-02';get(2).stage='Delivered';for(let p of items.filter(v=>!active(v)&&balance(v)))p.receipts.push({amount:balance(p),when:'29 Dec 2026'});render()}
if(id===59){
 if(innerWidth<=760)$('#date').textContent='29 December 2026 · Saved';
 else $('#date').innerHTML='Tuesday, 29 December 2026 &nbsp; · &nbsp; <span class="good">All changes saved</span>';
}
if(dlg.open){const f=dlg.querySelector('input:focus');if(f&&f.type!=='search')f.blur()}
}
