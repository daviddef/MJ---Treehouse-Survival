// Phones: one Menu button holds the side buttons, the little map opens the big one, and the goal card folds away
const {chromium}=require('playwright');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('/*TEST*/','window.T={get me(){return me},ents,W,CYCLE,DAY,HOUSE,get to(){return lensTo},get mapOn(){return mapOn}};');
const FULL={tut:63,lvl:4,spell:1,runes:7,pot:2,egg:1,key:12,cook:2,raw:3,berry:6,wood:16,rock:11,shard:20,gold:116,scale:4,pet:1,petg:100,x:20,y:120,house:0};
(async()=>{const ok=(n,v,x='')=>console.log(v?'PASS':'FAIL',n,x),errs=[];fs.mkdirSync('tests/shots',{recursive:true});const b=await chromium.launch();
const open=async o=>{const c=await b.newContext(o),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>r.request().url()==='http://game.test/'?r.fulfill({contentType:'text/html',body:html}):r.abort());await p.goto('http://game.test/');await(o.hasTouch?p.tap('#go'):p.click('#go'));await p.waitForTimeout(500);
 await p.evaluate(F=>{window.food=60;Object.assign(T.me,F);setInterval(()=>{T.me.hp=80;T.me.dead=0;T.me.food=food;for(const e of T.ents.values())if(!e.g)T.ents.delete(e.id)},30)},FULL);await p.waitForTimeout(600);return p};
// buttons that cover each other or leave the screen
const clash=(p,q)=>p.evaluate(q=>{const L=[...document.querySelectorAll(q)].filter(b=>getComputedStyle(b).visibility!=='hidden').map(b=>[b.id||b.textContent,b.getBoundingClientRect()]).filter(([,r])=>r.width),o=[];L.forEach(([n,a],i)=>{if(a.left<0||a.top<0||a.right>innerWidth||a.bottom>innerHeight)o.push(n+' off');L.slice(i+1).forEach(([m,c])=>{if(a.left<c.right-2&&c.left<a.right-2&&a.top<c.bottom-2&&c.top<a.bottom-2)o.push(n+'/'+m)})});return o.join()},q);
const SIDE=['mapb','bookb','buildb','petb','soundb','moreb','zoutb','zinb','invite'],seen=p=>p.evaluate(L=>L.filter(i=>document.getElementById(i)?.getClientRects().length),SIDE);
const hand=async(name,o)=>{const p=await open({viewport:o,hasTouch:true,isMobile:true,deviceScaleFactor:2}),w=t=>p.waitForTimeout(t),menu=()=>p.evaluate(()=>document.querySelector('#side').classList.contains('open'));
 ok(name+': only Menu and Dragon at the side',(await seen(p)).join()==='petb',(await seen(p)).join());
 ok(name+': climb and upgrades are icons',await p.evaluate(()=>[...document.querySelectorAll('#ctx .ico')].map(b=>b.textContent.slice(1)).join()==='Climb up,Upgrade now!'));
 const c=await clash(p,'#acts button,#side button,#pad button,#stats .bar,#bag,#craft,#clock');ok(name+': nothing overlaps with everything showing',!c,c);await p.screenshot({path:`tests/shots/p-${name.replace(/ /g,'-')}.png`});
 await p.tap('#menub');await w(150);const all=await seen(p);ok(name+': the menu holds every button',all.length===SIDE.length,all.join());const m=await clash(p,'#side button,#acts button,#pad button,#stats .bar,#bag,#clock');ok(name+': and they all fit',!m,m);ok(name+': they are small',await p.evaluate(()=>[...document.querySelectorAll('#side button')].every(b=>b.offsetWidth<=48&&b.offsetHeight<=48)));await p.screenshot({path:`tests/shots/p-${name.replace(/ /g,'-')}-menu.png`});
 ok(name+': they are big enough to tap',await p.evaluate(()=>[...document.querySelectorAll('#side button')].every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44})));
 const z=await p.evaluate(()=>T.to);await p.tap('#zoutb');await w(500);await p.tap('#zoutb');await w(200);ok(name+': zoom keeps the menu open',await menu()&&await p.evaluate(()=>T.to)<z*.75);
 await p.touchscreen.tap(o.width-60,o.height-(o.height>500?300:20));await w(150);ok(name+': a tap on the forest leaves it open',await menu());await p.tap('#menub');await w(150);ok(name+': Menu closes it again',!await menu()&&(await seen(p)).join()==='petb');await w(450);await p.tap('#menub');
 for(const[b,q,x]of[['mapb','#map','#mapx'],['bookb','#book','#bookx'],['buildb','#pan','#panx'],['moreb','#pan','#panx']]){await w(450);await p.tap('#'+b);await w(150);ok(name+': '+b+' opens',await p.isVisible(q));await p.tap(x);await w(450)}
 await p.tap('#minib');await w(150);ok(name+': the little map opens the big one',await p.evaluate(()=>T.mapOn));await p.tap('#mapx');await w(150);
 ok(name+': Eat shows when you are hungry',await p.isVisible('#beat'));await p.evaluate(()=>{food=97});await w(300);ok(name+': and hides when you are full',!await p.isVisible('#beat'));
 await p.waitForFunction(()=>document.querySelector('#craft').classList.contains('min'),null,{timeout:25000}).then(()=>ok(name+': the goal card folds away',true),()=>ok(name+': the goal card folds away',false));
 await p.tap('#craft');await w(250);ok(name+': a tap opens it again',!await p.evaluate(()=>document.querySelector('#craft').classList.contains('min')));
 await p.close()};
const other=async(name,o)=>{const p=await open(o);const s=await seen(p);ok(name+': keeps its side buttons and has no Menu',!await p.isVisible('#menub')&&!await p.isVisible('#minib')&&s.length===SIDE.length,s.join());await p.close()};
await Promise.all([hand('phone',{width:393,height:740}).then(()=>hand('small phone',{width:360,height:640})),hand('sideways phone',{width:740,height:360}).then(()=>other('tablet',{viewport:{width:1180,height:820},hasTouch:true,isMobile:true})).then(()=>other('computer',{viewport:{width:1100,height:700}}))]);
ok('no page errors',!errs.length,errs.join());await b.close()})();
