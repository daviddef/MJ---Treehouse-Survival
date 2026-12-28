// Release 5: the swords with powers of their own, alone, on a phone and with a friend
const {chromium}=require('playwright');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('/*TEST*/',`window.T={swingIt,bl,lookNow,inHand,hasBlade,gainBlade,BLADES,SWORDS,panGo,magic,arcs,get mates(){return mates},setOwner(v){owner=v},ready(k){cool=0;swungAt=k?time:-9;combo=k?1:0},get me(){return me},get W(){return W},ents,spawn,GIANTS,ZOO,stage,zones,harm,act,sim,trees,DAY,CYCLE,HOUSE,FIRE,LAVA,segAt,star,ship,trader,skyOf,gale,slog,boltsBy,BOLT,CELL,rainy,doused,fires,setBuilt,enc,get pieces(){return pieces},own,takeOff,ride,flying,maxHp,beaten,hear,keep,get up(){return upOn},get host(){return host},get myId(){return myId},POSTS,at:k=>[...ents.values()].find(e=>e.k===k),step(s){for(let i=0;i<s*20;i++)sim(.05)}};`);
fs.mkdirSync(__dirname+'/shots',{recursive:true});
const mock=()=>{const id=Math.random().toString(36).slice(2),bc=new BroadcastChannel('r'),P=new Map();let mine={};
 const mk=(peer,presence,same)=>Object.freeze({peer,by:null,isMe:same,sameTab:same,kind:'viewer',guest:false,presence,updatedAt:Date.now()});P.set(id,mk(id,{},true));
 bc.onmessage=e=>{const m=e.data;if(m.bye)return P.delete(m.id);if(m.hi)bc.postMessage({id,d:mine});if(m.d)P.set(m.id,mk(m.id,m.d,false))};bc.postMessage({id,hi:1});addEventListener('pagehide',()=>bc.postMessage({id,bye:1}));
 window.claude={use:async n=>n!=='room'?null:{peers:()=>[...P.values()],connected:()=>true,onConnection:f=>{setTimeout(()=>f(true),0);return()=>{}},presence:async p=>{const n={...mine,...p};for(const k in n)if(n[k]===null)delete n[k];const s=JSON.stringify(n);window.maxP=Math.max(window.maxP||0,s.length);if(s.length>4096)throw Error('too big');mine=JSON.parse(s);P.set(id,mk(id,mine,true));bc.postMessage({id,d:mine})}}}};
