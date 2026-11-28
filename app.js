/* Campus Resource Booking and Utilization System - front-end demo (data kept in browser localStorage) */
const K='crbus',$=s=>document.querySelector(s);
const day=n=>{const d=new Date(Date.now()+n*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,0)+'-'+String(d.getDate()).padStart(2,0)};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function seed(){const b=(id,uid,rid,d,start,end,purpose,status)=>({id,uid,rid,date:day(d),start,end,purpose,status});
return{session:null,nid:200,
users:[{id:1,name:'Admin Office',email:'admin@campus.edu',pw:'admin123',role:'ADMIN'},{id:2,name:'Dr. Sharma',email:'faculty@campus.edu',pw:'faculty123',role:'FACULTY'},{id:3,name:'Riya Singh',email:'student@campus.edu',pw:'student123',role:'STUDENT'}],
resources:[{id:1,name:'Computer Lab 1',category:'Laboratory',building:'Block A',capacity:60,available:true},{id:2,name:'Classroom 101',category:'Classroom',building:'Block A',capacity:70,available:true},{id:3,name:'Seminar Hall',category:'Meeting Room',building:'Block B',capacity:120,available:true},{id:4,name:'Main Auditorium',category:'Auditorium',building:'Main Block',capacity:500,available:true},{id:5,name:'Meeting Room 2',category:'Meeting Room',building:'Admin Block',capacity:12,available:true},{id:6,name:'Computer Lab 2',category:'Laboratory',building:'Block A',capacity:60,available:false}],
bookings:[b(1,2,1,-10,'10:00','13:00','Java practical','APPROVED'),b(2,2,1,-7,'10:00','12:00','Java practical','APPROVED'),b(3,2,2,-6,'09:00','15:00','Lectures','APPROVED'),b(4,3,5,-5,'14:00','16:00','Project meeting','APPROVED'),b(5,2,3,-3,'11:00','14:00','Workshop','APPROVED'),b(6,2,4,-2,'10:00','16:00','Orientation','APPROVED'),b(7,3,5,-1,'11:00','12:00','Study group','CANCELLED'),b(8,2,1,1,'10:00','12:00','Java practical','APPROVED'),b(9,3,5,2,'15:00','16:00','Project meeting','PENDING')],
notes:[],hist:[]}}
let db=JSON.parse(localStorage.getItem(K)||'null')||seed(),S={uf:day(-30),ut:day(0),rb:'',rc:'',rcap:'',fb:''};
const save=()=>localStorage.setItem(K,JSON.stringify(db));
const me=()=>db.users.find(u=>u.id==db.session),res=id=>db.resources.find(r=>r.id==id),usr=id=>db.users.find(u=>u.id==id);
const when=b=>new Date(b.date+'T'+b.end),startOf=b=>new Date(b.date+'T'+b.start);
const st=b=>b.status=='APPROVED'&&when(b)<new Date()?'COMPLETED':b.status;
const note=(uid,msg)=>{db.notes.unshift({uid,msg,t:new Date().toLocaleString()})};
const log=(b,a)=>db.hist.unshift({bid:b.id,a,t:new Date().toLocaleString(),by:me().name});
const clash=(rid,d,s,e)=>db.bookings.some(b=>b.rid==rid&&b.date==d&&['PENDING','APPROVED'].includes(b.status)&&s<b.end&&e>b.start);
const hrs=b=>{const m=t=>+t.slice(0,2)*60+ +t.slice(3);return(m(b.end)-m(b.start))/60};
function toast(m,k){const t=$('#toast');t.textContent=m;t.className='show '+(k||'');clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='',3200)}
const tag=s=>`<span class="tag ${s}">${s}</span>`;
const ACCESS={dash:0,resources:0,book:0,bookings:0,util:['ADMIN','FACULTY'],reports:['ADMIN']};
const LABEL={dash:'Dashboard',resources:'Resources',book:'Book a resource',bookings:'Bookings',util:'Utilization',reports:'Reports'};

