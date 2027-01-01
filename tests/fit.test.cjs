// Today must fit one phone screen without scrolling.
const{chromium}=require('playwright'),A=require('assert'),http=require('http'),fs=require('fs'),OUT=__dirname+'/out/';fs.mkdirSync(OUT,{recursive:true});
const P=__dirname+'/../public',srv=http.createServer((q,r)=>{const f=P+(q.url==='/'?'/index.html':q.url);fs.existsSync(f)?r.end(fs.readFileSync(f)):(r.statusCode=404,r.end())}).listen(0);
const e={a:{t:'squats',d:'2027-01-01',v:100,at:1},b:{t:'sick',d:'2027-01-01',kind:'Flu',end:'',at:2},c:{t:'running',d:'2026-12-30',v:5,at:0}};
(async()=>{const b=await chromium.launch(),U='http://localhost:'+srv.address().port+'/';
const go=async(name,w,h,theme,fav,ill=true)=>{const c=await b.newContext({viewport:{width:w,height:h},colorScheme:theme,timezoneId:'Europe/London',serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',x=>{throw x});await p.clock.setFixedTime('2027-01-01T12:00:00Z');
await p.addInitScript(d=>{window.store={use:async n=>n==='db'?{collection:()=>({doc:()=>({}),onSnapshot:f=>f({docs:Object.entries(d).map(([id,x])=>({id,data:()=>x})),metadata:{}})})}:null}},{settings:{goal:7,fav,targets:{x:{t:'squats',v:500,by:'amt',per:'week'}}},'2026-12':{e:{c:e.c}},'2027-01':{e:ill?{a:e.a,b:e.b}:{a:e.a}}});
await p.goto(U);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:OUT+'fit-'+name+'.png'});
const m=await p.evaluate(()=>({over:document.documentElement.scrollHeight-innerHeight,side:document.documentElement.scrollWidth-innerWidth,clip:[...document.querySelectorAll('#types button')].filter(x=>x.scrollHeight>x.clientHeight+1||x.scrollWidth>x.clientWidth+1).map(x=>x.textContent),low:document.querySelector('#again').getBoundingClientRect().bottom-document.querySelector('nav').getBoundingClientRect().top}));
console.log(name,JSON.stringify(m));await c.close();return m};
const five=['squats','strength','running','stretching','walking'],eight=[...five,'gym','cycling','swimming'];
const R=await Promise.all([go('iphone',393,763,'light',five),go('dark',393,763,'dark',five,false),go('small',375,633,'light',five),go('nine',393,763,'light',eight),go('browser',390,664,'light',five),go('desktop',1100,800,'light',five)]);
for(const m of R){A.ok(m.over<=0,'scrolls');A.ok(m.side<=0);A.deepEqual(m.clip,[]);A.ok(m.low<=0)}
console.log('fit ok');await b.close()})().catch(x=>{console.log(x.message);process.exitCode=1}).finally(()=>{srv.close();process.exit()});
