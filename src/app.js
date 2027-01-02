const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* activities: n name, u unit, k kind (num, dist, dur, lift), s step, q presets */
const BASE={squats:{c:'#ff7352',n:'Squats',u:'squats',k:'num',s:10,q:[25,50,100,150]},strength:{c:'#6f9bff',n:'Strength',u:'sets',k:'lift'},running:{c:'#2fd693',n:'Running',u:'km',k:'dist',s:.5,q:[3,5,8,10]},gym:{c:'#b08bff',n:'Gym',u:'min',k:'dur',s:5,q:[30,45,60,90]},
 pushups:{c:'#ff9f2e',n:'Push-ups',u:'push-ups',k:'num',s:5,q:[10,20,30,50]},plank:{c:'#ee7be0',n:'Plank',u:'sec',k:'num',s:10,q:[30,60,90,120]},walking:{c:'#35d0d6',n:'Walking',u:'km',k:'dist',s:.5,q:[2,3,5,8]},cycling:{c:'#b4dc35',n:'Cycling',u:'km',k:'dist',s:1,q:[10,20,30,50]},swimming:{c:'#59bdff',n:'Swimming',u:'m',k:'dist',s:50,q:[500,1000,1500,2000]},stretching:{c:'#ff86b8',n:'Stretching',u:'min',k:'dur',s:5,q:[5,10,15,20]}};