(async()=>{const ok=(n,v,x='')=>console.log(v?'PASS':'FAIL',n,x),errs=[],b=await chromium.launch({args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
const open=async(o={},save)=>{const c=await b.newContext({viewport:{width:1280,height:760},...o});if(save)await c.addInitScript(s=>{if(!localStorage.getItem('forest-save'))localStorage.setItem('forest-save',s)},JSON.stringify(save));await c.route('**/*',r=>r.request().url()==='http://g.test/'?r.fulfill({body:html,contentType:'text/html'}):r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.stack));await p.goto('http://g.test/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(600);await p.click('#go');await p.waitForTimeout(500);await p.evaluate(()=>{T.me.tut=63;setInterval(()=>{if(!window.mortal){T.me.hp=100;T.me.dead=0;T.me.food=90}},50)});return p};
const p=await open(),E=(f,a)=>p.evaluate(f,a),w=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'tests/shots/w-'+n+'.png'});
await E(()=>{const real=T.sim;window.clean=()=>{for(const e of[...T.ents.values()])T.ents.delete(e.id)};
 // put one creature in front of you, still and with plenty of health, and swing
 window.foe=(k,dx=60,dy=0,hp=5000)=>{const e=T.spawn(k,T.me.x+dx,T.me.y+dy);e.x=e.tx=T.me.x+dx;e.y=e.ty=T.me.y+dy;e.hp=e.mx=hp;return e};
 window.hit=(spin=false)=>{T.ready(spin);T.me.a=0;T.swingIt()}});
await E(()=>{T.W.t=8;T.me.x=0;T.me.y=430;T.me.jump=1});await w(300);
const btn=()=>E(()=>[...document.querySelectorAll('#ctx button')].find(b=>!b.hidden&&/(flame|lightning) sword/.test(b.textContent))?.textContent||'');
ok('no button without wood',await btn()==='');await E(()=>{T.me.wood=3;T.me.shard=23});await w(200);ok('23 diamonds are not enough',await btn()==='');await E(()=>{T.me.wood=2;T.me.shard=24});await w(200);ok('two pieces of wood are not enough',await btn()==='');
await E(()=>T.me.wood=3);await w(200);ok('24 diamonds and 3 wood bring up the button',/24 diamonds and 3 wood/.test(await btn()),await btn());await shot('button');
await p.click('#ctx button:has-text("flame sword")',{timeout:3000});await w(200);ok('pressing it makes the flame sword',await E(()=>T.bl()===1&&T.me.wood===0&&T.me.shard===0&&T.inHand().n==='Flame sword'));ok('the button goes away',await btn()==='');
await E(()=>{T.me.sws=0;T.me.sw=0;T.me.wood=3;T.me.shard=24});await w(150);await p.keyboard.press('t');await w(150);ok('the T key makes it too',await E(()=>T.bl()===1&&T.me.wood===0));await shot('flame');
ok('the goal card names it',/^Flame sword\. Next, Forest sword/.test(await p.textContent('#craft')),await p.textContent('#craft'));
ok('it is not a one-hit sword',await E(()=>{clean();const e=foe('d',60,0,500);hit();return T.ents.has(e.id)&&e.hp<500&&e.hp>450}));
const burn=await E(()=>{clean();T.W.t=T.DAY+20;const e=foe('t');T.act('me2',[1e6,'h',e.id,20,0,0,1]);const a=e.hp;T.step(4);T.W.t=8;return[a,e.hp]});ok('the target burns for a while, then stops',burn[1]<burn[0]&&burn[0]-burn[1]<=13,burn.join());
ok('burning can finish a monster',await E(()=>{clean();const e=foe('s',60,0,22);T.act(T.myId,[1e6+1,'h',e.id,20,0,0,1]);const was=T.ents.has(e.id);T.step(2);return was&&!T.ents.has(e.id)}));
// ice
ok('ice freezes a troll, but not for ever',await E(()=>{clean();T.me.sws=63;T.me.sw=2;const e=foe('t');T.act('q',[1,'h',e.id,5,0,0,2]);const a=e.ice>1;T.step(1.4);const b=!(e.ice>0);T.act('q',[2,'h',e.id,5,0,0,2]);const c=!(e.ice>0);T.step(3);T.act('q',[3,'h',e.id,5,0,1,2]);return a&&b&&c&&e.ice>2}));
ok('ice cannot freeze a giant or the wizard',await E(()=>{clean();const L=['l','w'].map(k=>{const e=foe(k);e.st=1;T.act('q',[1,'h',e.id,5,0,1,2]);return!(e.ice>0)});clean();return L.every(Boolean)}));
// stone
const far=n=>E(n=>{clean();T.me.sw=n;const e=foe('t',150+30);const h=e.hp;hit(true);return h-e.hp},n);ok('the stone spin reaches further',await far(3)>0&&await far(2)===0);
// hydra
ok('hydra hits give back health',await E(()=>{clean();window.mortal=true;T.me.hp=50;T.me.sw=4;foe('t');hit();const v=T.me.hp;window.mortal=false;return v===52}));
// lava
ok('the lava spin explodes, a plain swing does not',await E(()=>{clean();T.me.sw=5;foe('t',60);const f=foe('t',215);hit();const a=f.hp===5000;hit(true);return a&&f.hp<5000}));
// star
ok('star lightning jumps to two more, and never wakes a sleeping dragon',await E(()=>{clean();T.me.sw=6;foe('t',60);const L=[foe('t',250),foe('t',400),foe('t',330,120)],d=foe('g',250,-150);d.st=0;hit();T.ents.delete(d.id);return L.filter(e=>e.hp<5000).length===2&&d.hp===5000&&!d.st}));await shot('star');
// found by themselves
ok('beating a giant leaves its sword',await E(()=>{clean();T.me.sws=0;T.me.sw=0;T.me.zoo|=1<<T.ZOO.indexOf('i');T.magic();return T.hasBlade(2)&&T.me.sw===2&&!T.hasBlade(3)}));
await E(()=>{T.W.t=2*T.CYCLE+116});await w(900);const st=await E(()=>{const s=T.star();if(s){T.me.x=s.x;T.me.y=s.y;T.me.jump=1}return!!s});await w(500);ok('a fallen star is treasure, not a sword',st&&await E(()=>!T.star()&&!T.hasBlade(6)));
// the lightning sword is made from 29 diamonds, and nothing else gives it
await E(()=>{clean();T.W.t=8;T.me.x=0;T.me.y=430;T.me.jump=1;T.me.sws=0;T.me.sw=0;T.me.lvl=5;T.me.wood=0;T.me.shard=28;for(const k of'iuhl')T.me.zoo|=1<<T.ZOO.indexOf(k);T.magic()});await w(300);ok('28 diamonds are not enough, and no giant gives it',await btn()===''&&await E(()=>!T.hasBlade(6)&&[2,3,4,5].every(T.hasBlade)));
await E(()=>{T.me.shard=29});await w(200);ok('29 diamonds bring up the button',/lightning sword with 29 diamonds$/.test(await btn()),await btn());await shot('lightning-button');
await E(()=>{T.me.wood=3});await w(150);ok('with enough for either, the button offers lightning',/lightning/.test(await btn()));await E(()=>T.panGo('swords'));await w(200);ok('and the page offers both',await p.$$eval('#panlist button',L=>L.filter(b=>/^Make a (flame|lightning) sword/.test(b.textContent)&&!b.disabled).length)===2);await shot('lightning-page');await E(()=>T.panGo(''));
await E(()=>{T.me.wood=0});await w(150);await p.click('#ctx button:has-text("lightning sword")',{timeout:3000});await w(200);ok('pressing it makes the lightning sword',await E(()=>T.bl()===6&&T.me.shard===0&&T.inHand().n==='Lightning sword'));ok('then the button goes away',await btn()==='');
await E(()=>{T.me.sws=0;T.me.sw=0;T.me.shard=30});await w(150);await p.keyboard.press('t');await w(150);ok('the T key makes it too, and takes 29',await E(()=>T.bl()===6&&T.me.shard===1));await E(()=>{T.me.lvl=1;T.me.zoo=0});
// the page
await E(()=>{T.W.t=8;T.me.x=0;T.me.y=430;T.me.jump=1;clean();T.me.wood=0;T.me.sws=1|2|32;T.me.sw=1});await w(3800);await p.keyboard.press('t');await w(200);const rows=await p.$$eval('#panlist button',L=>L.map(b=>[b.textContent,b.disabled]));ok('the swords page lists yours and how to get the rest',rows.length===7&&rows.filter(r=>/Not found/.test(r[0])).length===3&&/In your hand/.test(rows[1][0]),JSON.stringify(rows.map(r=>r[0].slice(0,26))));await shot('page');
await p.click('#panlist button:has-text("Ice sword")');await w(150);ok('tapping one puts it in your hand',await E(()=>T.bl()===2));await p.click('#panlist button:has-text("Old sword")');await w(100);ok('and back to your everyday sword',await E(()=>T.bl()===0&&T.lookNow()===1));await p.keyboard.press('t');
ok('a better everyday sword still appears by itself, and makes the others stronger',await E(()=>{const h=()=>{clean();T.me.sw=1;const e=foe('d',60);hit();return 5000-e.hp};const a=h();T.me.wood=4;T.me.shard=3;T.magic();const b=h();return T.me.lvl===2&&b>a}));
// the owner
ok('the owner keeps the one-hit fire sword until they choose another',await E(()=>{T.setOwner(true);T.me.sws=0;T.me.sw=0;T.gainBlade(1);const a=T.bl()===0&&T.lookNow()===6;clean();const e=foe('t',60);hit();return a&&!T.ents.has(e.id)}));
ok('and can swap to try the others',await E(()=>{T.me.sw=1;clean();const e=foe('t',60);hit();const a=T.ents.has(e.id);T.me.sw=0;T.setOwner(false);return a}));
// all six, to look at
await E(()=>{clean();T.W.t=8;T.me.sws=63});for(let i=1;i<=6;i++){await E(i=>{T.me.sw=i;T.me.a=0},i);await w(160);await p.screenshot({path:'tests/shots/w-b'+i+'.png',clip:{x:560,y:300,width:200,height:160}});await E(()=>{foe('t',62,0,900);hit()});await w(110);await p.screenshot({path:'tests/shots/w-s'+i+'.png',clip:{x:520,y:260,width:300,height:240}});await E(()=>clean())}
await E(()=>{T.W.t=T.DAY+60;T.me.sw=0});await w(500);await shot('dark');await E(()=>T.me.sw=1);await w(400);await shot('lit');
// saved
await E(()=>{T.me.zoo=0;T.me.sws=5;T.me.sw=3;T.keep()});await p.reload();await w(700);await p.click('#go');await w(500);ok('your swords are still there next time',await E(()=>T.me.sws===5&&T.bl()===3));await p.context().close();
// a phone
for(const[n,v]of[['tall',{width:390,height:844}],['wide',{width:844,height:390}]]){const q=await open({viewport:v,hasTouch:true,isMobile:true});await q.touchscreen.tap(20,300);await q.evaluate(()=>{T.me.wood=3;T.me.shard=29;T.me.egg=1;T.me.pot=1;T.me.cook=2;T.me.x=60;T.me.y=230;T.me.jump=1});await q.waitForTimeout(500);await q.screenshot({path:'tests/shots/w-phone-'+n+'.png'});
 const bad=await q.evaluate(()=>{const L=[...document.querySelectorAll('#ctx button,#bar button,#touch button,#side button,.tb')].filter(b=>b.offsetParent&&!b.hidden).map(b=>[b.textContent.trim().slice(0,14)||b.id,b.getBoundingClientRect()]).filter(q=>q[1].width);const o=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i][1],b=L[j][1];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)o.push(L[i][0]+'/'+L[j][0])}for(const[t,r]of L)if(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight)o.push(t+' off');return o});ok('no buttons overlap on a '+n+' phone',!bad.length,bad.join());
 await q.tap('#ctx button:has-text("lightning sword")');await q.waitForTimeout(200);ok('a tap makes the sword ('+n+')',await q.evaluate(()=>T.bl()===6));await q.evaluate(()=>T.panGo('swords'));await q.waitForTimeout(200);await q.screenshot({path:'tests/shots/w-phone-page-'+n+'.png'});await q.context().close()}
