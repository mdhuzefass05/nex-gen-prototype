

const $=s=>document.querySelector(s);
const icons={
home:'M3 4a1 1 0 0 1 1-1h6v7H3z M14 3h6a1 1 0 0 1 1 1v6h-7z M3 14h7v7H4a1 1 0 0 1-1-1z M14 14h7v6a1 1 0 0 1-1 1h-6z',
projects:'M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 10h18',
agenda:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M7 3v4m10-4v4M3 11h18m-13 5h2m4 0h2',
people:'M16 21v-1.7A4.3 4.3 0 0 0 11.7 15H7.3A4.3 4.3 0 0 0 3 19.3V21m10-13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 5a3.5 3.5 0 0 1 0 6.7m5 9.3v-1.7a4 4 0 0 0-3-4',
money:'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12a2 2 0 0 0 2 2h15V8M21 12h-5a2 2 0 1 0 0 4h5z',
crew:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M7 18a5 5 0 0 1 10 0',
plus:'M12 5v14M5 12h14',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16.2 16.2 21 21',
x:'m6 6 12 12M6 18 18 6',arrow:'M4 12h16m-6-6 6 6-6 6',go:'M6 18 18 6M6 6h12v12',next:'m9 5 7 7-7 7',
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',pin:'M19 10q0 4-7 11Q5 14 5 10a7 7 0 1 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
cam:'M5 6h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm11 4 5-3v10l-5-3',
focus:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
alert:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v6m0 3v.1',
check:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
review:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 3V6a2 2 0 0 1 2-2zM8 9h8m-8 4h5',
more:'M5 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0M21 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
rupee:'M6 5h12M6 9h12M7 5h3a4 4 0 0 1 0 8H7l8 7'
};
function icon(name,cl=''){return `<svg aria-hidden="true" viewBox="0 0 24 24" class="ic ${cl}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`}
const logo=`<svg aria-hidden="true" viewBox="0 0 42 42"><rect width="42" height="42" rx="12" fill="#d9fa68"/><path fill="#222031" d="M7 31 13 11h6l6.5 10.8L29 11h6l-6 20h-6L16.3 20 13 31z"/></svg>`;
let sequence=0;
function landscape(){
 let seed=1189;function rand(){return (seed=seed*48271%2147483647)/2147483647}
 let art=`<circle cx="720" cy="168" r="108" fill="#ffe3ac" opacity=".13"/><circle cx="720" cy="168" r="78" fill="#ffe3ac" opacity=".18"/><circle cx="720" cy="168" r="55" fill="#fff0b5"/>
 <path d="M0 101 365 169 497 115 582 166 630 147 704 200 756 174 783 180 868 114 884 129 960 92 1050 75V300H0" fill="#d28792"/>
 <path d="M0 40 480 186 587 210 645 185 716 232 792 203 839 175 853 178 886 160 938 142 1000 122V308H0" fill="#a86e8c"/>
 <path d="M0 110 445 167 549 188 630 235 703 268 806 227 891 179 949 183 1000 146V300H0" fill="#765381"/>
 <path d="M0 123 418 206 495 213 570 238 657 286 742 280 907 217 1000 194V307H0" fill="#5b4575"/>
 <path d="M0 288H1000V430H0" fill="url(#LAKE)"/>`;
 for(let i=0;i<150;i++){const y=289+rand()*130,x=310+rand()*700;art+=`<path d="M${x|0} ${y|0}h${(rand()*75+4)|0}" stroke="${Math.abs(x-692)<68?'#ffe4a3':'#724e80'}" stroke-width="${rand()*2+.2}" opacity="${rand()*.45+.12}"/>`}
 function pine(x,y,h,c){return `<path transform="translate(${x|0} ${y|0}) scale(${(h/100).toFixed(3)})" fill="${c}" d="M-1 4V-12L-21-8 -12-19 -18-18 -8-31 -17-28 -7-44 -13-42 -5-56 -10-54 -3-72 -6-71 0-100 6-71 3-72 10-54 5-56 13-42 7-44 17-28 8-31 18-18 12-19 21-8 1-12 1 4Z"/>`}
 function ridge(x0,x1,y0,y1,col,min,max){
 let d=`M${x0} ${y0}`,trees='';for(let x=x0;x<=x1;x+=4){let k=(x-x0)/(x1-x0);let y=y0+(y1-y0)*k+Math.sin(x*.03)*7+rand()*4;d+='L'+x+' '+(y|0);trees+=pine(x,y+3,min+rand()*(max-min)*(y0>y1?k:1-k),col)}return `<path fill="${col}" d="${d} L${x1>950?x1:x0} ${Math.max(y0,y1)+14}Z"/>`+trees}
 art+=ridge(0,607,158,322,'#382e56',10,120)+ridge(761,1001,325,225,'#3b2d59',12,115)+ridge(0,725,301,445,'#211e38',18,130)+ridge(775,1001,446,305,'#241d3c',38,255);
 for(let [x,y,z] of [[575,98,1],[616,82,.8],[636,102,.6],[565,132,.6],[795,109,.75]])art+=`<path transform="translate(${x} ${y}) scale(${z})" d="M-12-4Q-4-5 0 1Q4-5 12-4Q4-3 0 5Q-3-2-12-4" fill="#452d53"/>`;
 return art;
}
const hills=landscape();
function poster(n=0,hero=false){
 const id='g'+sequence++;
 let colors=[['#9e71ab','#ffa17f','#ffd781'],['#dd4c3c','#f9783e','#ffca65'],['#91c5ce','#abdac8','#fff1c0'],['#43308f','#8845cc','#ff97b9'],['#753922','#d58248','#f0c390'],['#1e5a57','#61ac89','#f8e087']][n%6];
 let art=[
 hills.replace('LAKE',id+'r'),
 '<circle cx="545" cy="223" r="187" fill="#ffdb6c"/><path d="M130 440 402 35l25 405M615 440 858 72 925 440" fill="#923334"/><circle cx="493" cy="296" r="86" fill="#da4133"/><path d="M493 215q-15-70 90-70-4 60-90 70" fill="#254d44"/>',
 '<circle fill="#fff1bd" cx="616" cy="153" r="93"/><path fill="#579696" d="M0 256Q320 145 450 262T1000 241V440H0"/><path fill="#266675" d="M0 280Q462 379 700 225T1090 170V450H0"/><path fill="#f9e4c0" d="M400 0H270V430H404V235a112 112 0 0 1 224 0V430H760V0Z"/>',
 '<circle cx="513" cy="210" r="160" fill="#ffa4aa"/><path fill="#33255e" d="M0 430 380 111l70 120 116-64 216 202L1000 170V450z"/><path d="m541 420 139-420" stroke="#fb7dc1" stroke-width="28"/>',
 '<circle cx="438" cy="196" r="211" fill="#9a543a"/><ellipse rx="152" ry="43" cx="516" cy="355" fill="#723634"/><circle cx="645" cy="223" r="75" stroke="#eed9a3" stroke-width="32" fill="none"/><path d="M363 131H638Q635 345 535 349h-71Q366 331 363 131" fill="#fff2dd"/><ellipse cx="501" cy="132" rx="139" ry="50" fill="#eac293"/><ellipse cx="501" cy="135" rx="123" ry="38" fill="#422820"/>',
 '<circle cx="424" cy="180" r="100" fill="#f6e7a3"/><path d="M0 170q250-118 533 153T1000 120V433H0" fill="#317755"/><path d="M0 360Q450 446 728 198T1000 80V440H0" fill="#1a4941"/>'
 ][n%6];
 return `<svg class="cover" aria-hidden="true" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${colors[0]}"/><stop offset=".43" stop-color="${colors[1]}"/><stop offset=".78" stop-color="${colors[2]}"/></linearGradient><linearGradient id="${id}r" x2="0" y2="1"><stop stop-color="#f4a58b"/><stop offset="1" stop-color="#53417c"/></linearGradient></defs><path fill="url(#${id})" d="M0 0H1000V420H0z"/>${art}</svg>`
}

