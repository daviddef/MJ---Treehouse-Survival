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
ok('same animals',await A.evaluate(()=>[...T.ents.keys()].sort().join())===await B.evaluate(()=>[...T.ents.keys()].sort().join()));
ok('clock in step',Math.abs(await A.evaluate(()=>T.W.t)-await B.evaluate(()=>T.W.t))<1);
// wizard
const wz=p=>p.evaluate(()=>{const e=[...T.ents.values()].find(e=>e.k==='w');return e&&{x:e.x|0,y:e.y|0,st:e.st,hp:Math.round(e.hp),mx:e.mx}});
ok('wizard waits on the summit',!!await wz(A),JSON.stringify(await wz(B)));
await A.evaluate(()=>{T.me.x=-250;T.me.y=1200-560;T.stick.y=1;window.kk=setInterval(()=>{T.me.hp=100;T.me.dead=0;T.me.food=90},30)});await A.waitForTimeout(2200);const cl=await A.evaluate(()=>{T.stick.y=0;return Math.hypot(T.me.x-T.MT.x,T.me.y-T.MT.y)});ok('cliff blocks you',cl>445,''+cl);await A.screenshot({path:'tests/shots/s-cliff.png'});
const t1=Date.now();const up=await A.evaluate(()=>new Promise(res=>{let i=0;const P=T.CLIMB,t0=performance.now();T.me.x=0;T.me.y=670;const h=setInterval(()=>{const p=P[i],d=Math.hypot(p[0]-T.me.x,p[1]-T.me.y);if(d<16)i++;if(i>=P.length||performance.now()-t0>24000){clearInterval(h);T.stick.x=T.stick.y=0;res([i,P.length,T.me.x|0,T.me.y|0]);return}T.stick.x=(p[0]-T.me.x)/d;T.stick.y=(p[1]-T.me.y)/d},16)}));ok('can walk up the path to the top',up[0]===up[1],up.join()+' '+((Date.now()-t1)/1000|0)+'s');
await B.evaluate(()=>{T.me.x=60;T.me.y=1300;window.kk=setInterval(()=>{T.me.hp=100;T.me.dead=0;T.me.food=90},30)});
const seen=new Set(),kinds=new Set();let hurtA=100;await A.evaluate(()=>{window.low=100;clearInterval(kk);window.kk=setInterval(()=>{low=Math.min(low,T.me.hp);T.me.hp=100;T.me.dead=0;T.me.food=90},30)});
for(let i=0;i<70;i++){await B.waitForTimeout(130);const o=await B.evaluate(()=>({st:[...T.ents.values()].find(e=>e.k==='w')?.st,s:[...T.shots.values()].filter(q=>!q.by).map(q=>q.k)}));seen.add(o.st);for(const k of o.s)if(!kinds.has(k)){kinds.add(k);await B.waitForTimeout(k===1?950:260);await B.screenshot({path:'tests/shots/s-wiz'+k+'.png'})}}
ok('wizard uses all three spells, friend sees them',kinds.size===3,[...kinds].join()+' states '+[...seen].join());ok('his spells hurt',await A.evaluate(()=>low)<90,''+await A.evaluate(()=>low));ok('tougher with two players',(await wz(A)).mx===900,JSON.stringify(await wz(A)));
ok('no spells before you win',await B.evaluate(()=>{T.cast(0);return T.me.spell===0}));
for(let i=0;i<60&&await wz(A);i++){await B.evaluate(()=>{T.me.lvl=5;const e=[...T.ents.values()].find(e=>e.k==='w');if(e){T.me.x=e.x-40;T.me.y=e.y;T.me.a=0;T.swingIt()}});await B.waitForTimeout(410)}
await B.waitForTimeout(700);ok('wizard beaten, both learn the spells',!(await wz(A))&&await A.evaluate(()=>T.me.spell===1)&&await B.evaluate(()=>T.me.spell===1));await B.screenshot({path:'tests/shots/s-won.png'});
// spells
await A.evaluate(()=>{T.me.x=20;T.me.y=250;T.W.t=112});for(const[k,nm]of[[0,'fire'],[1,'lightning'],[2,'magic potatoes']]){await B.evaluate(()=>{T.me.x=-300;T.me.y=-330;T.me.a=0;T.ents.forEach(e=>{})});const id=await A.evaluate(()=>{for(const e of T.ents.values())if(!e.g)T.ents.delete(e.id);T.W.t=112;const e=T.spawn('t',-120,-330);e.x=-120;e.y=-330;return e.id});await B.waitForTimeout(350);await B.keyboard.press('Digit'+(k+1));await B.waitForTimeout(k===1?420:300);await B.screenshot({path:'tests/shots/s-cast'+k+'.png'});await B.waitForTimeout(1700);const h=await A.evaluate(i=>{const e=T.ents.get(i);return e?e.hp/e.mx:0},id);ok(nm+' hits a troll',h<.85,''+h);if(!k)ok('spell buttons',/Fire.*Lightning.*Magic potatoes/.test(await B.textContent('#acts')))}
await B.keyboard.press('KeyM');await B.waitForTimeout(500);await B.screenshot({path:'tests/shots/s-map.png'});await B.keyboard.press('KeyM');console.log('biggest message',await A.evaluate(()=>maxP));
console.log('errors',errs);await b.close()})();