let T={...BASE};
const XC=['#ffc21f','#7be0b0','#c5a3ff','#ffa07a','#8fc7ff','#f0a0d8'],hue=t=>T[t]?.c||'#9fb4c4';
const P={squats:'<circle cx="13" cy="4.5" r="2"/><path d="M12 8.5 8.5 14H15v6.5M11.5 9.5l7 1.5"/>',strength:'<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',running:'<circle cx="15" cy="4.5" r="2"/><path d="m8 9 4-1.5 3 3 4 .5M12.5 7.500l-2 6 4 2.500v5M10.500 13.500l-2 3.500H4.500"/>',gym:'<path d="M8.500 9.800C6 4 18 4 15.500 9.800"/><circle cx="12" cy="14.500" r="5.800"/>',pushups:'<circle cx="19" cy="8" r="2"/><path d="M16.500 11 3 17.500M15 11.800V18.500"/>',plank:'<circle cx="19.500" cy="9.500" r="2"/><path d="M17 12.500 3 15.500M15.500 13v4.500H19"/>',walking:'<circle cx="12" cy="4.500" r="2"/><path d="M12 8v6l3 6.500M12 14l-3.500 6.500M12 9.500l-3.500 3M12 9.500l3.500 2.500"/>',cycling:'<circle cx="6" cy="16" r="3.800"/><circle cx="18" cy="16" r="3.800"/><path d="m6 16 4-7h5l3 7M10 9l3 7H6M13 16l2.500-9.500H18"/>',swimming:'<circle cx="17.500" cy="8" r="2"/><path d="M3 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 20.500c2-2 4-2 6 0s4 2 6 0 4-2 6 0M5 12.500 11 7l4 5"/>',stretching:'<circle cx="12" cy="4" r="2"/><path d="M12 7.500V14M12 9.500 6 5M12 9.500 18 5M12 14l-5 6.500M12 14l5 6.500"/>',sick:'<path d="M12 20S4 15 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15 12 20 12 20z"/>',own:'<path d="m12 4 2.400 5 5.600.700-4 3.900 1 5.400-5-2.600-5 2.600 1-5.400-4-3.900 5.600-.700z"/>'};
const svg=t=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[t]||P.own}</svg>`,ic=t=>`<span class="ic" style="--c:${hue(t)}">${svg(t)}</span>`;
const fill=k=>{const c=[...new Set((I[k]||[]).filter(e=>e.t!=='sick').map(e=>hue(e.t)))],n=c.length;return n?'background:'+(n>1?`conic-gradient(${c.map((x,i)=>`${x} ${i/n*360}deg ${(i+1)/n*360}deg`)})`:c[0]):''};
const KIND=['Cold','Flu','Illness','Injury','Fatigue','Soreness','Rest day'],isRest=e=>/^(rest|recovery)/i.test(e.kind||'');
const p2=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),D=k=>{const[a,b,c]=k.split('-');return new Date(+a,b-1,+c)},add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),mon=d=>add(d,-((d.getDay()+6)%7)),today=()=>key(new Date()),gap=(a,b)=>Math.round((D(b)-D(a))/864e5);
const fd=(d,o)=>d.toLocaleDateString('en-GB',o),DM={day:'numeric',month:'short'},DMY={...DM,year:'numeric'},r1=n=>Math.round(n*10)/10,nf=n=>r1(n).toLocaleString('en-GB'),pl=(n,w)=>nf(n)+' '+w+(n===1?'':'s'),low=s=>s.toLowerCase();
const clock=m=>{const s=Math.round(m*60),h=Math.floor(s/3600);return(h?h+':'+p2(Math.floor(s%3600/60)):Math.floor(s/60))+':'+p2(s%60)},dur=m=>m<60?nf(m)+' min':Math.floor(m/60)+' h '+Math.round(m%60)+' min';
let E=[],months={},C={goal:3,fav:null,acts:{},targets:{},weights:{},quotes:true},ready=false,col=null,dl=null,form=null,per='month',flt='all',hf='all',off=0,day=null,co=0,shown=20,tt,tab='today',wide=false,qi=0,opt={},wipe=false;
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return n>0?n:0};
const val=e=>e.t==='sick'?0:T[e.t].k==='lift'?num(e.sets):num(e.v);
const mins=e=>e.t==='sick'?0:T[e.t].k==='dur'?num(e.v):e.t==='plank'?num(e.v)/60:num(e.min);
/* calories: each entry uses the weight that applied on its day */
const wDays=()=>Object.keys(C.weights||{}).filter(k=>num(C.weights[k])).sort(),wOn=d=>{const W=wDays(),k=W.filter(x=>x<=d).pop()||W[0];return k?num(C.weights[k]):0},
 kc=e=>e.t==='sick'?null:kcal(e,wOn(e.d),C.acts[e.t]),nk=n=>nf(n<10?Math.round(n):n<200?Math.round(n/5)*5:Math.round(n/10)*10),
 kcs=L=>{const X=L.map(kc),g=X.filter(x=>x!==null);return g.length?['Estimated calories',`${nk(g.reduce((a,b)=>a+b,0))} kcal${X.length>g.length?` <span class="dim">${pl(X.length-g.length,'session')} not counted</span>`:''}`]:null};
const un=(t,n)=>{const u=T[t].u;return n===1&&/^(squats|sets|push-ups)$/.test(u)?u.slice(0,-1):u};
const endOf=e=>e.end===''?today():e.end&&e.end>=e.d?e.end:e.d;
const desc=e=>{if(e.t==='sick'){const n=gap(e.d,endOf(e))+1;return(e.kind||'Ill')+(e.end===''?`, ongoing (day ${n})`:n>1?`, ${n} days to ${fd(D(e.end),DM)}`:'')}
 const a=T[e.t],v=num(e.v),m=num(e.min);if(a.k==='lift')return(e.ex||a.n)+', '+nf(num(e.sets))+' × '+nf(num(e.reps))+(num(e.kg)?' at '+nf(num(e.kg))+' kg':'')+(m?', '+nf(m)+' min':'');
 if(e.t==='squats'||e.t==='pushups')return nf(v)+' '+un(e.t,v);
 return a.n+(v?', '+nf(v)+' '+a.u:'')+(a.k==='dist'&&m?' in '+nf(m)+' min'+(a.u==='km'&&v&&e.t!=='cycling'?` (${clock(m/v)} per km)`:''):'')};
const btn=(a,v,l,on,c='')=>`<button type="button" class="${c}" data-${a}="${esc(v)}" aria-pressed="${!!on}">${esc(l)}</button>`;
const live=()=>Object.keys(T).filter(k=>!T[k].off),favs=()=>(Array.isArray(C.fav)?C.fav:['squats','strength','running','gym']).filter(k=>T[k]&&!T[k].off);
const used=()=>{const s=new Set(E.map(e=>e.t));return Object.keys(T).filter(k=>s.has(k)||favs().includes(k))};

/* storage: one document per month plus settings, private to the viewer */
let q=Promise.resolve();
const merge=(m,x)=>q=q.catch(()=>{}).then(async()=>{const r=col.doc(m);if(months[m]||(await r.get()).exists)await r.update(x);else await r.set(x)});
const put=(m,id,v)=>merge(m,{e:{[id]:v}}),conf=x=>merge('settings',x);
const fail=()=>toast("That didn't save. Try again.");
async function store(e,old){const{id,...b}=e;await put(e.d.slice(0,7),id,b);if(old&&old.d.slice(0,7)!==e.d.slice(0,7))await put(old.d.slice(0,7),id,null)}
const strip=e=>put(e.d.slice(0,7),e.id,null),nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function toast(t,undo){clearTimeout(tt);const b=$('toast');b.textContent='';const s=document.createElement('span');s.textContent=t;b.append(s);if(undo){const u=document.createElement('button');u.textContent='Undo';u.onclick=()=>{b.hidden=true;undo().catch(fail)};b.append(u)}b.hidden=false;tt=setTimeout(()=>b.hidden=true,6000)}

/* figures */
let I={};
function idx(){const m={},t=today();for(const e of E){if(e.t!=='sick'){(m[e.d]??=[]).push(e);continue}const z=endOf(e);let d=D(e.d);for(let i=0;i<1100&&key(d)<=z&&(key(d)<=t||i===0);i++,d=add(d,1))(m[key(d)]??=[]).push(e)}return m}
const act=k=>(I[k]||[]).some(e=>e.t!=='sick'),ill=k=>(I[k]||[]).find(e=>e.t==='sick'&&!isRest(e)),rest=k=>(I[k]||[]).find(e=>e.t==='sick'&&isRest(e)),hcls=k=>ill(k)?' ill':rest(k)?' rest':'';
const amt=(k,f=flt)=>(I[k]||[]).reduce((s,e)=>s+(f==='all'?e.t!=='sick':e.t===f?val(e):0),0);
const sum=(a,b,f=flt)=>{let s=0;const x=key(a),y=key(b);for(const k in I)if(k>=x&&k<=y)s+=f==='all'?act(k):amt(k,f);return s};
const within=(a,b,f)=>{const x=key(a),y=key(b);return E.filter(e=>e.t!=='sick'&&e.d>=x&&e.d<=y&&(!f||f==='all'||e.t===f))};
const first=()=>E.length?E.reduce((a,e)=>e.d<a?e.d:a,E[0].d):today();
function streak(){if(!E.length)return 0;const f=key(mon(D(first())));let w=mon(new Date()),n=0,cur=true;for(;key(w)>=f;w=add(w,-7),cur=false){let a=0,s=0;for(let i=0;i<7;i++){const k=key(add(w,i));a+=act(k);s+=!!ill(k)}if(a>=C.goal)n++;else if(!s&&!cur)break}return n}
function span(p,o){const n=new Date(),Y=n.getFullYear(),M=n.getMonth();if(p==='day'){const d=add(n,o);return[d,d]}if(p==='week'){const a=add(mon(n),o*7);return[a,add(a,6)]}if(p==='month')return[new Date(Y,M+o,1),new Date(Y,M+o+1,0)];if(p==='quarter'){const m=M-M%3+o*3;return[new Date(Y,m,1),new Date(Y,m+3,0)]}if(p==='year')return[new Date(Y+o,0,1),new Date(Y+o,11,31)];return[new Date(+first().slice(0,4),0,1),new Date(Y,11,31)]}
const range=o=>span(per,o),unit=n=>flt==='all'?'active day'+(n===1?'':'s'):un(flt,n);
function toDate(p,f){const[a]=span(p,0),[x,y]=span(p,-1),e=add(x,gap(key(a),today())),z=e<y?e:y;return[sum(a,new Date(),f),key(x)>=first()||first()<=key(z)?sum(x,z,f):0,key(x)>=first()]}

function miles(){const o=[],A=[...E].reverse().filter(e=>e.t!=='sick'),L={},best={},lift={},N={num:[1e3,2500,5e3,1e4,25e3,5e4,1e5,25e4],dist:[50,100,250,500,1e3,2500,5e3]},S=[10,50,100,250,500,1e3];
 for(const e of A){const a=T[e.t],c=L[e.t]??={v:0,n:0},v=val(e),was=c.v;c.v+=v;c.n++;
  const th=e.t==='plank'||a.u==='m'?[]:N[a.k]||[];for(const g of th)if(was<g&&c.v>=g)o.push([e.d,`${nf(g)} ${a.u}${a.k==='num'&&e.t!=='squats'&&e.t!=='pushups'||a.k==='dist'?' of '+low(a.n):''} in total`,e.t]);
  if(S.includes(c.n))o.push([e.d,`${c.n} ${e.t==='pushups'?'push-up':e.t==='squats'?'squat':low(a.n)} sessions`,e.t]);
  if(a.k==='lift'){const k=low((e.ex||a.n).trim()),w=num(e.kg);if(w){if(lift[k]&&w>lift[k])o.push([e.d,`Heaviest ${low(e.ex||a.n)}: ${nf(w)} kg`,e.t]);lift[k]=Math.max(lift[k]||0,w)}}
  else if(a.k==='dist'){const b=best[e.t];if(b&&v>b.v&&b.n>1)o.push([e.d,`Longest ${low(a.n)}: ${nf(v)} ${a.u}`,e.t]);best[e.t]={v:Math.max(b?.v||0,v),n:(b?.n||0)+1}}}
 for(const t of Object.keys(T))if(T[t].k==='num'){let b=0,n=0;for(const k of Object.keys(I).sort()){const v=amt(k,t);if(!v)continue;if(n>1&&v>b)o.push([k,`Most ${t==='squats'||t==='pushups'?T[t].u:low(T[t].n)} in a day: ${nf(v)}${t==='squats'||t==='pushups'?'':' '+T[t].u}`,t]);b=Math.max(b,v);n++}}
 return o.sort((a,b)=>a[0]<b[0]?1:-1)}
function insights(ms){const o=[],n=new Date(),t=today(),f=first();
 const w=ms.find(m=>gap(m[0],t)<7);if(w)o.push([w[1]+(w[0]===t?', today':', '+fd(D(w[0]),{weekday:'long'})),w[2]]);
 const h=E.find(e=>e.t==='sick'&&!isRest(e)&&e.end!==''&&gap(endOf(e),t)<14&&gap(endOf(e),t)>0);if(h){let d=add(D(endOf(h)),1),i=1;for(;key(d)<=t&&!act(key(d));d=add(d,1))i++;if(key(d)<=t)o.push([`You were active again ${pl(i,'day')} after your ${low(h.kind||'illness')} ended`,'sick'])}
 const top=used().map(k=>[k,within(add(n,-60),n,k).length]).sort((a,b)=>b[1]-a[1])[0];if(top?.[1]>3){const[a,b,ok]=toDate('month',top[0]);if(ok&&a&&b&&a!==b&&n.getDate()>6)o.push([`${Math.round(Math.abs(a-b)/b*100)}% ${a>b?'more':'less'} ${low(T[top[0]].n)} than at this point last month`,top[0]])}
 if(gap(f,t)>=29)o.push([`Active on ${sum(add(n,-29),n,'all')} of the past 30 days`]);
 const M=[];for(let i=-1;i>-240;i--){const[a,b]=span('month',i);if(key(a)<f)break;M.push([sum(a,b,'all'),a])}if(M.length>2){const m=M.reduce((a,b)=>b[0]>a[0]?b:a);if(m[0])o.push([`${fd(m[1],{month:'long',year:'numeric'})} is your most active month, with ${pl(m[0],'active day')}`])}
 return o.slice(0,3)}

/* screens */
const ln=(t,a,b='',d='')=>d?`<button type="button" class="ln" ${d}>${ic(t)}<span>${a}</span><span>${b}</span></button>`:`<div class="ln">${ic(t)}<span>${a}</span><span>${b}</span></div>`;
const hb=(a,t,l,on)=>`<button type="button" class="chip" data-${a}="${esc(t)}" aria-pressed="${!!on}">${t==='all'?'':svg(t)}${esc(l)}</button>`;
const totals=L=>{const m={};for(const e of L){const x=m[e.t]??={v:0,n:0};x.v+=val(e);x.n++}return Object.entries(m)};
const tl=(t,x)=>x.v?nf(x.v)+' '+un(t,x.v):pl(x.n,'session');
function draw(){I=idx();
 for(const v of['today','progress','history','options'])$('v-'+v).hidden=v!==tab;document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(tab==='today')home();else if(tab==='progress'){prog();extras();year();const m=miles();$('mss').hidden=!m.length;$('ms').innerHTML=m.slice(0,8).map(x=>ln(x[2],esc(x[1]),`<span class="dim">${fd(D(x[0]),DM)}</span>`)).join('')}else if(tab==='history'){cal();hist()}else options()}

function home(){const n=new Date(),t=today();$('date').textContent=fd(n,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const on=E.filter(e=>e.t==='sick'&&e.end===''),y=ill(key(add(n,-1))),can=ready&&y&&!y.rec&&y.end!==''&&endOf(y)<t&&!ill(t);
 $('ill').innerHTML=on.map(e=>`<div class="row"><span>${esc(e.kind||'Ill')}, day ${gap(e.d,t)+1}</span><button type="button" data-rec="${esc(e.id)}">${isRest(e)?'Finished':'Recovered'}</button></div>`).join('')+(can?`<div class="row"><span>${esc(y.kind||'Ill')} yesterday. Still going?</span><button type="button" data-ext="${esc(y.id)}">Yes, still ill</button></div>`:'');
 const m=mon(n);let a=0;$('week').innerHTML=[0,1,2,3,4,5,6].map(i=>{const d=add(m,i),k=key(d),s=ill(k),r=rest(k),c=act(k);a+=c;const l=fd(d,{weekday:'short'});return`<div><i class="${c?'on':''}${hcls(k)}" style="${fill(k)}" role="img" aria-label="${[c&&'Active',s&&'Ill',r&&'Rest'].filter(Boolean).join(', ')||'Nothing logged'}"></i>${k===t?`<b>${l}</b>`:l}</div>`}).join('');
 const st=streak(),left=C.goal-a,room=7-(n.getDay()+6)%7-(act(t)?1:0);$('wk').textContent=(left<=0?'Weekly goal reached':left<=room?pl(left,'more active day')+' to reach your goal':pl(a,'active day')+' so far this week. A new week starts on Monday')+(st?`. ${pl(st,'week')} on goal in a row`:'')+(ill(t)?". Ill weeks don't break your run":'')+'.';
 const Q=QUOTES[ill(t)?'ill':'active'],qn=Q[(Math.round(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5)+qi)%Q.length];$('quote').hidden=!ready||!C.quotes;$('quote').innerHTML=`<span>${esc(qn[0])}${qn[1]?`<small>${esc(qn[1])}</small>`:''}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/></svg>`;$('quote').setAttribute('aria-label',qn[0]+(qn[1]?' '+qn[1]:'')+' Tap for another quote');
 const cf=2*Math.PI*43;$('ring').innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" stroke="#fff" opacity=".6"/>${a?`<circle cx="50" cy="50" r="43" stroke-dasharray="${Math.min(1,a/C.goal)*cf} ${cf}"/>`:''}</svg><div><b>${a}/${C.goal}</b>days</div>`;
 const F=favs(),O=live().filter(k=>!F.includes(k)),B=[...F.map(k=>[k,T[k].n]),['sick','Health']];
 const sub=k=>{if(k==='sick'){const h=ill(t)||rest(t);return h?esc(h.kind||'Ill'):'Ill or resting'}const L=(I[t]||[]).filter(e=>e.t===k),v=amt(t,k);return L.length?(v?nf(v)+(k==='squats'||k==='pushups'?'':' '+esc(un(k,v))):'Done')+' today':W[k]?'Week: '+tl(k,W[k]):'Tap to log'},
  W=Object.fromEntries(totals(within(m,n))),goal=k=>{const g=Object.values(C.targets||{}).find(g=>g&&g.t===k);if(!g)return'';const[x,z]=span(g.per,0),L=within(x,z,k),v=g.by==='ses'?L.length:L.reduce((s,e)=>s+val(e),0);return`<i role="img" aria-label="Target ${Math.min(100,Math.round(v/g.v*100))}% done"><u style="width:${Math.min(100,v/g.v*100)}%"></u></i>`};
 $('types').innerHTML=B.map(x=>`<button type="button" data-t="${esc(x[0])}" style="--c:${hue(x[0])}">${svg(x[0])}<span>${esc(x[1])}<small>${sub(x[0])}</small></span>${goal(x[0])}</button>`).join('');
 const more=`<button type="button" class="chip" id="wide" aria-expanded="${wide}">${wide?'Fewer':'More activities'}</button><button type="button" class="chip" id="newa">+ Add your own</button>`;
 $('mored').innerHTML=more+(wide?O.map(k=>`<button type="button" class="chip hue" style="--c:${hue(k)}" data-t="${esc(k)}">${svg(k)}${esc(T[k].n)}</button>`).join(''):'');
 $('types').classList.toggle('dense',B.length>6);
 document.querySelectorAll('#types button,#mored [data-t]').forEach(b=>b.disabled=!ready);
 const seen=new Set(),R=[];for(const e of E){if(e.t==='sick'||T[e.t].off)continue;const l=desc(e);if(!seen.has(l)){seen.add(l);R.push([e.id,l])}if(R.length>2)break}
 $('again').hidden=!R.length||!ready;$('again').innerHTML='<h2>Again</h2><div class="row slide">'+R.map(x=>{const e=E.find(z=>z.id===x[0]);return`<button type="button" class="chip hue" style="--c:${hue(e.t)}" data-ag="${esc(x[0])}">${svg(e.t)}${esc(x[1])}</button>`}).join('')+'</div>';}