const names=['Asha Rao','Kabir Shah','Meera Jain','Dev Patel'], stages=['Shoot','Edit','Review','Delivered'];
const titles={home:'Studio overview',projects:'Projects',agenda:'Schedule',people:'Clients',money:'Finances',crew:'Team'};
const navNames={...titles,home:'Overview'},today='2026-12-29';
const money=n=>'₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2});
const safe=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const seed=[
 ['Golden Hour','Northline Outdoors',0,'Shoot',1,'2027-01-04',80000,40000,'2026-12-29','16:30','Pawna Lake','Meet at the south jetty. Bring the wide lens and ND filters. Prioritize the sunset sequence.'],
 ['Summer in a Can','Zest Soda',1,'Edit',0,'2026-12-28',55000,30000,'2026-12-22','09:00','Studio B','Cut two vertical teasers and one 30-second film.'],
 ['Room to Breathe','Forma Living',2,'Review',2,'2026-12-29',68000,34000,'2026-12-21','11:30','Bandra','Client to confirm the closing frame of version 2.'],
 ['After Hours','Pulse Audio',3,'Edit',3,'2026-12-30',45000,20000,'2026-12-24','19:00','Studio A','Cut the 15-second preview for social.'],
 ['Morning Ritual','Brew Studio',4,'Delivered',0,'2026-12-20',32000,12000,'2026-12-17','08:30','Powai','Final masters handed off. Awaiting final installment.'],
 ['Field Notes','Northline Outdoors',5,'Shoot',1,'2027-01-08',42000,21000,'2027-01-02','09:00','Lonavala','Pack macro lenses for detail shots.'],
 ['Studio Sessions','Pulse Audio',3,'Delivered',2,'2026-12-17',38000,38000,'2026-12-11','10:00','Studio A','All assets approved.']
];
function initial(){return seed.map(([title,client,art,stage,owner,due,fee,amount,date,time,place,note],id)=>({title,client,art,stage,owner,due,fee,receipts:[{amount,when:'Opening balance'}],date,time,place,note,id}))}
let items=initial(),page='home',filter='All',client='',owner=-1,noticeTimer;
const active=p=>p.stage!=='Delivered',overdue=p=>active(p)&&p.due<today,paid=p=>p.receipts.reduce((t,e)=>t+e.amount,0),balance=p=>p.fee-paid(p),sum=f=>items.reduce((t,p)=>t+f(p),0);
const dateLabel=d=>d===today?'Today':d==='2026-12-30'?'Tomorrow':new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',...(d.slice(0,4)==='2026'?{}:{year:'numeric'})});
const timeLabel=t=>{if(!t)return '';let [h,m]=t.split(':');return (Number(h)%12||12)+':'+m+(h>=12?' PM':' AM')};
function avatar(i){return `<span class="avatar a${i}" aria-hidden="true">${names[i].split(' ').map(w=>w[0]).join('')}</span>`}
const badge=p=>`<span class="stage ${p.stage}">${p.stage}</span>`;
const thumb=p=>`<span class="thumb">${poster(p.art)}</span>`;
const get=id=>items.find(p=>p.id===Number(id));
const navButton=(k,small=false)=>`<button class="nav ${k===page?'active':''}" ${k===page?'aria-current="page"':''} data-action="nav" data-id="${k}">${icon(k)}${navNames[k]}</button>`;
const act=(a,id,label,classes='btn')=>`<button class="${classes}" data-action="${a}" data-id="${id}">${label}</button>`;
const dl=(k,v)=>`<div><small>${k}</small><b>${v}</b></div>`;
const empty=(h,s)=>`<div class="empty"><h3>${h}</h3>${s}</div>`;
const shots=()=>items.filter(p=>p.stage==='Shoot'&&p.date).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
function hero(p,detail=false){
 if(!p)return `<div class="hero">${poster(0)}<div class="legend">${icon('cam')}Schedule</div><div><h2>No upcoming shoots</h2>${act('new','','Schedule shoot '+icon('plus'))}</div></div>`;
 return `<div class="hero">${poster(p.art,true)}<div class="legend">${icon('cam')}${detail?'Call sheet':'Next shoot'}</div><span class="frameMark">${icon('focus')}</span>
 <div><div class="client truncate">${safe(p.client)}</div><h2>${safe(p.title)}</h2>
 <div class="flex meta">${icon('clock')}${dateLabel(p.date)}, ${timeLabel(p.time)}${p.place?'<i></i>'+icon('pin')+safe(p.place):''}</div>
 ${detail?'':act('sheet',p.id,'View call sheet '+icon('go'))}</div></div>`
}
function tasks(){
 let entry=[];
 for(let p of items.filter(overdue))entry.push([p,'red','alert','Overdue '+p.stage.toLowerCase(),p.title+' · Due '+dateLabel(p.due),'open']);
 for(let p of items.filter(q=>q.stage==='Review'&&!overdue(q)))entry.push([p,'amber','review','Awaiting approval',p.title+' · '+p.client,'open']);
 for(let p of items.filter(q=>!active(q)&&balance(q)))entry.push([p,'','money','Collect '+money(balance(p)),p.client+' · '+p.title,'payment']);
 return `<section class="attn card"><div class="row"><h2>Needs attention <span class="count">${entry.length}</span></h2></div>`+(entry.length?entry.map(([p,color,i,t,s,a])=>act(a,p.id,`<span class="glyph ${color}">${icon(i)}</span><span class="grow"><span class="task truncate">${safe(t)}</span><small class="truncate">${safe(s)}</small></span>${icon('next','end')}`,'todo')).join(''):empty('All caught up','No approvals, late projects or delivered balances.'))+'</section>'
}
function metrics(){
 const booked=sum(p=>p.fee),received=sum(paid),late=items.filter(overdue).length;
 let m=[['projects','Active projects',items.filter(active).length,late?late+' past deadline':'On schedule','active',late?'bad':'good'],['rupee','Booked fees',money(booked),items.length+' projects','money',''],['check','Collected',money(received),Math.round(received/booked*100)+'% of booked fees','money','good'],['clock','Outstanding',money(booked-received),items.filter(p=>balance(p)>0).length+' open balances','money','']];
 return '<section class="metrics card" aria-label="Project totals">'+m.map(([i,t,v,d,a,c])=>act(a,'',`<span class="mini">${icon(i)}${t}</span><b>${v}</b><small class="${c}">${d}</small>`,'metric')).join('')+'</section>';
}
function project(p){
 return act('open',p.id,`<span class="mini">${thumb(p)}<span class="grow"><span class="truncate pname">${safe(p.title)}</span><small class="truncate">${safe(p.client)}</small></span></span>
 ${badge(p)}<span class="flex owner">${avatar(p.owner)}${names[p.owner]}</span>
 <span class="due ${overdue(p)?'bad':''}">${overdue(p)?'Overdue · ':active(p)?'<span class="tinylabel">Due </span>':'<span class="tinylabel">Target </span>'}${dateLabel(p.due)}</span>
 <span class="amount ${balance(p)?'':'good'}">${balance(p)?money(balance(p))+'<span class="tinylabel"> left</span>':'Paid'}</span>${icon('next','end')}`,'project');
}
function table(home=false){
 const list=items.filter(p=>home?active(p):(filter==='All'||filter==='Active'&&active(p)||filter===p.stage)&&(!client||client===p.client)&&(owner<0||owner===p.owner)).sort((a,b)=>a.due.localeCompare(b.due));
 const buttons=['All','Active',...stages].map(k=>`<button data-action="filter" data-id="${k}" aria-pressed="${filter===k}" class="${filter===k?'selected':''}">${k}</button>`).join('');
 return `<section class="card panel"><div class="row wrap paneltitle"><h2>${home?'Active projects':client?safe(client):owner>=0?names[owner]:'All projects'} <span class="count">${list.length}</span></h2>${home?act('nav','projects','View all '+icon('arrow'),'textbtn'):(client||owner>=0?act('nav','projects','Clear selection','textbtn'):'')+'<div class="filters">'+buttons+'</div>'}</div>
 <div class="tablehead"><span>Project / Client</span><span>Stage</span><span class="own">Owner</span><span>Deadline</span><span class="right">Balance</span><span></span></div>
 ${list.length?list.map(project).join(''):empty('No matching projects',act('nav','projects','See all projects','textbtn'))}</section>`
}
function panel(title,body){return '<section class="card panel"><div class="paneltitle"><h2>'+title+'</h2></div>'+body+'</section>'}
function agenda(){
 const a=shots(),due=items.filter(active).sort((a,b)=>a.due.localeCompare(b.due));
 return '<div class="stack">'+panel('Shoot agenda',a.map(p=>act('sheet',p.id,`<span class="agendaDay"><b>${dateLabel(p.date)}</b><small>${timeLabel(p.time)}</small></span>${thumb(p)}<span class="grow"><b>${safe(p.title)}</b><small>${safe(p.place)} · ${names[p.owner]}</small></span>${badge(p)}${icon('next','end')}`,'simple')).join('')||empty('No shoots planned','Create a project to book a slot.'))+panel('Upcoming and overdue deadlines',due.map(p=>act('open',p.id,`<b class="agendaDay ${overdue(p)?'bad':''}">${dateLabel(p.due)}</b><span class="grow"><b>${safe(p.title)}</b><small>${safe(p.client)}</small></span>${badge(p)}${icon('next','end')}`,'simple')).join('')||empty('All jobs delivered','New projects will appear here.'))+'</div>'
}
function finances(){
 return '<div class="stack">'+metrics()+panel('Client payments',items.slice().sort((a,b)=>balance(b)-balance(a)).map(p=>act('payment',p.id,`${thumb(p)}<span class="grow"><b>${safe(p.title)}</b><small>${safe(p.client)}</small></span><span class="amount ${balance(p)?'':'good'}">${balance(p)?money(balance(p))+' due':'Paid'}<small>${money(paid(p))} of ${money(p.fee)}</small></span>${icon('next','end')}`,'simple')).join(''))+'</div>';
}
const clients=()=>[...new Set(items.map(p=>p.client))];
function groups(crew=false){
 return panel(crew?'Assignments by owner':'Client accounts',(crew?names:clients()).map((n,i)=>{
 const jobs=items.filter(p=>crew?p.owner===i:p.client===n);
 return act(crew?'owner':'client',i,`${crew?avatar(i):'<span class="glyph">'+icon('people')+'</span>'}<span class="grow"><b>${safe(n)}</b><small>${jobs.length} project${jobs.length!==1?'s':''}</small></span><span class="amount">${crew?jobs.filter(active).length+' active':money(jobs.reduce((s,p)=>s+balance(p),0))+' due'}</span>${icon('next','end')}`,'simple')
 }).join(''))
}
function render(){
 $('#title').textContent=titles[page];$('#date').textContent='Tuesday, 29 December 2026';
 $('#navigation').innerHTML='<div class="navhead">Workspace</div>'+['home','projects','agenda'].map(navButton).join('')+'<div class="navhead second">Management</div>'+['people','money','crew'].map(navButton).join('');
 $('#mobile').innerHTML=['home','projects','agenda'].map(navButton).join('')+act('more','',icon('more')+'More','nav '+(['people','money','crew'].includes(page)?'active':''));
 $('#content').innerHTML=({home:()=>'<div class="feature">'+hero(shots().find(p=>p.date>=today))+tasks()+'</div>'+metrics()+table(true),projects:()=>table(),agenda,people:()=>groups(),money:finances,crew:()=>groups(true)})[page]();
}