/* ---------- pages ---------- */
function login(){return `<form class="card login" onsubmit="return doLogin(event)"><h1>Sign in</h1><p class="muted">Book classrooms, labs, halls and meeting rooms in one place.</p>
<label>Email<input id="le" type="email" required autocomplete="username"></label><label>Password<input id="lp" type="password" required autocomplete="current-password"></label>
<button class="btn">Sign in</button><div class="demo">Demo accounts:<code>admin@campus.edu / admin123</code><code>faculty@campus.edu / faculty123</code><code>student@campus.edu / student123</code></div></form>`}
function dash(){const u=me(),mine=u.role=='ADMIN'?db.bookings:db.bookings.filter(b=>b.uid==u.id),today=day(0),now=new Date().toTimeString().slice(0,5);
const up=mine.filter(b=>['APPROVED','PENDING'].includes(b.status)&&when(b)>=new Date()).length;
const busy=r=>db.bookings.some(b=>b.rid==r.id&&b.date==today&&b.status=='APPROVED'&&b.start<=now&&now<b.end);
const ns=db.notes.filter(n=>n.uid==u.id).slice(0,5);
return `<h1>Hello, ${esc(u.name)}</h1><div class="grid"><div class="card stat"><b>${db.resources.filter(r=>r.available).length}</b><span>Resources in service</span></div>
<div class="card stat"><b>${up}</b><span>Upcoming bookings</span></div><div class="card stat"><b>${db.bookings.filter(b=>b.status=='PENDING').length}</b><span>Awaiting approval</span></div></div>
<div class="grid2"><div class="card"><h3>Availability right now</h3>${db.resources.map(r=>`<div class="note">${esc(r.name)} <span class="${!r.available?'busy':busy(r)?'busy':'free'}" style="float:right">${!r.available?'Under maintenance':busy(r)?'In use':'Free'}</span></div>`).join('')}</div>
<div class="card"><h3>Notifications</h3>${ns.length?ns.map(n=>`<div class="note">${esc(n.msg)}<div class="muted">${n.t}</div></div>`).join(''):'<p class="muted">No notifications yet. Booking updates will appear here.</p>'}</div></div>`}
function resources(){const u=me(),rs=db.resources.filter(r=>(!S.rb||r.building==S.rb)&&(!S.rc||r.category==S.rc)&&(!S.rcap||r.capacity>=+S.rcap));
const opt=(k,v)=>[...new Set(db.resources.map(r=>r[k]))].map(x=>`<option ${S[v]==x?'selected':''}>${x}</option>`).join('');
return `<h1>Resources</h1><div class="card filters"><label>Building<select onchange="S.rb=this.value;go()"><option value="">All</option>${opt('building','rb')}</select></label>
<label>Type<select onchange="S.rc=this.value;go()"><option value="">All</option>${opt('category','rc')}</select></label><label>Minimum capacity<input type="number" min="0" value="${S.rcap}" onchange="S.rcap=this.value;go()"></label></div>
<div class="card tw"><table><tr><th>Name</th><th>Type</th><th>Building</th><th>Capacity</th><th>Status</th>${u.role=='ADMIN'?'<th></th>':''}</tr>${rs.map(r=>`<tr><td>${esc(r.name)}</td><td>${r.category}</td><td>${r.building}</td><td>${r.capacity}</td><td><span class="${r.available?'free':'busy'}">${r.available?'In service':'Unavailable'}</span></td>${u.role=='ADMIN'?`<td><button class="btn s g" onclick="toggleRes(${r.id})">${r.available?'Deactivate':'Activate'}</button></td>`:''}</tr>`).join('')||'<tr><td colspan="6" class="muted">No resource matches these filters.</td></tr>'}</table></div>
${u.role=='ADMIN'?`<form class="card" onsubmit="return addRes(event)"><h3>Add a resource</h3><div class="filters"><label>Name<input id="rn" required></label><label>Type<select id="rt"><option>Classroom</option><option>Laboratory</option><option>Auditorium</option><option>Meeting Room</option></select></label><label>Building<input id="rbu" required></label><label>Capacity<input id="rcp" type="number" required></label></div><button class="btn">Add resource</button></form>`:''}`}
function book(){const u=me(),rs=db.resources.filter(r=>r.available&&!(u.role=='STUDENT'&&r.category=='Auditorium'));
return `<h1>Book a resource</h1><div class="grid2"><form class="card" onsubmit="return doBook(event)"><label>Resource<select id="br" onchange="slots()">${rs.map(r=>`<option value="${r.id}">${esc(r.name)} (${r.building}, seats ${r.capacity})</option>`).join('')}</select></label>
<label>Date<input type="date" id="bd" min="${day(0)}" value="${day(0)}" onchange="slots()"></label><div class="row"><label>Start<input type="time" id="bs" value="10:00"></label><label>End<input type="time" id="be" value="11:00"></label></div>
<label>Purpose<input id="bp" required maxlength="80"></label><button class="btn">Book resource</button>${u.role=='STUDENT'?'<p class="muted">Student bookings need admin approval. Auditoriums are not open to students.</p>':''}</form>
<div class="card"><h3>Already booked on this date</h3><div id="sl"></div></div></div>`}
function slots(){const r=+$('#br').value,d=$('#bd').value,l=db.bookings.filter(b=>b.rid==r&&b.date==d&&['PENDING','APPROVED'].includes(b.status)).sort((a,b)=>a.start<b.start?-1:1);
$('#sl').innerHTML=l.length?l.map(b=>`<div class="note">${b.start}–${b.end} ${tag(b.status)}</div>`).join(''):'<p class="muted">Free all day.</p>'}
function bookings(){const u=me(),l=(u.role=='ADMIN'?db.bookings:db.bookings.filter(b=>b.uid==u.id)).slice().sort((a,b)=>(b.date+b.start)<(a.date+a.start)?-1:1);
return `<h1>${u.role=='ADMIN'?'All bookings':'My bookings'}</h1><div class="card tw"><table><tr><th>ID</th>${u.role=='ADMIN'?'<th>Requester</th>':''}<th>Resource</th><th>Date</th><th>Time</th><th>Purpose</th><th>Status</th><th></th></tr>
${l.map(b=>{const s=st(b),fut=startOf(b)>new Date();return `<tr><td>${b.id}</td>${u.role=='ADMIN'?`<td>${esc(usr(b.uid).name)}</td>`:''}<td>${esc(res(b.rid).name)}</td><td>${b.date}</td><td>${b.start}–${b.end}</td><td>${esc(b.purpose)}</td><td>${tag(s)}</td><td>${u.role=='ADMIN'&&s=='PENDING'?`<button class="btn s" onclick="setSt(${b.id},'APPROVED')">Approve</button> <button class="btn s d" onclick="setSt(${b.id},'REJECTED')">Reject</button> `:''}${['PENDING','APPROVED'].includes(b.status)&&fut?`<button class="btn s g" onclick="setSt(${b.id},'CANCELLED')">Cancel</button>`:''}</td></tr>`}).join('')||'<tr><td colspan="8" class="muted">No bookings yet. Book a resource to get started.</td></tr>'}</table></div>
<div class="card"><h3>Booking history</h3>${db.hist.slice(0,8).map(h=>`<div class="note">Booking #${h.bid}: ${h.a} by ${esc(h.by)} <span class="muted">${h.t}</span></div>`).join('')||'<p class="muted">No changes recorded yet.</p>'}</div>`}
function weekdays(f,t){let n=0;for(let d=new Date(f);d<=new Date(t);d.setDate(d.getDate()+1)){const w=d.getDay();if(w&&w<6)n++}return n}
function util(){const av=weekdays(S.uf,S.ut)*10;
const rows=db.resources.map(r=>{const h=db.bookings.filter(b=>b.rid==r.id&&b.status=='APPROVED'&&b.date>=S.uf&&b.date<=S.ut).reduce((a,b)=>a+hrs(b),0),p=av?h/av*100:0;return{r,h,p}});
return `<h1>Utilization</h1><div class="card filters"><label>From<input type="date" value="${S.uf}" onchange="S.uf=this.value;go()"></label><label>To<input type="date" value="${S.ut}" onchange="S.ut=this.value;go()"></label></div>
<div class="card tw"><p class="muted">Utilization = booked hours ÷ available hours × 100. Each room is available 10 hours (08:00–18:00) on working days; cancelled and rejected bookings are not counted. Available hours in this range: ${av}.</p>
<table><tr><th>Resource</th><th>Booked hours</th><th>Utilization</th><th></th><th>Insight</th></tr>${rows.map(({r,h,p})=>`<tr><td>${esc(r.name)}</td><td>${h.toFixed(1)}</td><td>${p.toFixed(1)}%</td><td><div class="bar"><i style="width:${Math.min(p,100)}%"></i></div></td><td class="muted">${p>=60?'High demand: consider more slots':p<15?'Low use: could be reallocated':'Balanced'}</td></tr>`).join('')}</table></div>`}
function csvRows(){return db.bookings.filter(b=>b.date>=S.uf&&b.date<=S.ut&&(!S.fb||res(b.rid).building==S.fb))}
function reports(){const bs=[...new Set(db.resources.map(r=>r.building))];
return `<h1>Reports</h1><div class="card filters"><label>From<input type="date" value="${S.uf}" onchange="S.uf=this.value;go()"></label><label>To<input type="date" value="${S.ut}" onchange="S.ut=this.value;go()"></label>
<label>Building<select onchange="S.fb=this.value;go()"><option value="">All</option>${bs.map(x=>`<option ${S.fb==x?'selected':''}>${x}</option>`).join('')}</select></label></div>
<div class="card"><p>${csvRows().length} booking(s) match this filter. The CSV has booking ID, requester, resource, date, start, end, purpose and status. If nothing matches, you still get a valid file with the headings.</p><button class="btn" onclick="dl()">Download CSV report</button></div>`}
function dl(){const q=v=>'"'+String(v).replace(/"/g,'""')+'"';
const lines=['Booking ID,Requester,Resource,Date,Start,End,Purpose,Status',...csvRows().map(b=>[b.id,q(usr(b.uid).name),q(res(b.rid).name),b.date,b.start,b.end,q(b.purpose),st(b)].join(','))];
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}));a.download='booking-report.csv';a.click();toast('Report downloaded')}

