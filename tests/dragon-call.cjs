// The dragon call: every dragon you own comes to you, follows, protects you, sleeps when you do, and friends see it
const {chromium}=require('playwright');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('/*TEST*/',`window.T={get me(){return me},get W(){return W},get host(){return host},ents,spawn,own,herd,swapPet,flock,callAll,flockWord,readFlock,ride,rideGo,flying,mates,pack,setBuilt,enc,keep,trees,drop,HOUSE,DAY,get petP(){return petP}};`);
fs.mkdirSync(__dirname+'/shots',{recursive:true});
// stand-in for the real room: same calls, carried between tabs by BroadcastChannel
const mock=()=>{const id=Math.random().toString(36).slice(2),bc=new BroadcastChannel('r'),P=new Map();let mine={};
 const mk=(peer,presence,same)=>Object.freeze({peer,by:null,isMe:same,sameTab:same,kind:'viewer',guest:false,presence,updatedAt:Date.now()});P.set(id,mk(id,{},true));
 bc.onmessage=e=>{const m=e.data;if(m.bye)return P.delete(m.id);if(m.hi)bc.postMessage({id,d:mine});if(m.d)P.set(m.id,mk(m.id,m.d,false))};bc.postMessage({id,hi:1});addEventListener('pagehide',()=>bc.postMessage({id,bye:1}));
 window.claude={use:async n=>n!=='room'?null:{peers:()=>[...P.values()],connected:()=>true,onConnection:f=>{setTimeout(()=>f(true),0);return()=>{}},presence:async p=>{const n={...mine,...p};for(const k in n)if(n[k]===null)delete n[k];const s=JSON.stringify(n);window.maxP=Math.max(window.maxP||0,s.length);if(s.length>4096)throw Error('too big');mine=JSON.parse(s);P.set(id,mk(id,mine,true));bc.postMessage({id,d:mine})}}}};