function extras(){const n=new Date(),m=mon(n);
 const tw=totals(within(m,n));$('tws').hidden=!tw.length;$('tw').innerHTML=tw.map(([k,x])=>`<button type="button" class="st" style="--c:${hue(k)}" data-go="${esc(k)}"><b>${nf(x.v||x.n)}</b>${esc(k==='squats'||k==='pushups'?un(k,x.v):(x.v?un(k,x.v)+' ':'')+low(T[k].n))}</button>`).join('');
 const G=Object.entries(C.targets||{}).filter(x=>x[1]&&T[x[1].t]);$('tgs').hidden=!G.length;$('tg').innerHTML=G.map(([,g])=>{const[x,z]=span(g.per,0),L=within(x,z,g.t),v=g.by==='ses'?L.length:L.reduce((s,e)=>s+val(e),0),p={day:'today',week:'this week',month:'this month',year:'this year',life:'in total'}[g.per];return`<div class="tg" style="--c:${hue(g.t)}">${ic(g.t)}<div><span>${esc(T[g.t].n)}: <b>${nf(v)}</b> of ${nf(g.v)} ${esc(g.by==='ses'?'sessions':T[g.t].u)} ${p}${v>=g.v?', reached':''}</span><div><i style="width:${Math.min(100,v/g.v*100)}%"></i></div></div></div>`}).join('');
 const N=insights(miles());$('ins').hidden=!N.length;$('in').innerHTML=N.map(x=>ln(x[1],esc(x[0]))).join('')}