const dlg=$('#dlg');
function modal(title,content){
 dlg.innerHTML=`<div class="row dialoghead"><h2 id="heading">${safe(title)}</h2><button aria-label="Close dialog" data-action="close" class="close">${icon('x')}</button></div><div class="inner">${content}</div>`;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;(dlg.querySelector('[autofocus]')||dlg.querySelector('.close')).focus();
}
function notice(msg){clearTimeout(noticeTimer);$('#notice').textContent=msg;noticeTimer=setTimeout(()=>$('#notice').textContent='',3300)}
function navigate(next,f='All',c='',o=-1){dlg.close();page=next;client=c;owner=o;filter=f;render();window.scrollTo(0,0)}
function finish(text){dlg.close();render();notice(text)}
function sheet(p){
 modal('Shoot details',hero(p,true)+`<div class="detail">${dl('Lead',names[p.owner])}${dl('Delivery target',dateLabel(p.due))}${dl('Shoot date',new Date(p.date+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}))}${dl('Call time',timeLabel(p.time))}</div><div class="hint">${safe(p.note)||'No shoot notes yet.'}</div><div class="row">${act('open',p.id,'View project')}${act('advance',p.id,'Move to Edit '+icon('arrow'),'btn primary')}</div>`)
}
function open(p){
 const next=stages[stages.indexOf(p.stage)+1];
 modal(p.title,`<div class="row wrap"><div class="flex">${thumb(p)}<b>${safe(p.client)}</b></div>${badge(p)}</div>
 <div class="detail">${dl('Owner',names[p.owner])}${dl('Deadline',dateLabel(p.due)+(overdue(p)?' · Overdue':''))}${dl('Project fee',money(p.fee))}${dl('Balance',money(balance(p)))}</div>
 ${p.stage==='Shoot'?act('sheet',p.id,icon('cam')+' Call sheet · '+dateLabel(p.date)+' at '+timeLabel(p.time),'textbtn'):''}
 ${p.note?'<div class="hint">'+safe(p.note)+'</div>':''}
 <div class="row wrap">${act('edit',p.id,'Edit details','textbtn')}${act('payment',p.id,balance(p)?'Record payment':'View payments','textbtn')}</div>
 ${next?act('advance',p.id,p.stage==='Review'?'Confirm approval & delivery '+icon('check'):'Move to '+next+' '+icon('arrow'),'btn primary'):''}`)
}
function payment(p){
 const due=balance(p);
 modal('Project payments',`<div class="row"><div><h3>${safe(p.title)}</h3><small>${safe(p.client)}</small></div>${badge(p)}</div>
 <div class="detail">${dl('Project fee',money(p.fee))}${dl('Outstanding',money(due))}</div>
 <div class="ledger"><h3>Payment history</h3>${p.receipts.map(r=>`<div class="row"><span class="muted">${r.when}</span><b>${money(r.amount)}</b></div>`).join('')||'<p class="muted">No payments yet</p>'}</div>
 ${due?`<form id="payform" class="stack"><label>Amount received (₹)<input autofocus name="amount" type="number" min="1" step="1" max="${due}" placeholder="Up to ${money(due)}" required></label><div class="hint" id="left">Remaining balance · ${money(due)}</div><button class="btn primary" type="submit">Record payment</button></form>`:'<p class="good">Paid in full</p>'}`);
 if(!due)return;
 const form=$('#payform'),n=form.elements.amount;
 n.oninput=()=>{$('#left').textContent=n.validity.valid?'Remaining balance · '+money(due-Number(n.value)):'Enter a whole amount from ₹1 to '+money(due)};
 form.onsubmit=e=>{e.preventDefault();let amount=Number(n.value);if(!Number.isInteger(amount)||amount<1||amount>balance(p))return;p.receipts.push({amount,when:'29 Dec 2026'});finish(money(amount)+' recorded · '+money(balance(p))+' outstanding')};
}
function edit(old){
 const p=old||{title:'',client:'',owner:0,stage:'Shoot',fee:'',date:today,due:'2027-01-05',time:'10:00',place:'',note:''};
 const field=(title,name,opts,cl='')=>`<label class="${cl}">${title}<input name="${name}" value="${safe(p[name])}" ${opts}></label>`;
 const select=(title,k,a)=>`<label>${title}<select name="${k}">${a.map((v,i)=>`<option value="${k==='owner'?i:v}" ${(k==='owner'?p[k]===i:p[k]===v)?'selected':''}>${v}</option>`).join('')}</select></label>`;
 modal(old?'Edit project':'New project',`<form class="stack" id="editform"><div class="fields">
 ${field('Project name','title','autofocus required maxlength="60" placeholder="Campaign film"','full')}
 ${field('Client','client','required maxlength="60" list="clients" placeholder="Client name"')}<datalist id="clients">${clients().map(c=>'<option value="'+safe(c)+'"></option>').join('')}</datalist>
 ${select('Owner','owner',names)}${select('Stage','stage',stages)}${field('Deadline','due','type="date" required')}
 ${field('Project fee (₹)','fee','type="number" required min="'+(old?Math.max(paid(p),1):1)+'" max="99999999" step="1" placeholder="0"','full')}
 <div class="fields full" id="shoot">${field('Shoot date','date','type="date" required')}${field('Call time','time','type="time" required')}${field('Location','place','maxlength="55" placeholder="Studio or location"','full')}</div>
 <label class="full">Notes<textarea rows="2" maxlength="300" name="note">${safe(p.note)}</textarea></label></div>
 <div id="problem" role="alert" class="error"></div><button type="submit" class="btn primary">${old?'Save changes':'Create project'}</button></form>`);
 const f=$('#editform'),s=f.elements.stage;
 function toggle(){const on=s.value==='Shoot';$('#shoot').style.display=on?'grid':'none';for(let k of ['date','time'])f.elements[k].required=on}
 s.onchange=toggle;toggle();
 f.onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(f)),error=t=>{$('#problem').textContent=t};
 for(let k of ['title','client','note','place'])data[k]=data[k].trim();
 if(!data.title||!data.client)return error('Enter both a project name and a client.');
 data.owner=Number(data.owner);data.fee=Number(data.fee);
 if(data.stage==='Shoot'){
 if(data.date>data.due)return error('The deadline must be on or after the shoot.');
 if(items.some(v=>v!==old&&v.stage==='Shoot'&&v.owner===data.owner&&v.date===data.date&&v.time===data.time))return error(names[data.owner]+' already has a shoot at this time. Pick another time or owner.');
 }
 if(old){Object.assign(old,data);finish('Project updated')}else{
 const item={...data,receipts:[],id:items.length,art:1+items.length%5};
 items.push(item);navigate('projects');notice('Project created');open(item)}
 };
}
function search(){
 modal('Find a project','<input id="query" autofocus type="search" aria-label="Search projects and clients" placeholder="Search by project or client"><div id="matches"></div>');
 const q=$('#query');q.oninput=()=>{
 let matches=items.filter(p=>(p.title+' '+p.client).toLowerCase().includes(q.value.trim().toLowerCase()));
 $('#matches').innerHTML=matches.map(p=>act('open',p.id,`${thumb(p)}<span class="grow"><b>${safe(p.title)}</b><small>${safe(p.client)}</small></span>${badge(p)}`,'simple')).join('')||empty('No matches','Try another project name or client.')
 };q.oninput()
}
function more(){modal('More',`<div>${['people','money','crew'].map(k=>act('nav',k,icon(k)+titles[k],'simple')).join('')}</div><div class="hint">This demo uses sample data. Changes last until you reload.</div>${act('reset','','Reset demo')}`)}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-action]');if(!button)return;
 const {action:a,id}=button.dataset,p=get(id);
 switch(a){
 case 'nav':navigate(id);break;
 case 'active':navigate('projects','Active');break;
 case 'money':navigate('money');break;
 case 'filter':filter=id;render();document.querySelector('[data-action=filter][aria-pressed=true]')?.focus({preventScroll:true});break;
 case 'owner':navigate('projects','All','',Number(id));break;
 case 'client':navigate('projects','All',clients()[Number(id)]);break;
 case 'open':open(p);break;
 case 'edit':edit(p);break;
 case 'new':edit();break;
 case 'payment':payment(p);break;
 case 'sheet':sheet(p);break;
 case 'search':search();break;
 case 'close':dlg.close();break;
 case 'more':more();break;
 case 'advance':if(active(p)){p.stage=stages[stages.indexOf(p.stage)+1];finish(p.title+' moved to '+p.stage)}break;
 case 'reset':modal('Reset demo?','<p>This will discard your changes and reload the sample projects.</p><div class="row">'+act('close','','Cancel')+act('confirm','','Reset demo','btn primary')+'</div>');break;
 case 'confirm':items=initial();navigate('home');notice('Sample projects restored');break;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!dlg.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();search()}});
$('#brand').innerHTML=logo+'<span>NexGen<small>Creators</small></span>';
$('#mobbrand').innerHTML=logo+'NexGen Creators';$('#mobsearch').innerHTML=icon('search');
$('#search').innerHTML=icon('search')+'<span>Search projects</span><span class="key">/</span>';
$('#new').innerHTML=icon('plus')+'<span>New<span class="newfull"> project</span></span>';
render();