// with a friend
const c2=await b.newContext({viewport:{width:900,height:600}});await c2.addInitScript(mock);await c2.route('**/*',r=>r.request().url()==='http://g.test/'?r.fulfill({body:html,contentType:'text/html'}):r.abort());const join=async()=>{const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.stack));await q.goto('http://g.test/');await q.waitForTimeout(500);await q.click('#go');await q.waitForTimeout(1200);await q.evaluate(()=>{T.me.tut=63;setInterval(()=>{T.me.hp=100;T.me.dead=0},50)});return q};
const A=await join(),B=await join();await B.waitForTimeout(1500);const[H,G]=await A.evaluate(()=>T.host)?[A,B]:[B,A];
await H.evaluate(()=>{T.W.t=8;T.me.x=0;T.me.y=430;T.me.jump=1});await G.evaluate(()=>{T.me.x=90;T.me.y=430;T.me.jump=1;T.me.sws=63;T.me.sw=6});await H.waitForTimeout(1200);
ok('a friend sees the sword in your hand',await H.evaluate(()=>[...T.mates.values()][0]?.lvl===61),await H.evaluate(()=>[...T.mates.values()][0]?.lvl));await H.bringToFront();await H.waitForTimeout(300);await H.screenshot({path:'tests/shots/w-friend.png'});
const id=await H.evaluate(()=>{for(const e of[...T.ents.values()])T.ents.delete(e.id);const e=T.spawn('t',150,430);e.x=e.tx=150;e.y=e.ty=430;e.hp=e.mx=900;return e.id});await G.waitForTimeout(500);await G.evaluate(i=>{const e=T.ents.get(i);T.me.sw=1;T.me.a=Math.atan2(e.y-T.me.y,e.x-T.me.x);T.me.x=e.x-50;T.me.y=e.y;T.me.a=0;T.ready(false);T.swingIt()},id);
ok('a friend\'s flame sword burns on your forest',await H.waitForFunction(i=>T.ents.get(i)?.bn>0,id,{timeout:4000,polling:30}).then(()=>true,()=>false));ok('messages stay small',await H.evaluate(()=>maxP)<4000);
ok('no errors',!errs.length,errs.join('; '));await b.close();process.exit()})();
