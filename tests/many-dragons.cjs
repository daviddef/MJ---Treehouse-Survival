// Keeping every egg and every dragon, even two of the same kind
const {chromium}=require('playwright');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('/*TEST*/',`window.T={get me(){return me},EGGS,own,herd,eggs,takeEgg,keep,TWINS,swapPet,get petP(){return petP}};`);
fs.mkdirSync(__dirname+'/shots',{recursive:true});
(async()=>{const ok=(n,v,x='')=>console.log(v?'PASS':'FAIL',n,x),errs=[],b=await chromium.launch();
const c=await b.newContext({viewport:{width:1280,height:760}});await c.route('**/*',r=>r.request().url()==='http://g.test/'?r.fulfill({body:html,contentType:'text/html'}):r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),w=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'tests/shots/d-'+n+'.png'}),go=async()=>{await p.goto('http://g.test/',{waitUntil:'domcontentloaded'});await w(600);await p.click('#go');await w(500);await E(()=>{Object.assign(T.me,{tut:63,x:20,y:330});setInterval(()=>{T.me.hp=100;T.me.food=90},50)})};
await go();const at=i=>E(i=>{const e=T.EGGS[i];e.back=0;T.me.house=0;T.me.x=e.x;T.me.y=e.y},i),home=()=>E(()=>{T.me.x=20;T.me.y=330});
await at(0);await w(300);await at(1);await w(300);await at(2);await w(300);await home();await w(300);ok('three eggs can be carried at once',await E(()=>T.eggs()===3),await p.textContent('#negg'));
const button=p.locator('#ctx button',{hasText:/hatch/i}),hatch=async()=>{await E(()=>T.me.warm=19.6);await p.waitForFunction(()=>!T.me.nest,null,{timeout:6000});await w(250)};
for(let i=0;i<3;i++){await button.click();await w(200);ok('egg '+(i+1)+' goes down and the rest are kept',await E(i=>T.me.nest>0&&T.eggs()===2-i,i));await hatch()}
ok('three eggs make three dragons, two of them ice',await E(()=>{const k=[T.me.pet,...T.herd().map(o=>o.k)].sort().join('');return k==='122'}),await E(()=>JSON.stringify([T.me.pet,T.herd()])));
// choosing which egg, from the menu
await E(()=>{T.takeEgg(1);T.takeEgg(4);T.takeEgg(4)});await p.keyboard.press('p');await w(300);await shot('menu');const M=t=>p.locator('#panlist button',{hasText:t});ok('the menu lists eggs by kind',/2 eggs/.test(await M(/Hatch a .* dragon/).last().textContent())&&await M(/Hatch a/).count()===2);await M(/Hatch a/).last().click();await w(200);ok('you choose which egg to hatch',await E(()=>T.me.nest===4&&T.eggs()===2));await p.keyboard.press('p');await w(200);ok('one egg hatches at a time',await M(/Hatch a|Put the egg/).first().isDisabled());await p.keyboard.press('Escape');await hatch();ok('four dragons now',await E(()=>T.herd().length===3&&T.me.pet===4));
// two of a kind keep their own size
await E(()=>{for(let k=1;k<7;k++){T.me['d'+k]=0}for(let i=1;i<=T.TWINS;i++)T.me['x'+i]=0;T.me.den=0;T.me.pet=0;T.own(1,80);T.own(1,5);T.own(3,40)});ok('a small fire dragon does not replace the big one',await E(()=>T.herd().filter(o=>o.k===1).map(o=>o.g).sort().join()==='5,80'),await E(()=>JSON.stringify(T.herd())));
for(const g of[80,5,80]){await p.keyboard.press('p');await w(250);await p.locator('#dpl button',{hasText:g>=60?/^Fire.*Rideable/:/^Fire\d%/}).click();await w(150);ok('swap to the one that is '+g+'% grown',await E(g=>T.me.pet===1&&Math.abs(T.me.petg-g)<1&&T.herd().length===2,g),await E(()=>JSON.stringify([T.me.petg,T.herd()])));await p.keyboard.press('Escape');await E(g=>T.me.petg=g,g)}
// saving
await E(()=>{T.takeEgg(2);T.keep()});const n=await E(()=>[T.eggs(),T.herd().length]);await go();ok('eggs and dragons are saved',await E(n=>T.eggs()===n[0]&&T.herd().length===n[1],n),n.join());
// a full house
await E(()=>{for(let i=0;i<30;i++)T.own(1+i%6,60)});ok('never more than eight',await E(()=>T.herd().length===7),''+await E(()=>T.herd().length));
// a save from before the limit, with more than eight
await E(()=>{for(let i=1;i<=T.TWINS;i++)T.me['x'+i]=0;[99,3,88,4,77,5].forEach((g,i)=>T.me['x'+(i+1)]=2000+g);T.me.den=126;for(let k=1;k<7;k++)T.me['d'+k]=50;T.keep()});await go();{const h=await E(()=>T.herd().map(o=>Math.round(o.g)).sort((a,b)=>a-b));ok('an old save with too many keeps the strongest eight',h.length===7&&h[0]>5&&[77,88,99].every(g=>h.some(q=>q>=g)),h.join())}
await E(()=>{T.me.x=0;T.me.y=-330});await w(900);await shot('home');await E(()=>{T.me.x=20;T.me.y=190});await w(700);await shot('front');
ok('no page errors',!errs.length,errs.slice(0,3).join('|'));await b.close()})();
