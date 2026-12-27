const {chromium}=require('playwright');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('/*TEST*/',`window.T={get me(){return me},get W(){return W},get host(){return host},get pub(){return pub},ents,drops,trees,shots,CLIMB,stick,cast,spellCd,MT,hud,get mates(){return mates},spawn,swingIt,pack,keys,get myId(){return myId},climb,useE,useBed:bed,setSwing(){return cool},POSTSN:POSTS.length,CHESTS,BRIDGES,POSTS,keep,step(s){for(let i=0;i<s*20;i++)if(host)sim(.05)}};`);
// stand-in for the real room: same calls, carried between tabs by BroadcastChannel
const mock=()=>{const id=Math.random().toString(36).slice(2),bc=new BroadcastChannel('r'),P=new Map();let mine={};
 const mk=(peer,presence,same)=>Object.freeze({peer,by:null,isMe:same,sameTab:same,kind:'viewer',guest:false,presence,updatedAt:Date.now()});P.set(id,mk(id,{},true));
 bc.onmessage=e=>{const m=e.data;if(m.bye)return P.delete(m.id);if(m.hi)bc.postMessage({id,d:mine});if(m.d)P.set(m.id,mk(m.id,m.d,false))};bc.postMessage({id,hi:1});addEventListener('pagehide',()=>bc.postMessage({id,bye:1}));
 window.claude={use:async n=>n!=='room'?null:{peers:()=>[...P.values()],connected:()=>true,onConnection:f=>{setTimeout(()=>f(true),0);return()=>{}},presence:async p=>{const n={...mine,...p};for(const k in n)if(n[k]===null)delete n[k];const s=JSON.stringify(n);window.maxP=Math.max(window.maxP||0,s.length);if(s.length>4096)throw Error('too big');mine=JSON.parse(s);P.set(id,mk(id,mine,true));bc.postMessage({id,d:mine})}}}};