function prog(){const t=today(),[a,b]=range(off),n=new Date();if(flt!=='all'&&!T[flt])flt='all';
 $('per').innerHTML=[['week','Week'],['month','Month'],['quarter','Quarter'],['year','Year'],['all','All']].map(x=>btn('p',x[0],x[1],per===x[0])).join('');
 $('flt').innerHTML=hb('f','all','Everything',flt==='all')+used().map(k=>hb('f',k,T[k].n,flt===k)).join('');$('pb').style.setProperty('--b',flt==='all'?'#ffd42e':hue(flt));$('v-progress').style.setProperty('--c',flt==='all'?'#ffd42e':hue(flt));
 $('pname').textContent=per==='week'?fd(a,DM)+' to '+fd(b,DMY):per==='month'?fd(a,{month:'long',year:'numeric'}):per==='quarter'?fd(a,{month:'short'})+' to '+fd(b,{month:'short',year:'numeric'}):per==='year'?a.getFullYear():'All time';
 $('prev').hidden=$('next').hidden=per==='all';$('next').disabled=off>=0;
 const tot=sum(a,b);$('num').innerHTML=nf(tot)+`<small>${esc(unit(tot))}</small>`;
 let c='';if(per!=='all'){const[x,y]=range(off-1),el=off===0?gap(key(a),t):1e4,e=add(x,el)<y?add(x,el):y,d=r1(tot-sum(x,e)),w=off===0?'at this point last '+per:'the '+per+' before';
  c=key(y)<first()?'Nothing earlier to compare with yet':d===0?`Same as ${w}`:`${nf(Math.abs(d))} ${d>0?'more':'fewer'} than ${w}`;if(d<0&&flt!=='all'&&T[flt].k==='dist')c=c.replace('fewer','less')}
 $('cmp').textContent=c;
 const B=[],dy=per==='week'||per==='month';if(dy)for(let d=a;d<=b;d=add(d,1)){const k=key(d);B.push({v:amt(k),l:fd(d,{weekday:'short',...DM}),x:per==='week'?fd(d,{weekday:'short'}):d.getDay()===1?'Mon<br>'+d.getDate():'',s:ill(k)||rest(k),d:k})}
 else if(per==='quarter')for(let d=mon(a),i=0;d<=b;d=add(d,7),i++){const x=d<a?a:d,z=add(d,6)>b?b:add(d,6);B.push({v:sum(x,z),l:fd(x,DM)+' to '+fd(z,DM),x:i%3?'':fd(x,DM)})}
 else if(per==='year')for(let i=0;i<12;i++){const d=new Date(a.getFullYear(),i,1);B.push({v:sum(d,new Date(a.getFullYear(),i+1,0)),l:fd(d,{month:'long'}),x:fd(d,{month:'narrow'}),m:(a.getFullYear()-n.getFullYear())*12+i-n.getMonth()})}
 else for(let y=a.getFullYear();y<=b.getFullYear();y++)B.push({v:sum(new Date(y,0,1),new Date(y,11,31)),l:y,x:y});
 const mx=Math.max(1,...B.map(z=>z.v)),u=v=>flt==='all'&&dy?pl(v,'session'):nf(v)+' '+unit(v);
 const nm=flt==='all'?(dy?'Sessions':'Active days'):{km:'Kilometres',min:'Minutes',m:'Metres',sec:'Seconds'}[T[flt].u]||T[flt].u[0].toUpperCase()+T[flt].u.slice(1),base=nm+' per '+(dy?'day':{quarter:'week',year:'month',all:'year'}[per]);$('read').textContent=base;$('dig').hidden=true;
 $('bars').innerHTML=B.map((z,i)=>`<button type="button" data-b="${i}" tabindex="${z.v?0:-1}" aria-label="${esc(z.l+': '+u(z.v))}"><i style="height:${z.v?Math.max(2,z.v/mx*100):0}%"></i></button>`).join('');
 $('ax').innerHTML=B.map(z=>`<span><u class="${z.s&&!isRest(z.s)?'ill':''}"></u>${z.x}</span>`).join('');
 const show=e=>{const g=e.target.closest('[data-b]');if(!g)return;document.querySelectorAll('.bars .sel').forEach(x=>x.classList.remove('sel'));g.classList.add('sel');const z=B[g.dataset.b],k=$('dig');$('read').textContent=z.l+': '+u(z.v)+(z.s?', '+low(z.s.kind||'ill'):'');k.hidden=!(z.v||z.s)||!(z.d||z.m<=0);k.textContent=z.d?'See day':'Open month';k.onclick=()=>{if(z.d){day=z.d;toDay()}else{per='month';off=z.m;draw()}}};
 $('bars').onpointerover=$('bars').onclick=$('bars').onfocusin=show;
 /* figures for the period */
 const L=within(a,b,flt),R=[],sD=D(first())>a?D(first()):a,eD=n<b?n:b,days=Math.max(1,gap(key(sD),key(eD))+1);let h='';
 if(flt==='all'){h=totals(L).sort((x,y)=>y[1].n-x[1].n).map(([k,x])=>ln(k,esc(T[k].n),`${esc(tl(k,x))}${x.v?` <span class="dim">in ${pl(x.n,'session')}</span>`:''}`,`data-f="${esc(k)}"`)).join('');const tm=L.reduce((s,e)=>s+mins(e),0);let si=0,re=0;for(const k in I)if(k>=key(a)&&k<=key(b)){si+=!!ill(k);re+=!!rest(k)}if(tm)R.push(['Time recorded',dur(tm)]);if(si)R.push(['Days ill',si]);if(re)R.push(['Rest days',re])}
 else if(L.length){const K=T[flt].k,ad=new Set(L.map(e=>e.d)).size;R.push([K==='dist'&&flt==='running'?'Runs':'Sessions',L.length],['Active days',ad]);if(days>13)R.push(['Average per week',nf(tot/days*7)+' '+un(flt,0)]);
  let bk,bv=0;for(const k in I)if(k>=key(a)&&k<=key(b)&&amt(k)>bv){bv=amt(k);bk=k}if(bk&&K!=='dist')R.push(['Best day',`${nf(bv)} ${un(flt,bv)} <span class="dim">${fd(D(bk),DMY)}</span>`]);
  if(K==='dist'){const g=L.reduce((x,y)=>num(y.v)>num(x.v)?y:x);R.push(['Longest',`${nf(num(g.v))} ${T[flt].u} <span class="dim">${fd(D(g.d),DMY)}</span>`]);const P=L.filter(e=>num(e.v)&&num(e.min)),km=P.reduce((s,e)=>s+num(e.v),0),m=P.reduce((s,e)=>s+num(e.min),0);if(m){R.push(['Time',dur(m)]);if(T[flt].u==='km'&&flt!=='cycling')R.push(['Average pace',clock(m/km)+' per km']);if(flt==='cycling')R.push(['Average speed',nf(km/m*60)+' km/h'])}
   if(flt==='running'){const f=P.filter(e=>num(e.v)>=4.95&&num(e.v)<=5.5).map(e=>num(e.min)/num(e.v)*5);if(f.length)R.push(['Fastest 5 km',clock(Math.min(...f))])}}
  if(K==='lift'){const v=L.reduce((s,e)=>s+num(e.sets)*num(e.reps)*num(e.kg),0),rp=L.reduce((s,e)=>s+num(e.sets)*num(e.reps),0);R.push(['Total reps',nf(rp)]);if(v)R.push(['Weight lifted',nf(Math.round(v))+' kg'])}}
 const kl=wOn(today())&&kcs(L);if(kl)R.push(kl);
 const ask=ready&&L.length&&!wDays().length?'<button type="button" class="st" id="addw">Estimated calories<b style="text-decoration:underline;text-underline-offset:4px">Add your weight</b></button>':'';
 if(R.length||ask)h+=`<div class="stats" style="margin-top:10px">${R.map(x=>{const[v,d]=String(x[1]).split('<span class="dim">');return`<div class="st">${x[0]}<b>${esc(v)}</b>${d?`<span class="dim">${esc(d.replace('</span>',''))}</span>`:''}</div>`}).join('')+ask}</div>`;
 if(flt!=='all'&&T[flt].k==='lift'){const X={};for(const e of E.filter(e=>e.t===flt).reverse()){const k=low((e.ex||'Strength').trim()),o=X[k]??={n:e.ex||'Strength',f:0,b:0,c:0};o.b=Math.max(o.b,num(e.kg));o.f||=num(e.kg);o.c++}const r=Object.values(X).sort((x,y)=>y.c-x.c),w=x=>x?nf(x)+' kg':'No weight';if(r.length)h+=`<table><tr><th>Exercise, all time</th><th>First</th><th>Heaviest</th></tr>${r.map(o=>`<tr><td>${esc(o.n)}</td><td>${w(o.f)}</td><td>${w(o.b)}</td></tr>`).join('')}</table>`}
 $('best').innerHTML=h||`<p class="dim">${ready?'Nothing logged in this period.':''}</p>`}

