// The version outside Claude: real WebRTC between pages, with a local PeerJS broker
const {chromium}=require('playwright');const fs=require('fs'),http=require('http');const {PeerServer}=require('peer');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('/*TEST*/',`window.T={get me(){return me},get W(){return W},get host(){return host},ents,get mates(){return mates},trees,get room(){return room}};`);
(async()=>{PeerServer({port:9107,host:'127.0.0.1',path:'/'});http.createServer((q,r)=>{const j=q.url.includes('peerjs');r.setHeader('content-type',j?'text/javascript':'text/html');r.end(j?fs.readFileSync(__dirname+'/../peerjs.min.js'):html)}).listen(9108,'127.0.0.1');
const ok=(n,v,x='')=>console.log(v?'PASS':'FAIL',n,x),errs=[];
const b=await chromium.launch({args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-features=WebRtcHideLocalIpsWithMdns']});
const open=async(n,u)=>{const c=await b.newContext({viewport:{width:900,height:600},permissions:['clipboard-read','clipboard-write']});await c.addInitScript(()=>{window.treehouseBroker={host:'127.0.0.1',port:9107,path:'/',config:{iceServers:[]}}});await c.route('**/*',r=>r.request().url().includes('127.0.0.1')?r.continue():r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));await p.goto(u,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);return p};
const go=async(p,n)=>{await p.fill('#name',n);await p.click('#go')};
const A=await open('A','http://127.0.0.1:9108/');await A.screenshot({path:'tests/shots/s-webstart.png'});await go(A,'Ash');await A.waitForTimeout(3000);await A.click('#invite');const link=await A.evaluate(()=>navigator.clipboard.readText());ok('invite link copied',/#forest=[a-z0-9]{10}$/.test(link),link);
const B=await open('B',link);ok('B sees a player',/1 player/.test(await B.textContent('#net')),await B.textContent('#net'));await go(B,'Bo');const C=await open('C',link);await go(C,'Cy');await C.waitForTimeout(2500);
const m=p=>p.evaluate(()=>[...T.mates.values()].map(m=>m.name).sort().join());ok('all three see each other',await m(A)==='Bo,Cy'&&await m(B)==='Ash,Cy'&&await m(C)==='Ash,Bo',[await m(A),await m(B),await m(C)].join(' | '));
const hosts=async L=>(await Promise.all(L.map(p=>p.evaluate(()=>T.host)))).filter(Boolean).length;ok('one shared world',await hosts([A,B,C])===1);
await B.evaluate(()=>{T.me.x=300;T.me.y=60});await C.waitForTimeout(700);ok('C sees B move through the hub',await C.evaluate(()=>[...T.mates.values()].some(m=>m.name==='Bo'&&Math.abs(m.x-300)<15)));await C.evaluate(()=>{T.me.x=260;T.me.y=90});await C.waitForTimeout(500);await C.screenshot({path:'tests/shots/s-web.png'});
const D=await open('D','http://127.0.0.1:9108/');ok('a different link is a different forest',/first one/.test(await D.textContent('#net')),await D.textContent('#net'));await D.close();
await A.close({runBeforeUnload:true});await B.waitForTimeout(11000);ok('the others carry on when the first player leaves',await m(B)==='Cy'&&await m(C)==='Bo'&&await hosts([B,C])===1,[await m(B),await m(C),await hosts([B,C])].join(' | '));
const E=await open('E',link);await go(E,'Eve');await E.waitForTimeout(2500);ok('new friends can still join',await m(E)==='Bo,Cy',await m(E));
console.log('errors',errs);await b.close();process.exit()})();