(async()=>{const b=await chromium.launch({args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
const ctx=await b.newContext({viewport:{width:1100,height:700}});await ctx.addInitScript(mock);
await ctx.route('**/*',r=>r.request().url()==='http://g.test/'?r.fulfill({contentType:'text/html',body:html}):r.request().url().includes('fonts')?r.continue().catch(()=>{}):r.abort());
const errs=[];const open=async n=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));await p.goto('http://g.test/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(700);return p};
const ok=(n,v,x='')=>console.log(v?'PASS':'FAIL',n,x);
const A=await open('A');await A.waitForTimeout(800);await A.screenshot({path:'tests/shots/s-start.png'});await A.fill('#name','Ash');await A.click('#go');await A.waitForTimeout(3500);
ok('no crawlers by day',await A.evaluate(()=>![...T.ents.values()].some(e=>'sp'.includes(e.k))));ok('A hosts',await A.evaluate(()=>T.host&&T.pub));
const B=await open('B');await B.fill('#name','Bo');ok('B sees A',/1 player/.test(await B.textContent('#net')),await B.textContent('#net'));
const fr=await B.$('#fresh');if(await fr.isVisible())await fr.click();else await B.click('#go');await B.waitForTimeout(1500);
ok('B follows',await B.evaluate(()=>!T.host));ok('mates',await A.evaluate(()=>T.mates.size)===1&&await B.evaluate(()=>T.mates.size)===1);
{let same=false;for(let i=0;i<5&&!same;i++){const k=()=>[...T.ents.keys()].sort().join(),[x,y]=await Promise.all([A.evaluate(k),B.evaluate(k)]);same=x===y;if(!same)await A.waitForTimeout(300)}ok('same animals',same)}
ok('clock in step',Math.abs(await A.evaluate(()=>T.W.t)-await B.evaluate(()=>T.W.t))<1);
// treasure
await B.evaluate(()=>{const c=T.CHESTS[3];T.me.x=c.x;T.me.y=c.y+50;T.me.hp=100});await B.waitForTimeout(300);await B.evaluate(()=>T.useE());await B.waitForTimeout(300);ok('chest needs a key',await B.evaluate(()=>!T.CHESTS[3].open)&&/Find a key/.test(await B.textContent('#acts')));await B.evaluate(()=>{T.me.key=2});const t0=await A.evaluate(()=>{const t=T.W.t;T.W.t=100.5-.6;return t});await A.waitForTimeout(1500);ok('crawlers rise at night',await A.evaluate(()=>[...T.ents.values()].filter(e=>'sp'.includes(e.k)&&e.g).length)>10);await B.waitForTimeout(500);await B.screenshot({path:'tests/shots/s-chest.png'});await B.evaluate(()=>T.useE());await B.waitForTimeout(400);
ok('guarded chest stays shut',await B.evaluate(()=>!T.CHESTS[3].open));
await A.evaluate(()=>{for(const e of T.ents.values())if('sp'.includes(e.k))T.ents.delete(e.id)});await B.waitForTimeout(400);await B.evaluate(()=>{T.me.hp=100;T.useE()});await B.waitForTimeout(1300);
ok('chest opens for both',await A.evaluate(()=>T.CHESTS[3].open>0)&&await B.evaluate(()=>T.CHESTS[3].open>0));
await B.evaluate(()=>{const c=T.CHESTS[3];T.me.x=c.x;T.me.y=c.y+60});await B.waitForTimeout(900);ok('gold collected',await B.evaluate(()=>T.me.gold)>=3,''+await B.evaluate(()=>T.me.gold));
// dragon
await A.evaluate(()=>{T.me.x=20;T.me.y=170;T.W.t=169.6;for(const[k,x,y]of[['p',-120,230],['s',150,260],['p',60,300]])T.spawn(k,x,y)});await A.waitForTimeout(1900);await A.screenshot({path:'tests/shots/s-burn.png'});
const hot=await A.evaluate(()=>[...T.ents.values()].filter(e=>'sp'.includes(e.k)).map(e=>e.hp/e.mx));ok('monsters burn at sunrise',hot.length>0&&hot.every(h=>h<.95),hot.length+' alight');await A.waitForTimeout(6500);ok('burnt up soon after sunrise',await A.evaluate(()=>![...T.ents.values()].some(e=>'sp'.includes(e.k))));
await A.evaluate(()=>{T.W.t=170+60});await B.evaluate(()=>{T.me.x=1395;T.me.y=-1030});await B.waitForTimeout(900);await B.evaluate(()=>{T.me.hp=100}); // let any hit from the last place land first
await B.waitForTimeout(1500);
ok('dragon stays asleep beside you',await B.evaluate(()=>[...T.ents.values()].find(e=>e.g===4).st===0&&T.me.hp>90),JSON.stringify(await B.evaluate(()=>[[...T.ents.values()].find(e=>e.g===4).st,T.me.hp,T.me.food])));await B.screenshot({path:'tests/shots/s-steal.png'});await B.evaluate(()=>T.useE());await B.waitForTimeout(900);ok('stole the hoard, dragon still asleep',await A.evaluate(()=>T.CHESTS[1].open>0&&[...T.ents.values()].find(e=>e.g===4).st===0));
await A.evaluate(()=>{T.W.t=170+60});await B.evaluate(()=>{T.me.x=1330;T.me.y=-1010+460;T.me.lvl=4;T.me.hp=100});await B.waitForTimeout(900);await B.evaluate(()=>{T.me.x=1290;T.me.y=-840});await B.waitForTimeout(400);ok('dragon still asleep before a hit',await B.evaluate(()=>[...T.ents.values()].find(e=>e.g===4).st===0));await B.evaluate(()=>{const e=[...T.ents.values()].find(e=>e.g===4);T.me.x=e.x;T.me.y=e.y+70;T.me.a=-1.57;T.swingIt()});await B.waitForTimeout(400);await B.evaluate(()=>{T.me.x=1290;T.me.y=-840});
let fire=false,low=100;for(let i=0;i<60;i++){await B.waitForTimeout(100);const o=await B.evaluate(()=>{const h=T.me.hp;T.me.hp=100;return{h,st:[...T.ents.values()].find(e=>e.g===4)?.st}});low=Math.min(low,o.h);if(o.st===3&&!fire){fire=true;await B.waitForTimeout(250);await B.screenshot({path:'tests/shots/s-dragon.png'})}}
ok('dragon breathes fire and hurts',fire&&low<100,'low '+low);
for(let i=0;i<22;i++){await B.evaluate(()=>{T.me.dead=0;T.me.hp=100;const e=[...T.ents.values()].find(e=>e.g===4);if(e){T.me.x=e.x;T.me.y=e.y+70;T.me.a=-1.57;T.swingIt()}});await B.waitForTimeout(400)}
await B.waitForTimeout(300);for(let i=0;i<8;i++){await B.evaluate(()=>{T.me.dead=0;T.me.hp=100;const d=[...T.drops.values()].find(d=>d.k===4);if(d){T.me.x=d.x;T.me.y=d.y}});await B.waitForTimeout(350)}
ok('dragon beaten, scales dropped',await A.evaluate(()=>![...T.ents.values()].some(e=>e.g===4)),JSON.stringify(await B.evaluate(()=>({scale:T.me.scale,gold:T.me.gold,lvl:T.me.lvl}))));
// night
await A.evaluate(()=>{T.W.t=170*2+99;T.me.x=20;T.me.y=250;});await B.evaluate(()=>{T.me.x=90;T.me.y=260});await A.waitForTimeout(9000);
await A.evaluate(()=>{for(const[k,x,y]of[['t',-170,300],['p',160,330],['s',-60,390],['d',230,60]])T.spawn(k,x,y)});await A.waitForTimeout(350);await A.screenshot({path:'tests/shots/s-night.png'});
ok('monsters came',await A.evaluate(()=>[...T.ents.values()].filter(e=>'spt'.includes(e.k)).length)>4);
await A.waitForTimeout(3500);ok('players take damage',await A.evaluate(()=>T.me.hp)<100&&await B.evaluate(()=>T.me.hp)<100,await A.evaluate(()=>T.me.hp)+' '+await B.evaluate(()=>T.me.hp));
await B.evaluate(()=>{T.me.dead=0;T.me.hp=100;T.me.x=20;T.me.y=100;T.climb()});await A.evaluate(()=>{T.me.dead=0;T.me.hp=100;T.me.x=20;T.me.y=100;T.climb()});await A.waitForTimeout(400);const hp=await A.evaluate(()=>T.me.hp);
await A.waitForTimeout(6000);const tr2=await A.evaluate(()=>[...T.ents.values()].filter(e=>e.k==='t'&&e.g).map(e=>e.st));ok('trolls hide at night',tr2.length>0&&tr2.every(s=>s===4),tr2.join());for(const p of[A,B])await p.evaluate(()=>{T.me.house=1;T.me.x=-54;T.me.y=-60;T.useBed()});await A.waitForTimeout(500);await A.screenshot({path:'tests/shots/s-bed.png'});ok('both asleep',await A.evaluate(()=>T.me.house===2&&[...T.mates.values()][0].sleep));
ok('safe in unbreakable house',await A.evaluate(()=>T.me.hp)>=hp-1&&await A.evaluate(()=>T.me.house>0&&T.W.h===200));await A.screenshot({path:'tests/shots/s-house.png'});
console.log('sleep state',JSON.stringify(await A.evaluate(()=>[T.me.house,[...T.mates.values()].map(m=>[m.sleep,m.away])])),await B.evaluate(()=>T.me.house));{const f=()=>new Promise(r=>{let n=0,t=performance.now();const g=()=>{n++;performance.now()-t>2000?r(n/2):requestAnimationFrame(g)};g()});console.log('fps busy night',await Promise.all([A.evaluate(f),B.evaluate(f)]))}await A.waitForTimeout(3000);ok('sleep brings morning',await A.evaluate(()=>T.W.t%170<100),''+await A.evaluate(()=>T.W.t%170));await A.evaluate(()=>{for(let i=0;i<40;i++)T.spawn('s',900+i*9,900)});await A.waitForTimeout(500);
console.log('biggest message',await A.evaluate(()=>maxP),await B.evaluate(()=>maxP));
const n=await B.evaluate(()=>T.ents.size);await A.close({runBeforeUnload:false});await B.waitForTimeout(4000);
ok('B takes over when A leaves',await B.evaluate(()=>T.host&&T.pub),'ents '+n+' -> '+await B.evaluate(()=>T.ents.size));
ok('guards survive handover',await B.evaluate(()=>[...T.ents.values()].filter(e=>e.g).length)>2);const C=await open('C');await C.click('#go');await C.waitForTimeout(1500);ok('C joins B',await C.evaluate(()=>!T.host&&T.mates.size===1));
await C.setViewportSize({width:390,height:780});await C.evaluate(()=>document.body.classList.add('touch'));await C.waitForTimeout(500);await C.screenshot({path:'tests/shots/s-phone.png'});
const P=await open('P');await P.setViewportSize({width:390,height:780});await P.waitForTimeout(400);await P.screenshot({path:'tests/shots/s-phonestart.png'});
const fps=await C.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>2000?r(n/2):requestAnimationFrame(f)};f()}));console.log('fps (software)',fps);
console.log('errors',errs);await b.close()})();