function year(){const Y=per==='all'?new Date().getFullYear():range(off)[0].getFullYear(),t=today();let mx=2;if(flt!=='all')mx=Math.max(1,...Object.keys(I).map(k=>amt(k)));let n=0;const o=[];
 for(let m=0;m<12;m++){const f=new Date(Y,m,1);let s='<span style="visibility:hidden"></span>'.repeat((f.getDay()+6)%7);for(let d=f;d.getMonth()===m;d=add(d,1)){const k=key(d),v=amt(k);n+=v>0;s+=`<span data-d="${k}" title="${fd(d,DM)}" style="${flt==='all'?fill(k):''}" class="${v&&flt!=='all'?'l'+Math.min(3,Math.max(1,Math.ceil(v/mx*3))):''}${hcls(k)}${k===t?' now':''}${k>t?' fut':''}"></span>`}o.push(`<div class="mon"><p>${fd(f,{month:'short'})}</p><div>${s}</div></div>`)}
 $('year').innerHTML=o.join('');$('key').innerHTML=(flt==='all'?[...new Set(E.filter(e=>e.t!=='sick').map(e=>e.t))].map(k=>`<span><i style="background:${hue(k)}"></i>${esc(T[k].n)}</span>`).join(''):'<span><i class="l1"></i>Some</span><span><i class="l2"></i>More</span><span><i class="l3"></i>Most</span>')+'<span><i style="box-shadow:inset 0 0 0 2px var(--ill)"></i>Ill</span><span><i style="border:1.5px dashed var(--dim)"></i>Rest</span>';$('yh').textContent=`${Y}: ${pl(n,'day')} ${flt==='all'?'active':'of '+low(T[flt].n)}`}

