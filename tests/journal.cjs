// Release 4: the story, today's adventure, the collection book, ranks and cloaks
const {chromium}=require('playwright');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('/*TEST*/',`window.T={get me(){return me},get W(){return W},ents,spawn,harm,act,sim,mates,VILL,STORY,QUESTS,ZOO,KIND,RELICS,PLACES,RANKS,SHELF,MT,DAY,CYCLE,hear,did,met,today,points,inBook,ENTRIES,bookGo,taleReady,savedGame,keep,useE,get qi(){return qi},pickQuest(k){const i=QUESTS.findIndex(q=>q.k===k);[QUESTS[qi],QUESTS[i]]=[QUESTS[i],QUESTS[qi]];me.qn=0},get host(){return host},get myId(){return myId},step(s){for(let i=0;i<s*20;i++)sim(.05)}};`);
fs.mkdirSync(__dirname+'/shots',{recursive:true});
(async()=>{const ok=(n,v,x='')=>console.log(v?'PASS':'FAIL',n,x),errs=[],b=await chromium.launch({args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
const open=async(o={},save)=>{const c=await b.newContext({viewport:{width:1280,height:760},...o});if(save)await c.addInitScript(s=>{if(!localStorage.getItem('forest-save'))localStorage.setItem('forest-save',s)},JSON.stringify(save));await c.route('**/*',r=>r.request().url()==='http://g.test/'?r.fulfill({body:html,contentType:'text/html'}):r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://g.test/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(600);await p.click('#go');await p.waitForTimeout(500);await p.evaluate(()=>{Object.assign(T.me,{tut:63,x:20,y:330,hp:100});setInterval(()=>{T.me.hp=100;T.me.food=90},50)});return p};
const p=await open(),E=(f,a)=>p.evaluate(f,a),w=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'tests/shots/j-'+n+'.png'}),leaf=()=>p.textContent('#leaf'),tab=async k=>{await p.click(`#tabs [data-k=${k}]`);await w(250)};
// story
await p.keyboard.press('j');await w(300);ok('J opens the journal on the story',await p.isVisible('#book')&&/Say hello to Rosa/.test(await leaf()));await shot('story0');await p.keyboard.press('Escape');ok('Escape closes it',!await p.isVisible('#book'));
const visit=i=>E(i=>{const v=T.VILL[i];T.me.house=0;T.me.x=v.x+34;T.me.y=v.y+90},i);
await visit(0);await w(400);await shot('rosa');await p.keyboard.press('e');await w(300);ok('Rosa offers the story',/The light on the mountain/.test(await p.textContent('#panlist')));
await p.locator('#panlist button',{hasText:'The light'}).click();await w(400);ok('chapter 1 is told and paid',await E(()=>T.me.ch===1&&T.me.gold===5)&&/Aldo was the kindest boy/.test(await leaf()));await shot('story1');await p.click('#bookx');
ok('chapter 2 waits for an egg',await E(()=>!T.taleReady()));
const need=[null,()=>{T.me.egg=1},()=>T.hear('k',2+T.ZOO.indexOf('t')),()=>{T.me.won=1},()=>T.hear('w',1),()=>{T.me.relics=1},()=>{T.me.egg=0;T.me.pet=1;T.me.den=2;T.me.petg=70},()=>{T.me.relics=15}];
for(let i=1;i<8;i++){const before=await E(()=>T.taleReady());await E(need[i]);await visit(await E(i=>T.STORY[i].v,i));await w(450);await E(()=>T.useE());await w(250);const B=p.locator('#panlist button',{hasText:await E(i=>T.STORY[i].t,i)});const n=await B.count();if(n)await B.click();await w(200);const c=await E(()=>T.me.ch);ok('chapter '+(i+1),!before&&n===1&&c===i+1,[before,n,c].join());await E(()=>T.bookGo(''))}
await p.keyboard.press('j');await w(300);await tab('story');ok('the whole story can be read again',/You know the whole story/.test(await leaf())&&/kindest boy/.test(await leaf())&&/singing/.test(await leaf()));await p.keyboard.press('j');
// today
ok('the calendar picks the quest',await E(()=>T.qi===T.today()*5%T.QUESTS.length&&T.me.qd===T.today()));
ok('thirteen days bring thirteen quests',await E(()=>new Set(Array.from({length:13},(_,i)=>(T.today()+i)*5%T.QUESTS.length)).size===13&&T.QUESTS.length===13));
const quest=async(k,f)=>{await E(k=>T.pickQuest(k),k);await E(f);const n=await E(()=>T.me.qn);ok('quest counts: '+k,n>0,''+n)};
await quest('wood',()=>T.hear('g',1));await quest('hunt',()=>{const e=T.spawn('d',T.me.x+300,T.me.y);T.harm(T.myId,e,999,0)});await quest('crawl',()=>{const e=T.spawn('p',T.me.x+300,T.me.y);T.harm(T.myId,e,999,0)});await quest('troll',()=>T.hear('k',2+T.ZOO.indexOf('t')));
// real play for the ones that sit in the middle of other code
await E(()=>{T.pickQuest('walk');T.me.x=20;T.me.y=330});await p.keyboard.down('d');await w(900);await p.keyboard.up('d');ok('quest counts: walk',await E(()=>T.me.qn>1&&T.me.qn<12),''+await E(()=>T.me.qn));
await E(()=>{T.pickQuest('cook');T.me.raw=2;T.me.x=150;T.me.y=195});await w(2300);ok('quest counts: cook',await E(()=>T.me.qn===2),''+await E(()=>T.me.qn));
await E(()=>{T.pickQuest('swap');T.me.berry=20});await visit(0);await w(300);await E(()=>T.useE());await w(200);await p.locator('#panlist button',{hasText:'Swap'}).click();await w(200);ok('quest counts: swap',await E(()=>T.me.qn===1));await p.keyboard.press('Escape');
await E(()=>{T.pickQuest('build');Object.assign(T.me,{wood:30,x:20,y:420,a:1.57})});await p.keyboard.press('b');await w(200);await p.locator('#panlist button',{hasText:'Fence'}).click();await w(500);await p.keyboard.press('Space');await w(500);ok('quest counts: build',await E(()=>T.me.qn===1),''+await E(()=>T.me.qn));await p.keyboard.press('b');
const pay=await E(()=>{T.pickQuest('wood');T.me.qn=9;const g=T.me.gold,k=T.me.pot,x=T.me.qx;T.hear('g',1);const a=[T.me.gold-g,T.me.pot-k,T.me.qx-x];T.hear('g',1);T.hear('g',1);return[...a,T.me.gold-g,T.me.qx-x]});ok('finishing pays once',pay.join()==='12,1,1,12,1',pay.join());
await E(()=>{T.me.qd=T.today()-3;T.me.qn=5});await w(900);ok('a new day starts a new quest, and nothing is lost',await E(()=>T.me.qd===T.today()&&T.me.qn===0&&T.me.qx>=1));
await p.keyboard.press('j');await tab('today');ok('the page shows the quest',new RegExp(await E(()=>T.QUESTS[T.qi].t)).test(await leaf()));await shot('today');
// book
await E(()=>{Object.assign(T.me,{zoo:0b010100110100111,den:0b1010110,runes:5,found:0b1011,relics:5})});await tab('book');await w(500);await shot('book');
ok('a picture for everything',await p.locator('#leaf canvas').count()===await E(()=>T.ENTRIES),''+await E(()=>T.ENTRIES));
const ink=await E(()=>[...document.querySelectorAll('#leaf canvas')].map(c=>{const d=c.getContext('2d').getImageData(0,0,192,192).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)n++;return n/36864}));ok('no picture is empty or a full square',ink.every(v=>v>.05&&v<.95),ink.map(v=>v.toFixed(2)).join(' '));
await p.locator('#leaf .cards button').nth(4).click();ok('a tap tells you about it',/sun burns it|Comes out/.test(await p.textContent('.fact')),await p.textContent('.fact'));
await E(()=>document.querySelector('#leaf').scrollTop=9999);await w(200);await shot('book2');await p.keyboard.press('j');
const pg=await E(()=>{T.me.pg=0;T.me.zoo=2**T.ZOO.length-2;T.met('r');return T.me.gold});await w(900);ok('a full page pays 40 gold once',await E(g=>T.me.pg===1&&T.me.gold===g+40,pg));await w(900);ok('and only once',await E(g=>T.me.gold===g+40,pg));
ok('a friend who helped gets the entry but not the kill',await E(()=>{T.me.zoo=0;const k=T.me.kills;T.hear('k',32+2+T.ZOO.indexOf('g'));return T.me.kills===k&&T.me.zoo===1<<14}));
ok('an old host’s message still counts',await E(()=>{const k=T.me.kills;T.hear('k',1);return T.me.kills===k+1&&T.me.zoo===1<<14}));
// ranks
await E(()=>Object.assign(T.me,{zoo:32767,den:126,runes:7,found:4095,relics:15,ch:8,rk:0,cl:0}));await w(900);ok('the highest rank is within reach without quests',await E(()=>T.me.rk===5&&T.ENTRIES+24>=60),await E(()=>T.points()+' points'));
await p.keyboard.press('j');await tab('rank');await w(300);await shot('rank');await p.locator('#leaf .cards button').nth(2).click();await w(200);ok('you can choose a cloak',await E(()=>T.me.cl===3));await p.keyboard.press('j');
for(let i=0;i<6;i++){await E(i=>{T.me.cl=i+1;T.me.x=20;T.me.y=330;T.me.a=1.57},i);await w(120);await p.screenshot({path:'tests/shots/j-cloak'+i+'.png',clip:{x:560,y:300,width:160,height:160}})}
// the goal card takes turns and opens the journal
await E(()=>{T.me.ch=1;T.me.egg=0;T.me.nest=0;T.me.pet=0});const seen=new Set();for(let i=0;i<34;i++){seen.add((await p.getAttribute('#craft','data-t')).split(',')[0]);await w(1000);if(seen.size>2)break}ok('the card takes turns',seen.size>2,[...seen].join(' / '));
await p.waitForFunction(()=>/Today/.test(document.querySelector('#craft').dataset.t),null,{timeout:40000});await p.click('#craft');await w(200);ok('a tap on the card opens that page',await p.isVisible('#book')&&/asks/.test(await leaf()));await p.keyboard.press('j');
// saves
await E(()=>{Object.assign(T.me,{zoo:4660,spell:1,ch:3,qx:7,rk:2,cl:2,won:1,pg:2});T.keep()});const s=await E(()=>JSON.parse(localStorage.getItem('forest-save')));await p.context().close();
{const q=await open({},s);ok('the journal is saved',await q.evaluate(()=>T.me.ch===3&&T.me.qx===7&&T.me.rk>=2&&T.me.cl===2&&T.me.zoo===(4660|1<<13)&&T.me.won===1),await q.evaluate(()=>[T.me.ch,T.me.qx,T.me.rk,T.me.cl,T.me.zoo]+''));await q.context().close();
for(const k of['zoo','ch','qd','qn','qx','won','rk','cl','pg'])delete s.me[k];s.me.spell=2;const o=await open({},s);await o.waitForTimeout(900);ok('a game from before opens and remembers the wizard',await o.evaluate(()=>T.me.ch===0&&!!(T.me.zoo&1<<13)&&T.me.qd>0));await o.context().close()}
ok('no page errors',!errs.length,errs.slice(0,3).join(' | '));await b.close()})();
