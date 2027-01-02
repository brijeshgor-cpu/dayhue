/* Saving: every change goes into a queue on this device first, then to the server.
   Changes are merge patches, so sending one twice, or late after being offline, is safe. */
window.store??=(()=>{
const $=i=>document.getElementById(i),K='dayhue:',mem={};
const rd=k=>{try{const v=localStorage.getItem(K+k);return v===null?mem[k]:JSON.parse(v)}catch{return mem[k]}},wr=(k,v)=>{mem[k]=v;try{v===undefined?localStorage.removeItem(K+k):localStorage.setItem(K+k,JSON.stringify(v))}catch{}};
const isO=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),patch=(a,b)=>{const o=isO(a)?{...a}:{};for(const[k,v]of Object.entries(b))if(v===null)delete o[k];else o[k]=isO(v)?patch(o[k],v):v;return o};
let docs=rd('docs')||{},queue=rd('queue')||[],next=null,status=()=>{},busy=null,open,opened=new Promise(r=>open=r);
const view=()=>{const d={...docs};for(const o of queue)if(o.del)delete d[o.doc];else d[o.doc]=patch(d[o.doc],o.patch);return d};
const emit=()=>next?.({docs:Object.entries(view()).map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:false}});
const api=async(p,b)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);try{const r=await fetch('/api/'+p,{method:b?'POST':'GET',signal:c.signal,...(b?{headers:{'content-type':'application/json'},body:JSON.stringify(b)}:{})});let j={};try{j=await r.json()}catch{}return{s:r.status,...j}}finally{clearTimeout(t)}};
const got=d=>{docs=d;wr('docs',d);wr('in',1);open();emit()};
const say=()=>status(queue.length?`${navigator.onLine?"Can't reach the server":"You're offline"}. ${queue.length===1?'1 change is':queue.length+' changes are'} saved on this device and will sync later.`:'');
/* returns true once nothing is waiting; throws only if the server refuses a change */
const sync=()=>busy??=(async()=>{let bad=false;try{do{const n=queue.length,r=await api('log',n?{ops:queue.slice(0,n).map(({doc,del,patch})=>del?{doc,del}:{doc,patch})}:null);
  if(r.s===401){lock();return false}
  if(n&&(r.s===400||r.s===413)){queue=queue.slice(n);wr('queue',queue);emit();bad=true;continue}
  if(r.s!==200||!r.docs)throw 0;queue=queue.slice(n);wr('queue',queue);got(r.docs)}while(queue.length)}catch{}finally{busy=null;say()}if(bad)throw new Error('refused');return!queue.length})();
const add=async o=>{queue.push(o);wr('queue',queue);emit();const was=busy;await sync();if(was&&queue.length)await sync()};
const ref=id=>({get:async()=>({exists:id in view()}),set:p=>add({doc:id,patch:p}),update:p=>add({doc:id,patch:p}),delete:()=>add({doc:id,del:true})});

/* passcode */
let code=(location.hash.match(/^#setup-([\w-]+)$/)||[])[1]||null;
function lock(){const l=$('lock');if(!l.hidden)return;l.hidden=false;$('lt').textContent=code?'Choose a passcode':'Welcome back';$('lp').textContent=code?"At least 8 characters. You'll enter it once on each device.":'Enter your passcode. This device will stay signed in.';$('l2').hidden=!code;$('pc').autocomplete=code?'new-password':'current-password';$('pc').focus()}
$('lf').onsubmit=async e=>{e.preventDefault();const p=$('pc').value,m=t=>{$('le').textContent=t};if(code&&p.length<8)return m('Use at least 8 characters.');if(code&&p!==$('pc2').value)return m("Those don't match.");if(!p)return;
 m('');$('lb').disabled=true;try{const r=await api(code?'setup':'login',code?{code,pass:p}:{pass:p});
  if(r.s===200){if(code){code=null;history.replaceState(null,'','/')}$('pc').value=$('pc2').value='';$('lock').hidden=true;got(r.docs);sync().catch(()=>{})}
  else if(r.s===429)m('Too many wrong tries. Wait 15 minutes, then try again.');
  else if(r.s===409)m('No passcode is set yet. Open your setup link first.');
  else if(code&&r.s===403){code=null;$('lock').hidden=true;history.replaceState(null,'','/');lock();m('That setup link has been used. Enter your passcode.')}
  else m(r.s===403?"That passcode isn't right.":'Something went wrong. Try again.')}catch{m("Can't connect. Check your signal and try again.")}$('lb').disabled=false};
async function signOut(){if(queue.length){await sync().catch(()=>{});if(queue.length)return false}try{const r=await api('logout',{});if(r.s!==200&&r.s!==401)return false}catch{return false}for(const k of['docs','queue','in'])wr(k,undefined);location.replace('/');return true}

/* files: the share sheet on a phone, a download elsewhere */
async function save({filename,data}){const f=new File([data],filename,{type:filename.endsWith('.csv')?'text/csv':'application/json'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))return navigator.share({files:[f]});
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}

if(location.protocol!=='file:'){if(code)lock();else{if(rd('in'))open();sync().then(()=>{if(!rd('in')&&$('lock').hidden){lock();$('le').textContent="Can't connect. Check your signal and try again."}},()=>{})}
 addEventListener('online',()=>{if(rd('in'))sync().catch(()=>{})});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&rd('in'))sync().catch(()=>{})});setInterval(()=>{if(queue.length&&!document.hidden)sync().catch(()=>{})},30000);
 /* A phone keeps the app suspended for days, so look for a new version on every return and reload into it, never while something is being typed. */
 const sw=navigator.serviceWorker;if(sw){let had=!!sw.controller,stale=false;const swap=()=>{if(stale&&!document.hidden&&$('f').hidden&&$('lock').hidden&&!/^(INPUT|SELECT)$/.test(document.activeElement?.tagName)){stale=false;location.reload()}};
  sw.addEventListener('controllerchange',()=>{if(had)stale=true;had=true;swap()});sw.register('/sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden){swap();r.update().catch(()=>{})}})).catch(()=>{});setInterval(swap,5000)}}
return{signOut,onStatus:f=>{status=f;say()},use:async n=>{if(n==='downloads')return{save};if(n!=='db')return null;await opened;return{collection:()=>({doc:ref,onSnapshot:f=>{next=f;emit()}})}}}})();
