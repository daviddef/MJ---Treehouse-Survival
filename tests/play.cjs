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
// an animal may appear between the two readings, so compare up to five times
let same=false;for(let i=0;i<5&&!same;i++){const k=()=>[...T.ents.keys()].sort().join(),[x,y]=await Promise.all([A.evaluate(k),B.evaluate(k)]);same=x===y;if(!same)await A.waitForTimeout(300)}ok('same animals',same);
ok('clock in step',Math.abs(await A.evaluate(()=>T.W.t)-await B.evaluate(()=>T.W.t))<1);
const x0=await B.evaluate(()=>T.me.x);await B.keyboard.down('KeyD');await B.waitForTimeout(500);await B.keyboard.up('KeyD');await B.waitForTimeout(400);
const bx=await B.evaluate(()=>T.me.x);ok('B walks, A sees it',bx>x0+40&&Math.abs(await A.evaluate(()=>[...T.mates.values()][0].x)-bx)<5,x0+' -> '+bx);
// ladder and map
await A.evaluate(()=>{T.me.x=22;T.me.y=140});await A.keyboard.down('KeyW');await A.waitForTimeout(700);await A.keyboard.up('KeyW');ok('walks up the ladder',await A.evaluate(()=>T.me.house===1));await A.keyboard.down('KeyW');await A.waitForTimeout(900);await A.keyboard.up('KeyW');await A.waitForTimeout(700);const rm=await A.evaluate(()=>[T.me.x,T.me.y+40]);ok('walks into the room, table stops you',rm[1]<30&&rm[1]>-50,rm.join());await A.screenshot({path:'tests/shots/s-room.png'});await A.keyboard.down('KeyS');await A.waitForTimeout(1700);await A.keyboard.up('KeyS');ok('walks back down',await A.evaluate(()=>T.me.house===0));
await A.waitForTimeout(600);await A.screenshot({path:'tests/shots/s-fly.png'});await A.waitForTimeout(500);await A.screenshot({path:'tests/shots/s-fly2.png'});await A.keyboard.press('KeyM');await A.waitForTimeout(500);await A.screenshot({path:'tests/shots/s-map.png'});ok('map opens',await A.isVisible('#mapc'));await A.keyboard.press('KeyM');ok('map closes',!await A.isVisible('#mapc'));
// B kills a rabbit the host put beside B, and picks up its meat
const eid=await A.evaluate(()=>{const m=[...T.mates.values()][0];return T.spawn('b',m.tx+55,m.ty).id});await B.waitForTimeout(400);
for(let i=0;i<9;i++){await B.keyboard.press('Space',{delay:60});await B.waitForTimeout(420);await B.evaluate(id=>{const e=T.ents.get(id);if(e){T.me.x=e.x-40;T.me.y=e.y}},eid)}
await B.waitForTimeout(500);await A.screenshot({path:'tests/shots/s-a.png'});await B.screenshot({path:'tests/shots/s-b.png'});
ok('boar dead for both',!(await A.evaluate(i=>T.ents.has(i),eid))&&!(await B.evaluate(i=>T.ents.has(i),eid)));
await B.evaluate(()=>{const d=[...T.drops.values()][0];if(d){T.me.x=d.x;T.me.y=d.y}});await B.waitForTimeout(1200);
ok('B got meat',await B.evaluate(()=>T.me.raw+T.me.cook)>1,JSON.stringify(await B.evaluate(()=>({r:T.me.raw,c:T.me.cook,hp:T.me.hp}))));
// chop a tree as B
await A.evaluate(()=>{for(const e of T.ents.values())if(!e.g)T.ents.delete(e.id)});
const ti=await B.evaluate(()=>{const t=T.trees.find(t=>!t.edge&&!t.gone&&!t.down&&t.x<-500&&t.y<300);T.me.x=t.x-45;T.me.y=t.y;T.me.a=0;return t.i});
await B.waitForTimeout(700);for(let i=0;i<2;i++){await A.evaluate(()=>{for(const e of T.ents.values())if(!e.g)T.ents.delete(e.id)});await B.waitForTimeout(200);await B.evaluate(i=>{const t=T.trees[i];T.me.x=t.x-62;T.me.y=t.y;T.me.a=0;T.swingIt()},ti);await B.waitForTimeout(700)}
ok('tree felled for both in two swings',await A.evaluate(i=>T.trees[i].down,ti)&&await B.evaluate(i=>T.trees[i].down,ti));
// shop
await B.evaluate(()=>{T.me.x=-207;T.me.y=135;T.me.gold=30;T.me.raw=2;T.me.hp=100});await B.waitForTimeout(400);ok('shop offered',/Open the shop/.test(await B.textContent('#acts')));await B.screenshot({path:'tests/shots/s-stall.png'});await B.keyboard.press('KeyE');await B.waitForTimeout(300);await B.screenshot({path:'tests/shots/s-shop.png'});await B.click('#buy1');await B.click('#buy4');await B.click('#buy6');await B.click('#sell0');await B.waitForTimeout(150);const sh=await B.evaluate(()=>[T.me.gold,T.me.pot,T.me.boots,T.me.armor,T.me.raw]);ok('buying and selling',sh.join()==='9,1,1,1,1',sh.join());ok('cannot overspend',await B.isDisabled('#buy7')&&await B.isDisabled('#buy4'));await B.keyboard.press('KeyE');await B.evaluate(()=>{T.me.hp=40});await B.keyboard.press('KeyX');await B.waitForTimeout(100);ok('healing drink',await B.evaluate(()=>T.me.hp>99&&T.me.pot===0));await B.evaluate(()=>{T.me.gold=0;T.me.boots=0;T.me.armor=0});
// magic sword
await B.evaluate(()=>{T.me.wood=4;T.me.shard=3});await B.waitForTimeout(300);ok('magic sword',await B.evaluate(()=>T.me.lvl===2&&T.me.wood===0),await B.textContent('#craft'));await B.waitForTimeout(100);await B.screenshot({path:'tests/shots/s-magic.png'});
// bridge troll blocks a guest, then is beaten
await B.evaluate(()=>{const b=T.BRIDGES[1];T.me.x=b.x-190;T.me.y=b.y;T.me.cook=3;T.me.hp=100});await B.keyboard.down('KeyD');await B.waitForTimeout(2500);
const tr=await B.evaluate(()=>({x:T.me.x,b:T.BRIDGES[1].x,meat:T.me.cook+T.me.raw,hp:T.me.hp}));await B.screenshot({path:'tests/shots/s-troll.png'});ok('troll blocks the bridge',tr.x<tr.b,JSON.stringify(tr));ok('troll ate meat',tr.meat<4);
let hits=0;await B.evaluate(()=>{T.me.lvl=5});for(let i=0;i<26;i++){hits++;await B.evaluate(()=>{T.me.hp=100;T.me.dead=0;T.me.a=0;T.swingIt()});await B.waitForTimeout(420)}
await B.waitForTimeout(1500);await B.keyboard.up('KeyD');ok('crossed after beating troll',await B.evaluate(()=>T.me.x>T.BRIDGES[1].x+60),''+await B.evaluate(()=>T.me.x));
await B.evaluate(()=>{T.me.x=900;T.me.y=200});await B.waitForTimeout(200);ok('swims in the river',await B.evaluate(()=>T.me.swim===true));await B.screenshot({path:'tests/shots/s-swim.png'});await B.keyboard.down('KeyD');await B.waitForTimeout(1500);await B.keyboard.up('KeyD');ok('swims to the other bank',await B.evaluate(()=>!T.me.swim&&T.me.x>940),''+await B.evaluate(()=>T.me.x));
// trolls leave the bridge
await A.evaluate(()=>{for(const e of T.ents.values())if(e.k==='t'&&T.POSTS[e.g-1].b===0){e.x=T.POSTS[e.g-1].x;e.y=T.POSTS[e.g-1].y}T.me.x=T.BRIDGES[0].x-330;T.me.y=T.BRIDGES[0].y+130;T.me.hp=100});let out=0,cross=0;for(let i=0;i<24;i++){await A.waitForTimeout(200);const o=await A.evaluate(()=>{T.me.hp=100;T.me.dead=0;const L=[...T.ents.values()].filter(e=>e.k==='t'&&T.POSTS[e.g-1].b===0);return[Math.max(...L.map(e=>T.BRIDGES[0].x-e.x)),L.filter(e=>Math.abs(e.x-(820+110*Math.sin(e.y/330)))<50&&Math.abs(e.y-T.BRIDGES[0].y)>60).length]});out=Math.max(out,o[0]);cross+=o[1]}
ok('trolls chase off the bridge',out>200,'went '+(out|0)+' away');ok('trolls keep out of the water',cross===0);await A.screenshot({path:'tests/shots/s-roam.png'});
await A.evaluate(()=>{T.me.x=20;T.me.y=250;T.me.hp=100;T.me.dead=0});await A.waitForTimeout(300);const w0=await A.evaluate(()=>[...T.ents.values()].filter(e=>e.k==='t').map(e=>[e.id,e.x,e.y]));await A.evaluate(()=>T.step(12));ok('trolls roam when nobody is near',await A.evaluate(w=>w.some(([i,x,y])=>{const e=T.ents.get(i);return e&&Math.hypot(e.x-x,e.y-y)>60}),w0));
// backup
await A.evaluate(()=>{T.me.x=T.BRIDGES[2].x-170;T.me.y=T.BRIDGES[2].y;T.me.hp=100});await A.waitForTimeout(1800);ok('three armed trolls with two players',await A.evaluate(()=>[...T.ents.values()].filter(e=>e.k==='t'&&T.POSTS[e.g-1]?.b===2).length)===3);
await A.evaluate(()=>{T.me.dead=0;T.me.hp=100;T.me.x=T.BRIDGES[2].x-190;window.kk=setInterval(()=>{T.me.hp=100;T.me.dead=0},30)});await A.waitForTimeout(150);await A.keyboard.press('KeyH');await B.waitForTimeout(400);await A.screenshot({path:'tests/shots/s-gang.png'});await B.screenshot({path:'tests/shots/s-sos.png'});await B.keyboard.press('KeyG');await B.waitForTimeout(300);
ok('backup arrives',await B.evaluate(()=>{const m=[...T.mates.values()][0];return Math.hypot(T.me.x-m.tx,T.me.y-m.ty)<260}));await A.evaluate(()=>clearInterval(kk));await A.evaluate(()=>{T.me.x=20;T.me.y=250;T.me.hp=100;T.me.dead=0});
console.log('errors',errs);await b.close()})();
