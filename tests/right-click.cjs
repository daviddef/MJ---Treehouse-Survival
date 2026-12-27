// Right click to walk: a click walks there, holding follows the mouse, keys take over, and trees do not trap you
const {chromium}=require('playwright');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('/*TEST*/','window.T={get me(){return me},get goal(){return goal},ents,trees,get cam(){return cam},get swingN(){return swingN},get Z(){return Z}};');
(async()=>{const ok=(n,v,x='')=>console.log(v?'PASS':'FAIL',n,x),errs=[];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:700}});p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url()==='http://game.test/'?r.fulfill({contentType:'text/html',body:html}):r.abort());await p.goto('http://game.test/');await p.fill('#name','Ash');await p.click('#go');
const w=t=>p.waitForTimeout(t),E=(f,a)=>p.evaluate(f,a),at=()=>E(()=>[T.me.x,T.me.y]),put=(x,y)=>E(([x,y])=>{T.me.house=0;T.me.x=x;T.me.y=y},[x,y]).then(()=>w(1500));
await E(()=>setInterval(()=>{T.me.hp=100;T.me.dead=0;for(const e of T.ents.values())if(!e.g)T.ents.delete(e.id)},30));
await put(20,330);const n0=await E(()=>T.swingN);let a=await at();await p.mouse.click(650,350,{button:'right'});const z=await E(()=>T.Z);await w(2200);let c=await at();
ok('one right click walks to that spot and stops',Math.abs(c[0]-a[0]-150/z)<25&&Math.abs(c[1]-a[1])<25&&!await E(()=>T.goal),[c[0]-a[0]|0,150/z|0].join());ok('and does not swing the sword',await E(()=>T.swingN)===n0);
await p.mouse.move(300,350);await p.mouse.down({button:'right'});await w(900);const d=await at();await w(500);const e=await at();ok('holding keeps you walking that way',e[0]<d[0]-40&&d[0]<c[0]-80,[c[0]|0,d[0]|0,e[0]|0].join());
await p.mouse.down({button:'left'});await w(300);ok('left click still swings while you walk',await E(()=>T.swingN)>n0);await p.mouse.up({button:'left'});await p.mouse.move(500,600);await w(700);ok('it follows the mouse as it moves',(await at())[1]>e[1]+40);await p.mouse.up({button:'right'});await w(100);
await put(20,330);await p.mouse.click(800,350,{button:'right'});await w(200);await p.keyboard.down('KeyA');await w(400);await p.keyboard.up('KeyA');a=await at();await w(500);c=await at();ok('keys take over',Math.hypot(a[0]-c[0],a[1]-c[1])<4);
await E(()=>{const t=T.trees.find(t=>!t.edge&&!t.gone&&!t.down&&t.x<-500);T.me.x=t.x-60;T.me.y=t.y});await w(1500);await p.mouse.click(700,350,{button:'right'});await w(3500);ok('gives up or gets there when a tree is in the way',!await E(()=>T.goal));
await p.keyboard.press('b');await w(200);ok('opening a menu stops you',!await E(()=>T.goal));ok('no page errors',!errs.length,errs.join());await b.close()})();