/* ---------- actions ---------- */
function doLogin(e){e.preventDefault();const u=db.users.find(x=>x.email==$('#le').value.trim().toLowerCase()&&x.pw==$('#lp').value);
if(!u){toast('Wrong email or password','bad');return false}db.session=u.id;save();location.hash='#dash';go();return false}
function logout(){db.session=null;save();location.hash='';go()}
function toggleRes(id){const r=res(id);r.available=!r.available;save();toast(r.name+(r.available?' is back in service':' is now unavailable'));go()}
function addRes(e){e.preventDefault();db.resources.push({id:Date.now(),name:$('#rn').value.trim(),category:$('#rt').value,building:$('#rbu').value.trim(),capacity:+$('#rcp').value,available:true});save();toast('Resource added');go();return false}
function doBook(e){e.preventDefault();const u=me(),rid=+$('#br').value,d=$('#bd').value,s=$('#bs').value,en=$('#be').value,p=$('#bp').value.trim(),r=res(rid);
if(!rid||!d||!s||!en||!p)return toast('Fill in all fields','bad');
if(en<=s)return toast('End time must be after start time','bad');
if(new Date(d+'T'+s)<new Date())return toast('Past time slots cannot be booked','bad');
if(!r.available)return toast('This resource is not in service','bad');
if(clash(rid,d,s,en))return toast('This resource is already booked for that time. Choose another slot.','bad');
const b={id:db.nid++,uid:u.id,rid,date:d,start:s,end:en,purpose:p,status:u.role=='STUDENT'?'PENDING':'APPROVED'};
db.bookings.push(b);log(b,b.status=='PENDING'?'Submitted':'Approved');
note(u.id,b.status=='PENDING'?`Request for ${r.name} on ${d} submitted. Waiting for approval.`:`Booking confirmed: ${r.name}, ${d} ${s}–${en}.`);
if(b.status=='PENDING')db.users.filter(x=>x.role=='ADMIN').forEach(a=>note(a.id,`${u.name} requested ${r.name} on ${d}.`));
save();toast(b.status=='PENDING'?'Request submitted':'Booking confirmed');location.hash='#bookings'}
function setSt(id,s){const b=db.bookings.find(x=>x.id==id),r=res(b.rid);b.status=s;log(b,s[0]+s.slice(1).toLowerCase());
note(b.uid,`Your booking for ${r.name} on ${b.date} was ${s.toLowerCase()}.`);save();toast('Booking '+s.toLowerCase());go()}

/* ---------- shell ---------- */
function go(){const u=me(),p=(location.hash||'#dash').slice(1),h=$('#top'),app=$('#app');
if(!u){h.innerHTML='<span class="logo">Campus Resource Booking</span>';app.innerHTML=login();return}
const pg=ACCESS[p]===undefined?'dash':p,ok=!ACCESS[pg]||ACCESS[pg].includes(u.role);
h.innerHTML=`<span class="logo">Campus Resource Booking</span><nav>${Object.keys(LABEL).filter(k=>!ACCESS[k]||ACCESS[k].includes(u.role)).map(k=>`<a href="#${k}" class="${k==pg?'on':''}">${LABEL[k]}</a>`).join('')}</nav><span class="who">${esc(u.name)} (${u.role.toLowerCase()})</span><button class="btn s g" onclick="logout()">Sign out</button>`;
app.innerHTML=ok?window[pg]():'<div class="card"><h1>Access denied (403)</h1><p>Your role does not have permission to open this page.</p></div>';
if(ok&&pg=='book')slots()}
window.addEventListener('hashchange',go);go();