function cal(){const n=new Date(),f=new Date(n.getFullYear(),n.getMonth()+co,1),t=today();$('cn').textContent=fd(f,{month:'long',year:'numeric'});$('cx').disabled=co>=0;
 let s=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<small>${x}</small>`).join('')+'<span></span>'.repeat((f.getDay()+6)%7);
 for(let d=f;d.getMonth()===f.getMonth();d=add(d,1)){const k=key(d),L=I[k]||[];s+=`<button type="button" data-c="${k}" aria-pressed="${day===k}" ${k>t?'disabled':''} aria-label="${esc(fd(d,{day:'numeric',month:'long'})+': '+(L.map(desc).join('; ')||'nothing logged'))}"><b style="${fill(k)}" class="${act(k)?'on':''}${hcls(k)}${k===t?' now':''}">${d.getDate()}</b></button>`}$('cal').innerHTML=s}
function hist(){$('hf').innerHTML=hb('h','all','Everything',hf==='all')+used().map(k=>hb('h',k,T[k].n,hf===k)).join('')+hb('h','sick','Health',hf==='sick');
 const s=low($('srch').value.trim()),L=(day?I[day]||[]:E).filter(e=>(hf==='all'||e.t===hf)&&(!s||low(desc(e)+' '+(e.note||'')+' '+(T[e.t]?.n||'health')).includes(s)));
 $('hh').textContent=day?fd(D(day),{weekday:'long',day:'numeric',month:'long'}):s?pl(L.length,'result'):'Everything logged';if(!day&&!s&&hf!=='all')$('hh').textContent=hf==='sick'?'Health and rest':T[hf].n;
 let h='',p='';for(const e of day?L:L.slice(0,shown)){const g=day||e.d;if(g!==p){h+=(p?'</div>':'')+`<div class="day">${day?'':`<h3>${fd(D(g),{weekday:'short',...DMY})}</h3>`}`;p=g}h+=`<div class="it">${ic(e.t)}<div><span>${esc(desc(e))}</span>${kc(e)!==null?` <span class="dim" style="display:inline-block">about ${nk(kc(e))} kcal</span>`:''}${e.note?` <span class="dim">${esc(e.note)}</span>`:''}</div><button data-e="${esc(e.id)}">Edit</button><button data-x="${esc(e.id)}">Delete</button></div>`}
 if(p)h+='</div>';else h=`<p class="dim">${day?'Nothing logged on this day.':s||hf!=='all'?'Nothing matches.':ready?'Nothing here yet. Log your first activity on Today.':''}</p>`;
 if(day)h+=`<div class="row" style="margin-top:12px"><b style="width:100%">Add to this day</b>${[...favs(),'sick'].map(k=>`<button type="button" class="chip hue" style="--c:${hue(k)}" data-od="${esc(k)}">${svg(k)}${esc(T[k]?.n||'Health')}</button>`).join('')}<button class="chip" id="allh">Show all days</button></div>`;else if(L.length>shown)h+='<button class="chip" id="more" style="margin-top:12px">Show more</button>';
 $('hist').innerHTML=h}

function options(force){if(!force&&$('opt').contains(document.activeElement)&&/INPUT|SELECT/.test(document.activeElement.tagName))return;
 const F=favs(),sel=(id,o,v)=>`<select id="${id}">${o.map(x=>`<option value="${esc(x[0])}" ${x[0]===v?'selected':''}>${esc(x[1])}</option>`).join('')}</select>`,gt=opt.gt&&T[opt.gt]?opt.gt:'squats',G=Object.entries(C.targets||{}).filter(x=>x[1]&&T[x[1].t]);
 $('opt').innerHTML=`<div class="sec"><h3>Weekly goal</h3><p class="dim">Active days a week, any activity.</p><div class="row"><button type="button" class="chip" id="gm" aria-label="Lower weekly goal" ${!ready||C.goal<2?'disabled':''}>−</button><b style="font-size:24px">${C.goal}</b><button type="button" class="chip" id="gp" aria-label="Raise weekly goal" ${!ready||C.goal>6?'disabled':''}>+</button></div></div>
 <div class="sec"><h3>Targets</h3><p class="dim">Optional, such as 500 squats a week. Progress shows on Today.</p>${G.map(([i,g])=>`<div class="it"><div>${esc(T[g.t].n)}: ${nf(g.v)} ${esc(g.by==='ses'?'sessions':T[g.t].u)} ${{day:'a day',week:'a week',month:'a month',year:'a year',life:'in total'}[g.per]}</div><button data-tx="${esc(i)}">Remove</button></div>`).join('')}
 <div class="cols" style="grid-template-columns:1fr 1fr"><label>Activity${sel('gt',live().map(k=>[k,T[k].n]),gt)}</label><label>Amount<input id="gv" inputmode="decimal" value="${esc(opt.gv)}" autocomplete="off"></label><label>Measured in${sel('gb',[['amt',T[gt].u],['ses','sessions']],opt.gb||'amt')}</label><label>Every${sel('gq',[['day','Day'],['week','Week'],['month','Month'],['year','Year'],['life','In total']],opt.gq||'week')}</label></div><button type="button" class="chip" id="gadd" style="margin-top:12px" ${ready?'':'disabled'}>Add target</button></div>
 <div class="sec"><h3>Calories</h3><p class="dim">${wDays().length?`On. Using ${nf(wOn(today()))} kg. If your weight changes, update it here: earlier entries keep the old one.`:'Off. Add your weight to see a rough estimate for each activity in History and Progress.'} Estimates can be 20 to 30% out and include what you would burn at rest.</p><div class="row" style="align-items:flex-end"><label style="flex:1">Your weight in kg<input id="kgw" inputmode="decimal" value="${esc(opt.kgw??(wOn(today())||''))}" autocomplete="off"></label><button type="button" class="chip" id="kgs" style="min-height:48px" ${ready?'':'disabled'}>Save weight</button>${wDays().length?'<button type="button" id="kgo">Turn off</button>':''}</div></div>
 <div class="sec"><h3>On the Today screen</h3><p class="dim">Tap to show or hide. The rest stay under More activities.</p><div class="row" style="gap:8px">${live().map(k=>btn('fv',k,T[k].n,F.includes(k),'chip')).join('')}</div><div class="row" style="margin-top:14px"><button type="button" class="chip" id="qt" aria-pressed="${C.quotes}">Daily quote: ${C.quotes?'on':'off'}</button></div></div>
 <div class="sec"><h3>New activity</h3><p class="dim">Anything you can count, such as lunges in reps or yoga in min. Tap Light, Moderate or Hard to set the effort used for calories.</p><div class="cols" style="grid-template-columns:1fr 1fr"><label>Name<input id="an" maxlength="24" value="${esc(opt.an)}" autocomplete="off"></label><label>Counted in<input id="au" maxlength="12" list="aus" value="${esc(opt.au)}" autocomplete="off"></label></div><datalist id="aus"><option>reps<option>min<option>km<option>sets<option>steps</datalist><button type="button" class="chip" id="aadd" style="margin-top:12px" ${ready?'':'disabled'}>Add activity</button>
 ${live().filter(k=>!BASE[k]).map(k=>`<div class="it"><div>${esc(T[k].n)} <span class="dim">${esc(T[k].u)}</span></div><button data-al="${esc(k)}" aria-label="Effort for ${esc(T[k].n)}, used for calories: ${['','light','moderate','hard'][C.acts[k]?.l||2]}. Tap to change">${['','Light','Moderate','Hard'][C.acts[k]?.l||2]}</button><button data-ax="${esc(k)}">Remove</button></div>`).join('')}</div>
 <div class="sec"><h3>Your data</h3><p class="dim">Kept in your own private storage behind your passcode, with a copy on this device so it works offline. A backup holds everything; the spreadsheet is a CSV.</p><div class="row" style="gap:8px">${dl?'<button type="button" class="chip" id="bak">Back up</button><button type="button" class="chip" id="csv">Spreadsheet</button>':''}<button type="button" class="chip" id="res" ${ready?'':'disabled'}>Restore a backup</button><button type="button" id="del" style="color:light-dark(#c2260c,#ff8a70)" ${ready?'':'disabled'}>${wipe?'Tap again to delete everything for good':'Delete everything'}</button><button type="button" id="out">Sign out</button></div><input type="file" id="rf" accept=".json,application/json" hidden></div>
 <div class="sec"><h3>Version history</h3><p class="dim">You're on version ${esc(VERSIONS[0].v)}.</p>${VERSIONS.map((x,i)=>`<details class="ver" data-v="${esc(x.v)}" ${i?'':'open'}><summary><b>${esc(x.v)}</b><span>${esc(x.name)}</span><span class="dim">${fd(D(x.date),DMY)}</span></summary><ul>${x.changes.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></details>`).join('')}</div>`}

/* entry form */
function openF(t,d,e){const l=E.find(x=>x.t===t),a=T[t];if(e){form={...e,edit:1};if(t==='sick')form.sp=e.end===''?'on':endOf(e)>e.d?'end':'one'}
 else form={t,d:d||'',note:'',...(t==='sick'?{kind:'Cold',sp:d?'one':'on',end:''}:a.k==='lift'?{ex:l?.ex||'',kg:l?.kg||'',sets:l?.sets||3,reps:l?.reps||10,min:''}:{v:l?.v||(t==='squats'?100:a.q?.[1]||10),...(a.k==='dist'?{min:''}:{})})};fdraw()}
let was=null;
function fdraw(){const f=$('f'),nw=!f.hidden;f.hidden=$('veil').hidden=!form;if(!form)was?.focus?.();if(form){f.style.setProperty('--c',hue(form.t));if(!nw){was=document.activeElement;f.classList.add('up');setTimeout(()=>{f.classList.remove('up')},300);f.tabIndex=-1;setTimeout(()=>f.focus({preventScroll:true}))}}if(!form){f.innerHTML='';return}const t=form.t,a=T[t];
 const fl=(n,l,x='inputmode="decimal"')=>`<label>${l}<input id="${n}" name="${n}" ${x} value="${esc(form[n])}" autocomplete="off"></label>`;let h;
 if(t==='sick'){const own=!KIND.includes(form.kind);h=`<div class="row" style="gap:8px">${KIND.map(k=>btn('k',k,k,form.kind===k,'chip')).join('')}</div>${fl('own','Or something else','maxlength="30" placeholder="Hay fever"').replace('value=""',`value="${own?esc(form.kind):''}"`)}<div class="row" style="gap:8px">${[['on','Ongoing'],['one','One day'],['end','Has ended']].map(x=>btn('sp',x[0],x[1],form.sp===x[0],'chip')).join('')}</div>`}
 else if(a.k==='lift')h=fl('ex','Exercise','list="exs" placeholder="Bench press" maxlength="60"')+`<datalist id="exs">${[...new Set([...E.filter(e=>e.ex).map(e=>e.ex),'Bench press','Deadlift','Shoulder press','Row','Pull-ups'])].map(x=>`<option value="${esc(x)}">`).join('')}</datalist><div class="cols" style="grid-template-columns:repeat(4,1fr)">${fl('kg','Kg')+fl('sets','Sets')+fl('reps','Reps')+fl('min','Min')}</div>`;
 else{const rec=[...new Set(E.filter(e=>e.t===t).map(e=>num(e.v)).filter(Boolean))].slice(0,4).sort((x,y)=>x-y),qv=rec.length>2?rec:a.q||[5,10,20,50];
  h=`<div class="big"><button type="button" data-s="${-(a.s||1)}" aria-label="Less">−</button><input id="v" name="v" inputmode="decimal" aria-label="${esc(a.u)}" value="${esc(form.v)}" autocomplete="off"><button type="button" data-s="${a.s||1}" aria-label="More">+</button></div><p class="dim" style="text-align:center;margin-top:-14px">${esc(a.k==='dur'?'minutes':t==='plank'?'seconds':t==='swimming'?'metres':a.u)}</p><div class="row" style="justify-content:center;gap:8px">${qv.map(v=>btn('q',v,nf(v),0,'chip')).join('')}</div>`+(a.k==='dist'?fl('min','Time in minutes (optional)'):'')}
 const dt=(n,l)=>fl(n,l,`type="date" max="${today()}"`);
 f.innerHTML=`<div class="row sp"><h2>${svg(t)}${esc(a?.n||'Health')}</h2><button type="button" id="cancel" class="chip">Cancel</button></div>`+h+`<div class="cols" style="grid-template-columns:1fr 1.4fr">${dt('d',t==='sick'&&form.sp!=='one'?'Started':'Day')+(t==='sick'&&form.sp==='end'?dt('end','Last day'):'')}${fl('note',t==='gym'?'What you did (optional)':'Note (optional)','maxlength="200"')}</div><div class="row"><button class="save">${form.edit?'Save changes':'Save'}</button></div>`;
 if(!form.d)$('d').value=today();if($('end')&&!form.end)$('end').value=form.end=today()}
async function commit(e,prev){await store(e,prev);toast('Saved: '+desc(e),async()=>{if(prev)await store(prev,e);else await strip(e)})}
async function save(ev){ev?.preventDefault();if(!form||!ready)return;let{edit,sp,own,st,...e}=form,prev=edit?E.find(x=>x.id===e.id):null;e.d=e.d||today();
 if(e.d>today())return toast('Pick today or an earlier day.');
 for(const k of['v','min','kg','sets','reps'])if(k in e)e[k]=num(e[k]);
 if(e.t==='sick'){e.kind=(e.kind||'').trim()||'Illness';e.end=sp==='on'?'':sp==='one'?e.d:e.end||today();if(e.end&&(e.end<e.d||e.end>today()))return toast('The last day must be between the start and today.');
  if(!prev){const x=E.find(z=>z.t==='sick'&&low(z.kind||'')===low(e.kind)&&z.d<=e.d&&endOf(z)>=e.d);if(x){prev=x;e={...e,id:x.id,at:x.at,d:x.d,note:e.note||x.note||'',rec:0,end:e.end===''||x.end===''&&e.d===today()?'':e.end>endOf(x)?e.end:endOf(x)}}}}
 else if(T[e.t].k==='lift'){if(!e.sets||!e.reps)return toast('Enter sets and reps.')}else if(!e.v&&e.t!=='gym')return toast('Enter a number above zero.');
 e.id??=nid();e.at??=Date.now();const keep=form;form=null;fdraw();draw();
 try{await commit(e,prev)}catch{form=keep;fdraw();fail()}}
$('f').onsubmit=save;$('f').oninput=e=>{const n=e.target.name;if(!n)return;if(n==='own'){form.kind=e.target.value||'Cold';document.querySelectorAll('[data-k]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===form.kind))}else form[n]=e.target.value};
$('veil').onclick=()=>{form=null;fdraw()};addEventListener('keydown',e=>{if(!form)return;if(e.key==='Escape'){form=null;fdraw()}else if(e.key==='Tab'){const z=[...$('f').querySelectorAll('button,input')],i=z.indexOf(document.activeElement);if(e.shiftKey?i<1:i===z.length-1){e.preventDefault();z[e.shiftKey?z.length-1:0].focus()}}});
$('srch').oninput=()=>{shown=20;hist()};
$('opt').oninput=e=>{if(e.target.type==='file')return;opt[e.target.id]=e.target.value;if(e.target.id==='gt'){opt.gb='amt';options(1);$('gt').focus()}};

/* backup */
const KEEP=['t','d','v','min','kg','sets','reps','ex','kind','end','note','at','rec'],okE=e=>e&&typeof e==='object'&&typeof e.d==='string'&&/^\d{4}-\d\d-\d\d$/.test(e.d);
const keepT=r=>r.catch(()=>{});
async function restore(file){let b;try{b=JSON.parse(await file.text())}catch{}if(!['dayhue','health-log'].includes(b?.app)||!Array.isArray(b.entries))return toast("That file isn't a Dayhue backup.");
 const S=b.settings||{},acts=S.acts||{},M={};let n=0;for(const e of b.entries){if(!okE(e)||!(e.t==='sick'||BASE[e.t]||acts[e.t])||!/^[\w-]{1,40}$/.test(e.id))continue;const c={};for(const k of KEEP)if(['string','number'].includes(typeof e[k]))c[k]=e[k];(M[e.d.slice(0,7)]??={})[e.id]=c;n++}
 try{await conf({goal:S.goal||3,fav:S.fav||null,acts,targets:S.targets||{},weights:S.weights||{},quotes:S.quotes!==false});for(const m in M)await merge(m,{e:M[m]});toast(`Restored ${pl(n,'record')}.`)}catch{fail()}}

function go(t){tab=t;if(location.hash!=='#'+t)location.hash=t;draw();scrollTo(0,0)}
function toDay(){const n=new Date(),d=D(day);co=(d.getFullYear()-n.getFullYear())*12+d.getMonth()-n.getMonth();hf='all';$('srch').value='';go('history')}
const setC=x=>{if(ready)conf(x).catch(fail)};
document.addEventListener('click',e=>{const b=e.target.closest('button,[data-d]');if(!b||b.closest('#toast'))return;const s=b.dataset;if(b.id!=='del')wipe=false;
 if(s.t){openF(s.t)}
 else if(s.s){form.v=Math.max(0,r1(num(form.v)+ +s.s));$('v').value=form.v}
 else if(s.q){form.v=+s.q;$('v').value=form.v}
 else if(s.k){form.kind=s.k;if(!form.edit&&!form.st)form.sp=s.k==='Rest day'||form.d&&form.d<today()?'one':'on';fdraw()}
 else if(s.sp){form.sp=s.sp;form.st=1;fdraw()}
 else if(s.od)openF(s.od,day);
 else if(s.ag){const x=E.find(z=>z.id===s.ag);if(x)commit({...x,id:nid(),d:today(),at:Date.now(),note:''}).catch(fail)}
 else if(s.rec){const x=E.find(z=>z.id===s.rec);if(x){const y=key(add(new Date(),-1));commit({...x,end:x.d<today()?y:x.d,rec:1},x).catch(fail)}}
 else if(s.ext){const x=E.find(z=>z.id===s.ext);if(x)commit({...x,end:'',rec:0},x).catch(fail)}
 else if(s.p){per=s.p;off=0;draw()}
 else if(s.f){flt=s.f;draw()}
 else if(s.go){flt=s.go;per='week';off=0;go('progress')}
 else if(s.h){hf=s.h;shown=20;hist()}
 else if(s.d){if(s.d<=today()){day=s.d;toDay()}}
 else if(s.c){day=day===s.c?null:s.c;cal();hist();$('cal').querySelector(`[data-c="${s.c}"]`)?.focus()}
 else if(s.e){const x=E.find(z=>z.id===s.e);if(x)openF(x.t,x.d,x)}
 else if(s.x){const x=E.find(z=>z.id===s.x);if(x)strip(x).then(()=>toast('Deleted: '+desc(x),()=>store(x)),fail)}
 else if(s.tx)setC({targets:{[s.tx]:null}})
 else if(s.fv){const F=favs();setC({fav:F.includes(s.fv)?F.filter(k=>k!==s.fv):[...F,s.fv]})}
 else if(s.al)setC({acts:{[s.al]:{l:(C.acts[s.al]?.l||2)%3+1}}});
 else if(s.ax){setC({acts:{[s.ax]:{off:1}}});toast('Removed. Anything you logged with it stays in your history.',()=>conf({acts:{[s.ax]:{off:0}}}))}
 else switch(b.id){
 case'addw':go('options');$('kgw').scrollIntoView({block:'center'});$('kgw').focus({preventScroll:true});break;
 case'newa':go('options');$('an').scrollIntoView({block:'center'});$('an').focus({preventScroll:true});break;
 case'quote':qi++;home();break;case'qt':setC({quotes:!C.quotes});break;
 case'wide':wide=!wide;draw();break;
 case'cancel':form=null;fdraw();draw();break;
 case'prev':off--;draw();break;case'next':off++;draw();break;
 case'cp':co--;day=null;draw();break;case'cx':co++;day=null;draw();break;
 case'gm':setC({goal:C.goal-1});break;case'gp':setC({goal:C.goal+1});break;
 case'kgs':{const v=r1(num($('kgw').value));if(v<25||v>350)return toast('Enter your weight in kg, between 25 and 350.');setC({weights:{[today()]:v}});opt.kgw=undefined;$('kgw').blur();toast('Weight saved. Calories are in History and Progress.');break}
 case'kgo':opt.kgw=undefined;setC({weights:Object.fromEntries(wDays().map(k=>[k,null]))});toast('Calories are off.');break;
 case'gadd':{const v=num($('gv').value);if(!v)return toast('Enter an amount above zero.');setC({targets:{[nid()]:{t:$('gt').value,v,by:$('gb').value,per:$('gq').value}}});opt={};options(1);toast('Target added. See it on Progress.');break}
 case'aadd':{const n=$('an').value.trim(),u=$('au').value.trim();if(!n||!u)return toast('Enter a name and what you count it in.');if(live().some(k=>low(T[k].n)===low(n)))return toast('You already have that activity.');const id='c'+nid();setC({acts:{[id]:{n,u}},fav:[...favs(),id]});opt={};options(1);toast(`${n} added to Today.`);break}
  case'allh':day=null;draw();break;case'more':shown+=40;hist();break;
 case'bak':keepT(dl.save({filename:`dayhue-${today()}.json`,data:JSON.stringify({app:'dayhue',version:1,settings:C,entries:E},null,1)}));break;
 case'csv':{const c=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'},r=[['Date','End date','Activity','Detail','Amount','Unit','Minutes','Weight kg','Reps','Calories (estimate)','Note'],...E.map(x=>[x.d,x.t==='sick'?(x.end===''?'ongoing':endOf(x)):'',T[x.t]?.n||'Health',x.ex||x.kind||'',val(x)||'',T[x.t]?.u||'',mins(x)?r1(mins(x)):'',x.kg||'',x.reps||'',kc(x)===null?'':Math.round(kc(x)),x.note||''])];keepT(dl.save({filename:'dayhue.csv',data:r.map(z=>z.map(c).join(',')).join('\n')}));break}
 case'out':window.store.signOut?.().then(ok=>{if(!ok)toast("Couldn't sign out. Go online so everything can sync first.")});break;
 case'res':$('rf').click();break;
 case'del':if(!wipe){wipe=true;options(1);break}wipe=false;q=q.catch(()=>{}).then(async()=>{for(const m of Object.keys(months))await col.doc(m).delete()});q.then(()=>toast('Everything deleted.'),fail);options(1)}
});
$('opt').addEventListener('change',e=>{if(e.target.id==='rf'&&e.target.files[0]){restore(e.target.files[0]);e.target.value=''}});
addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(t!==tab&&$('v-'+t)){tab=t;draw();scrollTo(0,0)}});
let last=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&last!==today()){last=today();if(form&&!form.d)$('d').value=last;draw()}});