(async()=>{const ok=(n,v,x='')=>console.log(v?'PASS':'FAIL',n,x),errs=[],b=await chromium.launch();
const ctx=async(o={},m)=>{const c=await b.newContext({viewport:{width:1280,height:760},...o});if(m)await c.addInitScript(mock);await c.route('**/*',r=>r.request().url().startsWith('http://g.test/')&&!r.request().url().includes('peerjs')?r.fulfill({body:html,contentType:'text/html'}):r.abort());return c};
const start=async c=>{const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://g.test/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(500);await p.click('#go');await p.waitForTimeout(400);
 await p.evaluate(()=>{Object.assign(T.me,{tut:63,x:20,y:330});window.clear=()=>{for(const e of T.ents.values())if(!e.g)T.ents.delete(e.id)};setInterval(()=>{T.me.hp=100;T.me.food=90;if(!window.wild)clear()},50)});return p};
const until=(p,f,t=9000,a)=>p.waitForFunction(f,a,{timeout:t}).then(()=>true,()=>false),near=n=>[...T.flock.values()].filter(q=>Math.hypot(q.x-T.me.x,q.y-T.me.y)<420).length===n;
const solo=async()=>{const c=await ctx({viewport:{width:390,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:2}),p=await start(c),E=(f,a)=>p.evaluate(f,a),w=t=>p.waitForTimeout(t),M=t=>p.locator('#panlist button',{hasText:t}),shot=n=>p.screenshot({path:'tests/shots/c-'+n+'.png'});
 await E(()=>{T.W.t=20;T.own(1,80)});await w(200);await p.tap('#petb');await w(200);ok('with one dragon the call waits for a second',await M('Dragon call').isDisabled());await p.tap('#panx');
 await E(()=>{for(const[k,g]of[[2,60],[3,30],[4,100],[1,10],[6,70]])T.own(k,g)});await p.tap('#petb');await w(200);await shot('menu');
 ok('the dragon screen has a switch that is off',/Off/.test(await M('Dragon call').textContent()));await M('Dragon call').tap();await w(200);ok('one tap turns it on',await E(()=>T.me.call===1)&&/On/.test(await M('Dragon call').textContent()));await shot('menu-on');await p.tap('#panx');
 ok('all the others come to you',await until(p,near,9000,5),''+await E(()=>T.flock.size));await w(1200);await shot('around');
 await E(()=>{T.me.x=900;T.me.y=900});await w(200);ok('they follow you',await until(p,near,9000,5));
 // protecting: the player never lifts a finger
 await E(()=>{window.wild=1;clear();T.W.t=T.DAY+8;T.me.kills=0;for(let i=0;i<6;i++)T.spawn('m',T.me.x+Math.cos(i)*300,T.me.y+Math.sin(i)*300)});await w(700);await shot('fight');
 ok('they beat six mummies for you',await until(p,()=>![...T.ents.values()].some(e=>e.k==='m'),15000));ok('and you get the credit',await E(()=>T.me.kills>=6),''+await E(()=>T.me.kills));
 await E(()=>{window.wild=0;clear();T.W.t=190;T.me.x=20;T.me.y=330});
 // swap and hatch while they are all out
 const all=()=>E(()=>[T.me.pet,...T.herd().map(o=>o.k)].sort().join(''));const was=await all();await until(p,near,9000,5);await E(()=>T.swapPet(T.herd()[0]));await w(300);ok('swapping keeps every dragon in the air',await all()===was&&await E(()=>T.flock.size===5&&T.petP&&Math.hypot(T.petP.x-T.me.x,T.petP.y-T.me.y)<600));
 // riding
 await E(()=>{T.me.pmode=0;T.me.petg=100;T.rideGo()});ok('you can still ride',await until(p,()=>T.flying()&&T.ride.h>.9));await E(()=>window.mv=setInterval(()=>{T.ride.vx=400;T.ride.vy=0},20));await w(2500);ok('they fly along',await E(near,5));await shot('ride');await E(()=>{clearInterval(mv);T.ride.vx=0;T.ride.on=false;T.ride.h=0;T.me.x=20;T.me.y=330});
 // bed
 await E(()=>{T.me.house=2});ok('they sleep behind the tree house when you go to bed',await until(p,()=>[...T.flock.values()].every(q=>q.rest),12000));await E(()=>T.me.house=0);ok('and wake with you',await until(p,()=>[...T.flock.values()].every(q=>!q.rest)));
 await E(()=>T.keep());await p.reload({waitUntil:'domcontentloaded'});await w(500);await p.click('#go');await w(700);ok('the call is still on after coming back',await E(()=>T.me.call===1&&T.flock.size===5));
 await p.tap('#petb');await w(200);await M('Dragon call').tap();await p.tap('#panx');ok('the switch sends them home',await until(p,()=>!T.me.call&&T.flock.size===0,9000)&&await all()===was);
 // a full den, on a slow phone
 await E(()=>{for(let i=0;i<30;i++)T.own(1+i%6,60);T.me.x=0;T.me.y=500});await w(300);const fps=()=>E(()=>new Promise(r=>{let n=0;const t=performance.now(),f=()=>{n++;const d=performance.now()-t;d>2000?r(Math.round(n/d*1000)):requestAnimationFrame(f)};f()})),f0=await fps();await E(()=>T.callAll());ok('23 more dragons can come at once',await until(p,near,12000,23));await w(1000);await shot('full');const f1=await fps();console.log('frames a second, without and with 24 dragons:',f0,f1);await c.close()};
const pair=async()=>{const c=await ctx({},true),A=await start(c),B=await start(c),w=t=>A.waitForTimeout(t);await w(3500);const[H,G]=await A.evaluate(()=>T.host)?[A,B]:[B,A];
 for(const p of[H,G])await p.evaluate(()=>{for(let i=0;i<30;i++)T.own(1+i%6,99);T.me.call=1;window.wild=1});await H.evaluate(()=>{clear();T.me.x=0;T.me.y=330});await G.evaluate(()=>{T.me.x=1500;T.me.y=1500;const M=[...T.mates.values()];return M.length});await w(1500);
 ok('a friend sees your dragons around you',await until(H,()=>{const m=[...T.mates.values()][0];return m.flock?.size===23&&[...m.flock.values()].filter(q=>Math.hypot(q.x-m.x,q.y-m.y)<450).length===23}));
 await H.evaluate(()=>{for(let i=0;i<8;i++)T.spawn('m',1500+Math.cos(i)*320,1500+Math.sin(i)*320)});await w(500);await G.screenshot({path:'tests/shots/c-friend.png'});ok('they protect a guest too',await until(H,()=>![...T.ents.values()].some(e=>e.k==='m'),15000));
 // the fullest message: a big camp, many creatures, a full flock
 await H.evaluate(()=>{T.trees.filter(t=>!t.edge).slice(0,70).forEach(t=>{t.down=true;t.back=240});for(let i=0;i<40;i++)T.drop(3,900,300);T.setBuilt(Array.from({length:60},(_,i)=>T.enc('f',30+i%10,48+(i/10|0))).join(''));for(let i=0;i<90;i++)T.spawn('r',300+i*9,900)});await w(2500);
 ok('and that really was a full one',await H.evaluate(()=>JSON.stringify(T.pack()).length>3000),''+await H.evaluate(()=>JSON.stringify(T.pack()).length));const m=await Promise.all([H,G].map(p=>p.evaluate(()=>window.maxP)));ok('the message always fits',Math.max(...m)<=4096,m.join());
 ok('a broken or rude message is harmless',await H.evaluate(()=>[null,7,'','9z','1',{},'x'.repeat(9999)].every(v=>T.readFlock(v).length===0)&&T.readFlock('1a'.repeat(5000)).length===23));
 await G.evaluate(()=>T.callAll());ok('and sees them leave',await until(H,()=>[...T.mates.values()][0].flock.size===0,9000));await c.close()};
await solo();await pair();ok('no page errors',!errs.length,errs.slice(0,3).join('|'));await b.close()})();
