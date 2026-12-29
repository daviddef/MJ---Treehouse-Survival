// Swimming and sailing under the bridges while others walk on top: real WebRTC between pages, with a local PeerJS broker
const {chromium}=require('playwright');const fs=require('fs'),http=require('http');const {PeerServer}=require('peer');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('/*TEST*/','window.T={get me(){return me},get W(){return W},get host(){return host},ents,BRIDGES,riverX,RW,people,swingIt,cast,hear,spawn,get mates(){return mates},get cam(){return cam}};');
(async()=>{fs.mkdirSync('tests/shots',{recursive:true});PeerServer({port:9187,host:'127.0.0.1',path:'/'});http.createServer((q,r)=>{const j=q.url.includes('peerjs');r.setHeader('content-type',j?'text/javascript':'text/html');r.end(j?fs.readFileSync(__dirname+'/../peerjs.min.js'):html)}).listen(9188,'127.0.0.1');
const ok=(n,v,x='')=>console.log(v?'PASS':'FAIL',n,x),errs=[];
const b=await chromium.launch({args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-features=WebRtcHideLocalIpsWithMdns']});
const open=async(n,u)=>{const c=await b.newContext({viewport:{width:900,height:600},permissions:['clipboard-read','clipboard-write']});await c.addInitScript(()=>{window.treehouseBroker={host:'127.0.0.1',port:9187,path:'/',config:{iceServers:[]}}});await c.route('**/*',r=>r.request().url().includes('127.0.0.1')?r.continue():r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));await p.goto(u,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);return p};
const go=async(p,n)=>{await p.fill('#name',n);await p.click('#go')},w=(p,t)=>p.waitForTimeout(t),E=(p,f,a)=>p.evaluate(f,a);
// put someone in the river (or on the deck) by bridge 0, dy away from its middle
const at=(p,dy,dx=0)=>E(p,([dy,dx])=>{const b=T.BRIDGES[0];T.me.swim=T.me.sail=T.me.under=false;T.me.y=b.y+dy;T.me.x=T.riverX(T.me.y)+dx;T.me.hp=100;T.me.food=90},[dy,dx]);
const off=p=>E(p,()=>[T.me.y-T.BRIDGES[0].y,T.me.x-T.riverX(T.me.y)]);
const hold=async(p,k,cond,t=6000)=>{await p.keyboard.down(k);const r=await p.waitForFunction(cond,null,{timeout:t}).then(()=>true,()=>false);await p.keyboard.up(k);return r};
const A=await open('A','http://127.0.0.1:9188/');await go(A,'Ash');await w(A,3000);await A.click('#invite');const link=await E(A,()=>navigator.clipboard.readText());
const B=await open('B',link);await go(B,'Bo');await w(B,2500);
const H=await E(A,()=>T.host)?A:B,G=H===A?B:A;for(const p of[A,B])await E(p,()=>{setInterval(()=>{T.W.t=20;for(const e of T.ents.values())if(!window.keepTrolls||!e.g)T.ents.delete(e.id)},30)});
await at(A,-110);await w(A,300);ok('swimming above the bridge',await E(A,()=>T.me.swim&&!T.me.under));
ok('swims in under it',await hold(A,'s',()=>T.me.under&&Math.abs(T.me.y-T.BRIDGES[0].y)<14));ok('still swimming there',await E(A,()=>T.me.swim));
// a friend walks across over the top
await at(B,0,-150);await w(B,200);const over=hold(B,'d',()=>T.me.x>T.riverX(T.me.y)-20);const cross=await over;ok('a friend walks across on top',cross&&await E(B,()=>!T.me.under&&!T.me.swim));
// the current carries a swimmer slowly down, so come back to the middle for the picture
await E(A,()=>{T.me.y=T.BRIDGES[0].y-6;T.me.x=T.riverX(T.me.y)+30});await w(B,700);ok('the friend sees who is under',await E(B,()=>[...T.mates.values()][0].under===true));ok('and is seen on top',await E(A,()=>![...T.mates.values()][0].under));
await A.screenshot({path:'tests/shots/ub-under.png'});await B.screenshot({path:'tests/shots/ub-top.png'});
ok('cannot climb through the bank',await(async()=>{await E(A,()=>{T.me.y=T.BRIDGES[0].y-40});await A.keyboard.down('d');await w(A,700);await A.keyboard.up('d');const[y,x]=await off(A);return x<=55&&await E(A,()=>T.me.under)})());
ok('no swinging, no harm',await E(A,()=>{const h=T.me.hp;T.swingIt();return!T.hear('d',30)&&T.me.hp===h}));ok('monsters look elsewhere',await E(H,()=>T.people().some(p=>p.house))&&await E(H,()=>T.people().filter(p=>p.house).length===1));
ok('swims out the other side',await hold(A,'s',()=>T.me.y-T.BRIDGES[0].y>60&&T.me.swim&&!T.me.under));await w(B,500);ok('the friend sees that too',await E(B,()=>![...T.mates.values()][0].under));
ok('can be hurt again',await E(A,()=>T.hear('d',5)));
ok('and back up again',await hold(A,'w',()=>T.me.y-T.BRIDGES[0].y<-60&&T.me.swim,9000));
// a boat
await E(A,()=>{T.me.boat=1});await at(A,-120,10);await w(A,300);ok('a boat glides under',await hold(A,'s',()=>T.me.sail&&T.me.under&&T.me.y>T.BRIDGES[0].y-20));await w(A,150);await A.screenshot({path:'tests/shots/ub-boat.png'});ok('and out',await hold(A,'s',()=>T.me.y-T.BRIDGES[0].y>60&&T.me.sail&&!T.me.under));
// the old ways still work: walkers stay on the planks
await at(B,0,0);await w(B,150);await B.keyboard.down('s');await w(B,700);await B.keyboard.up('s');ok('nobody falls off the bridge',await E(B,()=>!T.me.under&&!T.me.swim&&Math.abs(T.me.y-T.BRIDGES[0].y)<=34.5));
// trolls on top do not notice a swimmer underneath
await E(H,()=>{window.keepTrolls=1;const b=T.BRIDGES[0];window.tr=T.spawn('t',b.x-46,b.y);tr.g=0});await E(G,()=>{T.me.x=20;T.me.y=190});await E(H,()=>{T.me.boat=0;T.me.swim=true;T.me.sail=false;T.me.under=true;T.me.x=T.riverX(T.BRIDGES[0].y);T.me.y=T.BRIDGES[0].y-20;T.me.hp=100});await H.keyboard.down('w');await w(H,250);await H.keyboard.up('w');await w(H,900);ok('safe from what walks on top',await E(H,()=>T.me.hp>=100&&T.me.under),await E(H,()=>T.me.hp+' '+T.me.under));
// every bridge
ok('it works at all five bridges',await E(A,async()=>{const no=[];T.me.boat=0;for(const b of T.BRIDGES){T.me.swim=true;T.me.sail=T.me.under=false;T.me.y=b.y-60;T.me.x=T.riverX(T.me.y);T.me.hp=100;T.me.food=90;let in_=0;for(let i=0;i<160&&T.me.y<b.y+60;i++){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyS',key:'s'}));await new Promise(r=>setTimeout(r,30));in_||=T.me.under}dispatchEvent(new KeyboardEvent('keyup',{code:'KeyS',key:'s'}));if(!in_||T.me.y<b.y+55||!T.me.swim)no.push(b.y+': '+T.me.y)}return no.join()||true})===true);
ok('no errors on the page',!errs.length,errs.join(' | '));await b.close();process.exit()})();