async function start(){const t0=location.hash.slice(1);if(t0&&$('v-'+t0))tab=t0;
 draw();
 const say=t=>{$('stat').textContent=t;$('stat').hidden=!t};
 const db=await window.store.use('db');col=db.collection();say('');
 window.store.use('downloads').then(d=>{dl=d;if(tab==='options')options()});
 col.onSnapshot(sn=>{const M={},L=[];C={goal:3,fav:null,acts:{},targets:{},weights:{},quotes:true};for(const d of sn.docs)if(d.id==='settings'){const b=d.data();C={goal:Math.min(7,Math.max(1,b.goal|0||3)),fav:b.fav,acts:b.acts||{},targets:b.targets||{},weights:b.weights||{},quotes:b.quotes!==false}}
  T={...BASE};for(const[i,[k,a]]of Object.entries(C.acts).sort((x,y)=>x[0]<y[0]?-1:1).entries())if(a?.n&&a.u)T[k]={c:XC[i%XC.length],n:String(a.n),u:String(a.u),k:/^(min|mins|minutes)$/i.test(a.u)?'dur':'num',s:/^steps$/i.test(a.u)?500:/^(km|sets)$/i.test(a.u)?1:5,q:/^steps$/i.test(a.u)?[2000,5000,8000,10000]:[5,10,20,30],off:!!a.off};
  for(const d of sn.docs){M[d.id]=1;if(d.id!=='settings')for(const[i,e]of Object.entries(d.data().e||{}))if(okE(e)&&(e.t==='sick'||T[e.t]))L.push({...e,id:i})}
  L.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:(b.at||0)-(a.at||0));E=L;months=M;
  ready=true;draw()});window.store.onStatus?.(say)}
start();
