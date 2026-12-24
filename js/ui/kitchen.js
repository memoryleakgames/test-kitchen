/* Screens and buttons. It holds a plan (the steps so far), shows it, and hands it to the engine. It decides nothing about food.
 * One screen per station (Dec 23, 2026). Every recipe has its own path of stations, worked out in engine/path.js. `way` is
 * the path on show along the top. Without a recipe it grows as the kid picks what comes next. Mix and Crush are one screen.
 * The rules every screen keeps, so nobody has to hunt for a button: the path and Settings on top; what is on the counter at
 * the bottom left; purple buttons do the work of this station; helpers and then the one red button at the bottom right,
 * and red always moves you on. Yellow marks the next thing to do. The shelves open from every station.
 * One canvas fills the screen behind everything. The mixer is drawn inside the empty #mid box, the food in the oven inside
 * #win and the dish inside #dish, so css/game.css alone decides where things go.
 * Decorating has its own file, decorate.js. It works on P.deco.
 * Pictures come from draw.js (food), mixer.js, scenes.js (rooms and oven) and art.js (ingredients and tasters).
 */
(function () {
"use strict";
const TK=window.TK,F=TK.foods,W=TK.words,D=window.DRAW,A=window.ART,N=window.SCENE,cl=TK.cl,$=i=>document.getElementById(i),cv=$('cv'),c=cv.getContext('2d'),SND=window.SND,SET=ML.input.settings,calm=()=>SET.reducedMotion();
TK.collectHeats();
const store=ML.save.create({game:'tk',version:1,build:'engine-1'});
const cap=t=>t[0].toUpperCase()+t.slice(1);
// where it cooks: [name, what the button says, what is happening to it, where it is, how it comes out]
const TOOL={oven:['Oven','Bake it','baking','in the oven','Fresh from the oven'],griddle:['Griddle','Cook it','cooking','on the griddle','Hot off the griddle'],pot:['Pot','Simmer it','simmering','in the pot','Straight from the pot'],steamer:['Steamer','Steam it','steaming','in the steamer','Fresh from the steamer'],fryer:['Hot oil','Fry it','frying','in the hot oil','Out of the hot oil'],fridge:['Fridge','Chill it','chilling','in the fridge','Fresh from the fridge'],freezer:['Freezer','Freeze it','freezing','in the freezer','Fresh from the freezer']};
const HOW={batter:'as one big pancake',cake:'in the cake pan',loaf:'in the loaf pan',sheet:'in blobs on the cookie sheet',muffin:'in the muffin pan',thin:'pressed flat',thick:'patted thick',coil:'rolled up with oil, then flattened',pour:'poured thin, with a lid on',loose:'tossed loose in the pan',pot:'with the lid on',husk:'wrapped in corn husks',stick:'in long sticks',ball:'in small round blobs'};
const toolAt=o=>TOOL[TK.heat(o.heat).tool],verb=o=>theme&&theme.o.min&&TK.heat(theme.o.heat).tool===TK.heat(o.heat).tool?name('cook')+' it':o.heat==='p-boil'?(totals.popcorn>count()/2?'Pop it':'Boil it'):toolAt(o)[1],DAY={30:'30 minutes',60:'1 hour',120:'2 hours',180:'3 hours',240:'4 hours',480:'overnight',1440:'a whole day',2880:'2 days'},long=n=>DAY[n]||`${n} minutes`,spent=k=>P.steps.reduce((a,s)=>a+(s.do===k?s.min:0),0);
const PAN={batter:'One big pancake',cake:'Round pan',loaf:'Loaf pan',sheet:'Cookie sheet',muffin:'Muffin pan',thin:'Pressed flat',thick:'Patted thick',coil:'Coiled',pour:'Poured',loose:'Loose',pot:'Lid on',husk:'In husks',stick:'Sticks',ball:'Blobs'},mins=n=>n>=120?n/60+' hours':n+' min',low=k=>F[k].name.toLowerCase(),unit=(k,n)=>`${low(k)} ×${n}`,plural=k=>F[k].name.endsWith('s');
let P={steps:[],o:{pan:'cake',heat:'medium',min:30}},live=new TK.Session(),totals={},book=[],seen=[],made=[],kept=[],album={},dared=[],dare='',tapMix=false,mortar=false,busy=null,lately=[],door='pantry',undo=null,paused=false,tried=null;
// a recipe's own settings, without the tortillas, which are for later
const setO=o=>{P.o={pan:o.pan,heat:o.heat,min:o.min}};
// ---- the path. here() is the station on screen, way is every station on the path so far
let way=['gather'],theme=null; // theme: the recipe that named the stations. It stays after the tasting, when the recipe is done
const RQ=()=>RX&&TK.recipes[RX.r],here=()=>ph==='mix'?(mortar?'crush':'mix'):ph==='bake'?'cook':ph,name=k=>TK.stationName(k,totals,theme),nextUp=()=>way[way.indexOf(here())+1],nextSays=()=>RX?`Next: ${name(nextUp())}`:'What next?';
const stationIs=k=>{if(k==='mix'||k==='crush'){mortar=k==='crush';return'mix'}return k};
// the station to stand at when a bowl comes back: the last one before the heat
const bowlAt=()=>way.filter(k=>/toast|mix|crush|rest/.test(k)).pop()||(RX?'cook':'mix');
const join=k=>{if(way.includes(k))return;const end=way.findIndex(q=>q==='deco'||q==='res'),last=end<0?way.length:end;way.splice(k==='deco'?last:Math.min(way.indexOf(here())+1||last,last),0,k)};
const pouring=()=>/^(toast|mix|rest|cook)$/.test(ph);
let tray={},open=false,done='',told=false;
let ph='gather',S=null,J=null,look=null,frames=[],at=0,cut=false,drops=[],splat=[],tick=0,hold=0,due=0,lift=1,spin=0,last0='',RX=null,barKey='',needKey='',wanted='',job=null,home='gather';
const count=()=>Object.values(totals).reduce((a,b)=>a+b,0),bowl=()=>live.bowl(),say=t=>{$('pipt').textContent=t;$('pb').hidden=!undo},heat=()=>TK.heat(P.o.heat),cold=()=>/freezer|fridge/.test(heat().tool);
// the big bowl or the stand mixer, whichever suits what is being made (TK.byHand)
const byHand=()=>TK.byHand(totals,RX&&TK.recipes[RX.r]);let handed=null;
function save(){store.write({plan:P,tray,book,seen,made,kept,album,dared,dare,tapMix,mortar,lately,way,at:here(),rx:RX&&{id:RQ().id,k:RX.k,mixed:RX.mixed},theme:theme&&theme.id,out:ph==='deco'||ph==='res'?ph:''})}
function rebuild(){live=new TK.Session();P.steps.forEach(s=>live.run(s));totals=TK.totals(P.steps);last0=TK.stage(bowl())||''}
const PAGES=['res','bk','rl','rk','da'];
// 'bake' is the cook screen while the oven is running
function show(p){const work=['gather','toast','mix','rest','cook','bake','deco'].includes(p);if(ph==='deco'&&p!=='deco')deco.leave();ph=p;open=false;document.body.dataset.ph=/toast|rest/.test(p)?'mix':p;document.body.dataset.st=here();document.body.classList.remove('pantry');document.body.classList.toggle('pots',p==='cook'?trayN()>0||!!RX&&TK.recipes[RX.r].s.some((s,i)=>s.a&&TK.stationOf(TK.recipes[RX.r],i)==='cook'):p==='bake'&&document.body.classList.contains('pots'));$('ask').hidden=true;for(const[i,k]of[['ms','mix'],['mf','mix'],['tb','toast'],['tc','toast'],['napl','rest'],['sof','toast rest']])$(i).hidden=!k.split(' ').includes(p);$('work').hidden=!work;$('inb').hidden=true;for(const s of PAGES)$(s).hidden=s!==p;const at=p==='res'?$('back2'):work?$('head'):$(p).querySelector('.hd');if(work||p==='res')at.prepend($('steps'),$('mb'));else at.insertBefore($('mb'),at.querySelector('.cl'));
  $('sk').hidden=p!=='bake';for(const b of $('acts').children)if(b.id!=='sk')b.hidden=!b.classList.contains({gather:'g',toast:'m',mix:'m',rest:'m',cook:'c',deco:'d'}[p]||'x');$('clock').hidden=p!=='bake';$('set').style.visibility=p==='bake'?'hidden':'';scrollTo(0,0);ribbon()}
// the dare you are on, in view on every screen. After a try it has a bar for how close you came. tried is [dare, how close, hint]
const DR=$('dr'),dareNow=()=>TK.dares.find(d=>d.id===dare),lastTry=()=>tried&&tried[0]===dare?tried:null;
function ribbon(){const d=dareNow(),at=ph==='res'?$('say'):RX&&ph!=='deco'?$('rx'):$('pip'),t=ph==='res'&&!cut?null:lastTry();DR.hidden=!d;document.body.classList.toggle('dared',!!d);if(DR.parentNode!==at)at===$('pip')?at.prepend(DR):at.append(DR);if(!d)return;
  DR.innerHTML=`<i>Dare</i><span>${d.name}</span>${t?`<u><s style="width:${Math.round(t[1]*100)}%"></s></u>`:''}${t&&ph==='res'?`<em>${t[2]}</em>`:''}`;DR.setAttribute('aria-label',`Your dare: ${d.name}.${t?` Last try: ${Math.round(t[1]*100)}% of the way. ${t[2]}`:''} Tap to hear it again`)}
DR.onclick=()=>{const d=dareNow(),t=lastTry();SND.tap();if(ph==='res'){$('rv').hidden=false;$('rv').textContent=d.ask}else{const s=t?`${d.ask} Last time: ${t[2]}`:d.ask;if(RX&&!$('pip').offsetWidth)$('rx').querySelector('p').textContent=s;say(s)}};
const HELLO={gather:'Pick anything. Tap something twice for two scoops. I am not here to judge. I am here to take notes.',mix:'Tap things on the counter to pour them in, in any order. The pantry is still open.',crush:'A molcajete! It is carved from volcano stone. The rough bits do the work.',toast:'A hot, dry pan. Whatever goes in gets brown and smells better. Up to a point.',rest:'A cloth goes over the bowl, and we wait. Some food is busy when nobody is looking.',cook:'Turn the knobs. Pick where it cooks, a shape, a heat and a time. You can still add things. Nobody is stopping you.'};
// the cake pan grows with the batter, see TK.panFor
const roomyPan=()=>/cake|loaf/.test(P.o.pan),panSize=()=>count()?TK.panFor(bowl()):{big:0,n:1},panName=()=>{const f=panSize();if(P.o.pan==='muffin'&&count()){const m=TK.muffins(bowl());return m.n>1?`${m.n} muffin pans`:'Muffin pan'}return!roomyPan()||!f.big?PAN[P.o.pan]:f.n>1?`${f.n} big pans`:'Big pan'},
  roomy=()=>{const f=panSize();return!roomyPan()||!f.big||!P.o.min?'':f.n>1?`That is a lot of batter. I got out ${f.n} big pans.`:'That is a lot of batter. I got out the big pan.'};
// how the last station of a bowl that skips the heat is reached
// everything picked so far, in the bowl or still on the counter, as if it were one bowl
const all=()=>{const r={...totals};for(const k in tray)if(tray[k])r[k]=(r[k]||0)+tray[k];return r},whole=()=>({m:TK.measure(all()),mix:bowl().mix});
function plainly(){P.o.min=0;cook()}
function go(k){if(k===here()&&ph!=='bake')return;letGo();const was=way.slice();if(k==='serve'||k==='deco'&&!(S&&done===sum())){join('deco');return plainly()}join(k);
  if(k==='res'&&!told)return serve();if(k==='deco')return bench();
  if(k==='cook'){const q=RQ();if(!RX&&!was.includes('cook')&&P.o.pan==='cake'&&P.o.heat==='medium'&&P.o.min===30)P.o=TK.suits(whole(),all());if(!P.o.min)P.o=q&&q.o.min?{...tuned(q.o)}:TK.suits(whole(),all())}
  const p=stationIs(k);show(p);panel();save();if(RX&&p==='cook')say(roomy()||(P.o.min===RQ().o.min?'All set. The knobs still turn, in case you have a better idea.':'The recipe knows the settings. The knobs do not care either way.'));
  if(RX&&HELLO[k]&&/toast|crush|rest/.test(k))say(HELLO[k]);
  if(HELLO[k]&&!RX)say(k==='mix'&&!trayN()&&!count()?'The bowl is empty. The kitchen has sixty ideas.':k==='mix'&&!trayN()?'Everything is in the bowl. Mix it, or add something odd from the pantry.':k==='cook'&&roomy()||HELLO[k]);if(p==='res')plate()}
// the right cooker and shape for a recipe. Heat and time are the kid's to set, unless the cooker is new: then it starts in the middle
const tuned=o=>{const h=TK.heat(o.heat).tool,H=heatsOf(h),T=TK.timesFor(o.heat).filter(t=>t);return{pan:o.pan,heat:H[H.length>>1].id,min:T[T.length>>1]}};
function trail(){const L=way.slice();if(!RX&&!L.includes('deco'))L.push(L.includes('cook')?'deco':'?');if(!L.includes('res'))L.push('res');return L}
let railKey='';
function rail(){const L=trail(),key=L.map(k=>k+(k==='?'?'':name(k))).join();if(key===railKey)return;railKey=key;const f=document.activeElement&&document.activeElement.dataset.s;
  $('steps').innerHTML=L.map((k,n)=>k==='?'?'<button data-s="?" class="ask" aria-label="Pick what comes next"><i>'+(n+1)+'</i>?</button>':`<button data-s="${k}"><i>${n+1}</i>${name(k)}</button>`).join('');$('steps').style.setProperty('--n',L.length);if(f&&$('steps').querySelector(`[data-s="${f}"]`))$('steps').querySelector(`[data-s="${f}"]`).focus({preventScroll:true})}
$('steps').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;b.dataset.s==='?'?ask():go(b.dataset.s)};
// ---- "What next?": every station, any time. The one a cook would most likely pick is marked
const NEXT=[['toast','Toast it','In a hot, dry pan'],['mix','Mix it','Until it is smooth, or not'],['crush','Crush it','In the stone mortar'],['rest','Let it rest','Cover it up and wait'],['cook','Cook it','Oven, stove, hot oil or ice'],['serve','Serve it','Just the way it is']];
function ask(){letGo();const at=here(),tip=RX?nextUp():TK.usual(at,whole(),all());$('askl').innerHTML=NEXT.map(([k,t,sub])=>`<button data-go="${k}" class="${k===tip||k==='serve'&&tip==='deco'?'tip':''}" ${k===at?'disabled':''}>${A.step(k)}<span><b>${k==='mix'&&TK.byHand(all(),theme)?'Stir it':t}</b><small>${k===at?'You are here':k===tip||k==='serve'&&tip==='deco'?RX?'Next in the recipe':'The usual next step':sub}</small></span></button>`).join('');$('ask').hidden=false;($('askl').querySelector('.tip:not(:disabled)')||$('askx')).focus({preventScroll:true})}
$('askl').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;$('ask').hidden=true;go(b.dataset.go);if(!$('acts').contains(document.activeElement))([$('tray').querySelector('.all'),$('go'),$('next')].find(e=>e&&e.offsetWidth&&!e.disabled)||$('pan')).focus({preventScroll:true})};
$('askx').onclick=()=>{$('ask').hidden=true;(RX||ph==='cook'?$('ot'):$('next')).focus({preventScroll:true})};
$('next').onclick=()=>RX?go(nextUp()):ask();$('ot').onclick=ask;
const trayN=()=>Object.values(tray).reduce((a,b)=>a+b,0),sum=()=>JSON.stringify([P.steps,P.o]);
let fresh=''; // the last thing put on the counter, so the counter can scroll to it
const edges=()=>{const T=$('tray');T.classList.toggle('l',T.scrollLeft>6);T.classList.toggle('r',T.scrollLeft+T.clientWidth<T.scrollWidth-6)};$('tray').addEventListener('scroll',edges,{passive:true});
function trayUp(){ // what is on the counter: gathered, not poured in yet
  const K=Object.keys(tray).filter(k=>tray[k]),mix=pouring(),f=document.activeElement&&document.activeElement.dataset.k,nd=RX&&mix?wants():{},want=RX&&mix&&Object.keys(nd).some(k=>tray[k]);
  $('tray').innerHTML=K.length?(mix&&(want||!waiting())?`<button class="all" data-all="1">${want?'Pour in this step':'Pour it all in'}</button>`:'')+K.map(k=>`<button class="${mix&&nd[k]?'need':''}" data-k="${k}" aria-label="${mix?`Pour in one ${F[k].name}`:`Put back one ${F[k].name}`}. ${tray[k]} on the counter">${A.icon(k,'aria-hidden="true"')}${A.toolOf(k)?A.tool(k,'class="by" aria-hidden="true"'):''}<small>× ${tray[k]}</small></button>`).join(''):`<p>${mix||ph==='bake'?(count()?'The counter is clear. The pantry has more.':'Nothing on the counter yet. Open the pantry.'):'Your counter. Tap things on the shelves to put them here.'}</p>`;
  const T=$('tray'),nb=fresh&&T.querySelector(`[data-k=${fresh}]`);fresh='';if(nb&&T.scrollWidth>T.clientWidth+4)T.scrollTo({left:nb.offsetLeft-T.offsetLeft-T.clientWidth/2+nb.offsetWidth/2,behavior:calm()?'auto':'smooth'});edges();
  if(f){const n=$('tray').querySelector(`[data-k=${f}]`)||$('tray').querySelector('button');if(n)n.focus({preventScroll:true})}
}
function panel(){
  rail();const inBowl=pouring();for(const k in F){const d=$('i-'+k),n=(inBowl?0:tray[k]||0)+(totals[k]||0);d.classList.toggle('on',n>0);d.children[0].querySelector('small').textContent=n?'× '+n:'';d.children[0].setAttribute('aria-label',`${inBowl?'Add':'Get'} ${F[k].scoop} ${F[k].name}. ${n} so far`)}
  $('in').innerHTML=count()?Object.keys(totals).map(k=>`<button data-r="${k}" aria-label="Take out one ${F[k].name}. ${totals[k]} in the bowl">${A.icon(k,'aria-hidden="true"')}<span>− ${F[k].name}</span><small>× ${totals[k]}</small></button>`).join(''):'';$('inw').textContent=count()?'Tap one to take a scoop back out. It goes on the counter.':'Nothing. A very light recipe.';
  $('bb').textContent=count()?`Bowl (${count()})`:'Bowl';$('next').textContent=nextSays();$('next').disabled=ph==='gather'?!trayN()&&!count():!count();$('ot').hidden=!pouring()||!RX&&ph!=='cook';$('ot').disabled=!count();$('pan').textContent='Pantry';
  if(S&&done!==sum())S=null;for(const b of $('steps').children){const s=b.dataset.s;b.setAttribute('aria-current',s===here()?'step':'false');b.disabled=ph==='bake'||((s==='res'||s==='deco')&&!S)||s==='?'&&!count()}
  const h=heat(),T=timesOf(),K=TK.pansFor(P.o.heat),H=heatsOf(h.tool).map(q=>q.id);const dial=(i,n,name,t)=>`<i style="--a:${n<2?0:Math.round(-120+240*i/(n-1))}deg"></i><span><small>${name}</small>${t}</span>`;
  $('co').innerHTML=dial(COOKERS.indexOf(h.tool),COOKERS.length,'Cook with',TOOL[h.tool][0]);$('pa').innerHTML=dial(K.indexOf(P.o.pan),K.length,h.tool==='oven'?'Pan':'Shape',panName());$('he').innerHTML=dial(H.indexOf(P.o.heat),H.length,'Heat',h.tool==='pot'?h.name:`${h.name} ${h.heat}°F`);$('ti').innerHTML=dial(T.indexOf(P.o.min),T.length,'Time',mins(P.o.min));$('pa').disabled=K.length<2;document.body.classList.toggle('hob',!/oven|freezer|fridge/.test(h.tool));document.body.classList.toggle('ice',cold()&&!!P.o.min);
  $('go').disabled=$('bb').disabled=$('em').disabled=$('ms').disabled=$('mf').disabled=!count();$('un').disabled=!P.steps.some(s=>s.do!=='add');$('tb').disabled=!bowl().m.g||!!busy;$('tb').innerHTML=(sugary()?'Melt it':'Toast it')+'<small>2 minutes</small>';$('tc').hidden=ph!=='toast'||!(sugary()&&spent('toast')&&bowl().m.g);$('tc').disabled=!!busy;for(const b of $('napl').children)b.disabled=!count()||!!busy;$('sof').textContent=(n=>n?`So far: ${n>=60&&n%60?`${Math.floor(n/60)} hour${n>=120?'s':''} ${n%60} minutes`:long(n)}`:'Not started yet')(spent(ph==='rest'?'rest':'toast'));
  $('go').textContent=verb(P.o);$('he').disabled=H.length<2;const hand=byHand(),mx=mortar?['crush','pound']:hand?['stir','beat']:['slow','fast'],Mx=mortar?['Crush','Pound']:hand?['Stir','Beat']:['Mix slow','Mix fast'];if(here()==='mix'){if(handed!==null&&handed!==hand&&!mortar&&!RX)say(hand?'This is turning into dinner. I got out the big bowl and a wooden spoon.':'Something sweet! That calls for the stand mixer.');handed=hand}
  $('ms').textContent=tapMix?(hold===1?'Stop':Mx[0]):'Hold: '+mx[0];$('mf').textContent=tapMix?(hold===2?'Stop':Mx[1]):'Hold: '+mx[1];$('tp').setAttribute('aria-pressed',tapMix);$('tp').textContent='Tap to mix instead of holding: '+(tapMix?'on':'off');
  $('bar').hidden=ph!=='mix'||!count();guide();trayUp();ribbon();
}
// ---- the stage bar. Stages stay a mystery until you have been there once.
const LATE=['g1','g3','f3','c3','c4','k3'],FINE=['m3','g2','f2','c2','k1','k2','t2'];
const COOKERS=['oven','griddle','pot','steamer','fryer','fridge','freezer'],heatsOf=t=>TK.heats.filter(h=>h.tool===t);
function bar(){
  const t=count()?TK.track(bowl()):null,el=$('bar');if(!t||el.hidden)return;const now=t.ids[t.i];
  if(!seen.includes(now)){seen.push(now);barKey=''}
  const st=RX&&TK.recipes[RX.r].s[RX.k],goal=st&&st.m||'',key=[t.ids,t.i,t.stop,goal].join();
  if(key!==barKey){barKey=key;el.innerHTML=t.ids.map((s,i)=>`<div class="${[i===t.i?'now':'',goal===s?'goal':'',FINE.includes(s)?'good':LATE.includes(s)?'late':'',i>t.stop?'shut':''].join(' ')}"><i></i><span>${goal===s?'★ ':''}<b>${i===t.i||goal===s||seen.includes(s)?TK.STAGES[s]:'?'}</b></span></div>`).join('');
    el.setAttribute('aria-label',`Mixing stage ${t.i+1} of ${t.ids.length}: ${TK.STAGES[now]}${goal?`. The recipe wants ${TK.STAGES[goal]}`:''}`)}
  [...el.children].forEach((d,i)=>d.firstChild.style.width=(i<t.i?100:i>t.i?0:Math.max(4,t.f*100))+'%');
}
// ---- following a recipe. It checks itself off as you go, and never stops you doing something else.
// true while the recipe wants something else done before the rest goes in, so the big button doesn't tempt anyone
const waiting=()=>{const q=RQ(),st=q&&q.s[RX.k];if(!st)return false;const at=TK.stationOf(q,RX.k);return at===here()?!st.a:way.indexOf(at)>way.indexOf(here())};
const sofar=k=>{const w={};TK.recipes[RX.r].s.slice(0,k+1).forEach(s=>{for(const i in s.a||{})w[i]=(w[i]||0)+s.a[i]});return w};
const wants=()=>{const q=RQ(),st=q&&q.s[RX.k];return st&&st.a&&TK.stationOf(q,RX.k)===here()?need():{}};
function need(){const st=TK.recipes[RX.r].s[RX.k];if(!st||!st.a)return{};const w=sofar(RX.k),o={};for(const k in st.a){const d=w[k]-(totals[k]||0);if(d>0)o[k]=Math.min(d,st.a[k])}return o}
const sumOf=(q,k,n)=>q.s.slice(0,n+1).reduce((a,s)=>a+(s[k]||0),0),onlySugar=()=>Object.keys(totals).join()==='sugar',sugary=()=>onlySugar(),timesOf=()=>TK.timesFor(P.o.heat).filter(t=>t);
const same=o=>P.o.pan===o.pan&&P.o.min===o.min&&(P.o.heat===o.heat||!o.min);
const left=()=>{const o={};if(RX){const w=sofar(99);for(const k in w){const d=w[k]-(totals[k]||0)-(tray[k]||0);if(d>0)o[k]=d}}return o};
let done1=false; // this station has nothing left to do, so the red button is next
function guide(){
  done1=false;
  const el=$('rx');el.hidden=!RX||ph==='deco';let nd={},gather=ph==='gather';
  if(RX){const q=TK.recipes[RX.r],n=q.s.length;
    while(RX.k<n){const st=q.s[RX.k];if(st.a?Object.keys(need()).length:st.t?spent('toast')<sumOf(q,'t',RX.k):st.l?!P.steps.some(s=>s.do==='line'):st.w?spent('rest')<sumOf(q,'w',RX.k):!(RX.mixed&&!hold&&(st.m[0]==='k'||bowl().mix.even>=.82)&&TK.stage(bowl())===st.m))break;RX.k++;RX.mixed=false}
    const st=q.s[RX.k],at=here(),want=st?TK.stationOf(q,RX.k):q.o.min?'cook':'deco',mine=want===at,ahead=way.indexOf(want)>way.indexOf(at);nd=gather?left():mine?need():{};let t,past=false;const some=Object.keys(nd).length;
    if(gather)t=some?'Get '+Object.keys(nd).map(k=>unit(k,nd[k])).join(', ')+'.':`You have it all. Tap "${nextSays()}."`;
    else if(ph==='bake')t=`It is ${toolAt(P.o)[3]}. Now we wait and watch.`;
    else if(!mine)t=ahead?`${name(at)}: done. Tap "${nextSays()}."`:`"${name(want)}" is not finished. Go back to it, or carry on and see what happens.`;
    else if(!st)t=same(q.o)?`Everything is ready. Tap "${verb(q.o)}."`:'Set it up: '+[toolAt(q.o)[0].toLowerCase(),...(TK.pansFor(q.o.heat).length>1?[PAN[q.o.pan].toLowerCase()]:[]),...(heatsOf(TK.heat(q.o.heat).tool).length>1?[`${TK.heat(q.o.heat).name.toLowerCase()} heat`]:[]),mins(q.o.min)].join(', ')+'.';
    else if(st.t){const m=sumOf(q,'t',RX.k)-spent('toast');t=`${sugary()?'Melt the sugar':'Toast it'} for ${m} minutes. Each tap is 2 minutes.`}
    else if(st.l)t='That is caramel! Pour it in the pan, so the custard can sit on top.';
    else if(st.w)t=`Let it rest: ${long(st.w)}.`;
    else if(st.a)t=(at==='cook'&&RX.k&&!/pot|loose/.test(q.o.pan)?(q.o.pan==='coil'?'Roll in the ':'Sprinkle on the '):'Add ')+Object.keys(nd).map(k=>unit(k,nd[k])).join(', ')+'.';
    else{const tr=TK.track(bowl()),g=tr?tr.ids.indexOf(st.m):-1;past=tr&&g>=0&&tr.i>g;t=past?`That went past "${TK.STAGES[st.m]}." Carry on and see what happens, or tap "Bowl" to unmix it.`:`${tapMix?(mortar||byHand()?'Tap':'Mix'):'Hold'} ${{mash:'pound'}[st.v]||(byHand()&&{slow:'stir',fast:'beat'}[st.v])||st.v} until the bar reaches "${TK.STAGES[st.m]}," then ${tapMix?'stop':'let go'}.`}
    done1=gather?!some:!mine&&ahead;
    el.innerHTML=`<h2><button data-x="card" aria-label="See the recipe card for ${q.name}">${q.name}<i>card</i></button></h2><div class="d" role="img" aria-label="Step ${Math.min(RX.k+1,n+1)} of ${n+1}">${[...q.s,0].map((_,i)=>`<i class="${i<RX.k?'x':i===RX.k?'c':''}"></i>`).join('')}</div><p>${t}</p><div class="row">${gather?(some?'<button data-x="grab">Get them for me</button>':'')+(undo&&!trayN()?'<button data-x="undo">Put it back</button>':''):ph==='cook'&&(!st||!mine)?(same(q.o)?'':'<button data-x="set">Set it for me</button>'):st&&mine?`<button data-x="skip">${past?'Carry on':'Skip this step'}</button>`:''}<button data-x="stop">Stop following</button></div>`;
  }
  const miss=!gather&&Object.keys(nd).some(k=>(tray[k]||0)<nd[k]);for(const k in F)$('i-'+k).classList.toggle('need',gather?k in nd:k in nd&&(tray[k]||0)<nd[k]);$('pan').classList.toggle('need',pouring()&&!!miss);{const st=RX?RQ().s[RX.k]||{}:{},on=RX&&TK.stationOf(RQ(),RX.k)===here();$('tb').classList.toggle('need',!!(on&&st.t));$('tc').classList.toggle('need',!!(on&&st.l));for(const b of $('napl').children)b.classList.toggle('need',!!(on&&st.w)&&+b.dataset.n===st.w);$('next').classList.toggle('need',!!RX&&done1);$('go').classList.toggle('need',!!RX&&ph==='cook'&&!RQ().s[RX.k]&&same(RQ().o))}
  // open the right door for the next thing the recipe wants, unless this one still has something to give. Where the shelf swipes, bring it into view
  const L=Object.keys(nd).filter(k=>gather||(tray[k]||0)<nd[k]),nk=(gather||open)&&L[0]||'';if(nk!==needKey||wanted===door&&nk&&!L.some(k=>behind(door,k))){needKey=nk;if(nk&&!L.some(k=>behind(door,k)))openDoor(F[nk].at);const s=$('ing');if(nk&&s.scrollWidth>s.clientWidth+4&&behind(door,nk)){const b=$('i-'+nk);s.scrollTo({left:b.offsetLeft-s.clientWidth/2+b.offsetWidth/2,behavior:calm()?'auto':'smooth'})}}wanted=L.some(k=>behind(door,k))?door:'';doors(ph==='bake'?[]:L);bar();
}
$('rx').onclick=e=>{const x=(e.target.closest('[data-x]')||e.target).dataset.x;if(!x)return;if(x==='card')return card(RX.r);if(x==='undo')return putBack();if(x==='grab'){const w=left();for(const k in w)tray[k]=(tray[k]||0)+w[k];save();say('Everything the recipe asked for. You can still add a sardine.')}if(x==='skip'){RX.k++;RX.mixed=false;say('Skipped. The recipe is pretending not to notice.')}if(x==='set')setO(TK.recipes[RX.r].o);if(x==='stop'){RX=theme=null;way=way.slice(0,Math.max(way.indexOf(here()),0)+1);say('Going off the map. I will hold the map, just in case.')}panel();(RX?$('rx').querySelector('.row button')||$('rx').querySelector('button'):$('rb')).focus({preventScroll:true})};
$('rb').onclick=()=>{letGo();needKey='';show('rl');$('rlo').innerHTML=TK.packs.map(([p,n])=>`<h3>${n}</h3><ol>${TK.recipes.map((q,i)=>(q.pack||'')===p?`<li><button data-q="${i}"><canvas aria-hidden="true"></canvas>${made.includes(q.id)?'✓ ':''}${q.name}</button></li>`:'').join('')}</ol>`).join('');pictures();document.querySelector('#rl button').focus({preventScroll:true})};
$('rc').onclick=()=>{show('gather');panel()};
function stash(){if(trayN()+count())undo={P:JSON.parse(JSON.stringify(P)),tray:{...tray},RX,theme,way:way.slice(),at:pouring()&&ph!=='cook'?here():''}}
function clear(){stash();tray={};P.steps=[];P.o={pan:'cake',heat:'medium',min:30};delete P.deco;way=['gather'];theme=null;drops=[];splat=[];rebuild()}
$('rlo').onclick=e=>{const b=e.target.closest('button');if(b)card(+b.dataset.q)};
// ---- the recipe card: a picture of the finished dish, what goes in it and the steps, all worked out from recipes.js
const looks={},lookOf=i=>{if(!looks[i]){const q=TK.recipes[i],s=new TK.Session();TK.recipeSteps(q).forEach(t=>s.run(t));looks[i]=TK.describe(s,TK.judge(s))}return looks[i]};
function portrait(p,i,open){const[g,w,h]=fitCanvas(p),pz=w/36;D.plate(g,w/2,h-pz*5.4,pz);mini(g,lookOf(i),w/2,h-pz*5.6,w*.6,h-pz*4.4,open)}
function pictures(){let i=0;const L=[...document.querySelectorAll('#rl canvas')],next=()=>{if(ph!=='rl'||i>=L.length)return;portrait(L[i],+L[i].parentNode.dataset.q,false);i++;requestAnimationFrame(next)};requestAnimationFrame(next)}
const PART={'½':.5,'¼':.25},frac=v=>{const w=Math.floor(v),r=v-w;return(w||'')+(r===.25?'¼':r===.5?'½':r===.75?'¾':'')||'0'};
function amount(k,n){ // 2 scoops of "½ cup" is "1 cup"
  const[a,u]=F[k].scoop.split(' '),v=(PART[a]||+a)*n,s=v>1?'s':'';return k==='egg'||k==='banana'?`${v} ${k}${s}`:F[k].dye?`${v} drops ${low(k)}`:k==='white'?`${v} egg white${s}`:k==='sock'?`${v} dirty sock${s}`:k==='oldbanana'?`${v} ${low(k)}${s}`:k==='oldtomato'?`${v} ${low(k)}${v>1?'es':''}`:k==='croc'?`${v} crocodile tear${s}`:k==='skunk'?`${v} skunk spray${s}`:k==='spiders'?`${v} handful${s} of spiders`:k==='tortilla'?`${v} corn tortilla${s}`:k==='tomato'?`${v} tomato${v>1?'es':''}`:k==='garlic'?`${v} clove${s} garlic`:k==='chili'?`${v} jalapeño${s}`:k==='ancho'?`${v} dried ancho chili${s}`:`${frac(v)} ${u}${/^t[bs]/.test(u)?'':s} ${low(k)}`}
const listed=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1],the=(k,n)=>k==='egg'||k==='banana'?k+(n>1?'s':''):k==='white'?'egg whites':low(k);
function cardSteps(q){const L=[],o=q.o,h=TK.heat(o.heat),pot=o.pan==='pot'?'pot':'';let any=false;q.s.forEach((st,i)=>{const at=TK.stationOf(q,i);
    if(st.t)L.push(Object.keys((q.s[i-1]||{}).a||{}).join()==='sugar'?`Melt it in a hot dry pan for ${st.t} minutes, until it turns to caramel.`:`Toast it in a hot pan for ${st.t} minutes.`);
    else if(st.l){L.push('Pour the caramel into the baking pan. It will set hard.');any=false}
    else if(st.w)L.push(st.w===480?'Let it rest overnight.':`Cover it and let it rest for ${long(st.w)}.`);
    else if(st.a){const t=listed(Object.keys(st.a).map(k=>the(k,st.a[k])));L.push(at==='cook'&&any&&!pot?(o.pan==='coil'?`Roll the ${t} up in the dough, then flatten it.`:`Sprinkle the ${t} on top.`):any?`Add the ${t}.`:`Put the ${t} in the ${{toast:'pan',cook:pot||'pan'}[at]||'bowl'}.`);any=true}
    else{const t=o.pan==='loose'?'stir it all together':st.v==='crush'?'crush it in the stone mortar, and stop while it is still chunky':`${TK.byHand({},q)?(st.v==='fast'?'beat it':'stir it'):`mix ${st.v}`} until it is ${{m3:'smooth',g2:'soft and stretchy',t2:'so fluffy that a pinch of it floats in water',c2:'whipped and fluffy',f2:'standing in stiff peaks'}[st.m]||TK.STAGES[st.m].toLowerCase()}`;if(q.s[i-1]&&q.s[i-1].a)L[L.length-1]=L[L.length-1].slice(0,-1)+`, then ${t}.`;else L.push(cap(t)+'.')}});
  if(!o.min)L.push('No cooking needed. It is ready.');
  else L.push(h.tool==='oven'?`Bake it ${HOW[o.pan]} at ${h.heat}°F (${h.name.toLowerCase()}) for ${o.min} minutes.`:o.pan==='loose'?`Toss it in a hot skillet (${h.heat}°F) for ${o.min} minutes.`:h.tool==='griddle'?`Cook it ${HOW[o.pan]} on a ${h.name.toLowerCase()} griddle (${h.heat}°F) for ${o.min} minutes.${o.pan==='pour'?' Do not flip it.':' Flip it halfway.'}`:h.tool==='fryer'?`Fry it ${HOW[o.pan]} in ${h.heat}°F oil for ${o.min} minutes. In a real kitchen, only a grown-up does this part.`:h.tool==='fridge'?`Chill it ${HOW[o.pan]} in the fridge ${o.min===480?'overnight':`for ${long(o.min)}`}.`:q.id==='popcorn'?`Put the lid on and cook it over high heat for ${o.min} minutes. In a real kitchen, a grown-up handles the hot pot.`:o.heat==='p-boil'?`Boil it with the lid off for ${long(o.min)}, until it turns thick. The steam has to get out.`:`${toolAt(o)[1].replace(' it','')} it ${HOW[o.pan]} for ${o.min} minutes.`);
  if(o.wrap)L.push('Fold it into warm corn tortillas, two for each taco.');
  if(q.g)L.push(`Finish it with ${{salt:'a pinch of salt',ghee:'a spoon of ghee',butter:'butter',shiro:'a scoop of shiro stew',cilantro:'cilantro, onion and lime',radish:'radish, onion, lime and dried oregano',chip:'tortilla chips, for scooping',salsa:'salsa',cinsugar:'cinnamon sugar'}[q.g]}.`);return L}
let cardAt=0,cardFrom='';
function card(i){letGo();const q=TK.recipes[i],w={};if(ph!=='rk')cardFrom=ph;cardAt=i;q.s.forEach(s=>{for(const k in s.a||{})w[k]=(w[k]||0)+s.a[k]});show('rk');
  $('rkc').innerHTML=`<div class="top"><div><h2 tabindex="-1">${q.name}</h2>${q.sub?`<p>${q.sub}</p>`:''}</div><canvas role="img" aria-label="The finished dish, cut open"></canvas></div><h3>What you need</h3><ul>${Object.keys(w).map(k=>`<li>${A.tool(k,'aria-hidden="true"')}<span>${amount(k,w[k])}${A.toolOf(k)&&w[k]>1?`<small>${w[k]} scoops</small>`:''}</span></li>`).join('')}${q.o.wrap?`<li>${A.icon('tortilla','aria-hidden="true"')}<span>${q.o.wrap} corn tortillas<small>At the end</small></span></li>`:''}</ul><h3>What to do</h3><ol>${cardSteps(q).map(t=>`<li>${t}</li>`).join('')}</ol>`;
  {const on=RX&&RX.r===i;$('rkg').textContent=on?'Back to cooking':'Cook this';$('rkb').hidden=on&&cardFrom!=='rl'}portrait($('rkc').querySelector('canvas'),i,true);$('rkc').querySelector('h2').focus({preventScroll:true})}
$('rkb').onclick=()=>$('rb').click();
$('rkg').onclick=()=>{if(RX&&RX.r===cardAt){show(cardFrom==='rl'?'gather':cardFrom);panel();return}const had=trayN()+count();clear();mortar=false;RX={r:cardAt,k:0,mixed:false};{const q=theme=RQ();way=TK.pathOf(q);if(!q.o.min)P.o.min=0;else if(TK.heat(q.o.heat).tool!=='oven')P.o=tuned(q.o)}needKey='';show('gather');panel();say(had?'A recipe! I put your other things back on the shelf, so we start with a clean bowl.':'A recipe! I love recipes. You do not have to follow it. But we could.')};
function strayed(){const q=TK.recipes[RX.r],w=sofar(q.s.length),L=[];for(const k in F){const d=(totals[k]||0)-(w[k]||0);if(d)L.push(d>0?`extra ${low(k)}`:totals[k]?`less ${low(k)}`:`no ${low(k)}`)}
  const A=P.o,B=q.o,ta=TK.heat(A.heat).tool,tb=TK.heat(B.heat).tool;if(A.min&&B.min){if(ta!==tb)L.push(TOOL[ta][3]);else{if(A.pan!==B.pan)L.push(HOW[A.pan]);if(A.heat!==B.heat)L.push(`${heat().name.toLowerCase()} heat`)}}if(A.min!==B.min)L.push(!A.min?`no ${TOOL[tb][2]}`:mins(A.min)+` of ${TOOL[ta][2]}`);if(B.wrap&&!A.wrap)L.push('no tortillas');
  const tt=spent('toast')-sumOf(q,'t',99),rr=spent('rest')-sumOf(q,'w',99);if(tt)L.push(tt>0?'more toasting':spent('toast')?'less toasting':'no toasting');if(rr)L.push(rr>0?'a longer rest':spent('rest')?'a shorter rest':'no rest');return L}
// ---- the bowl
// The kitchen has four doors, and every food is behind the one where it is kept at home (`at` in foods.js). "Used lately" is a fifth, once there is something in it.
const DOORS=TK.places.concat([['last','Used lately']]);
$('doors').innerHTML=DOORS.map(d=>`<button id="d-${d[0]}" data-d="${d[0]}">${A.door(d[0],'aria-hidden="true"')}<span>${d[1]}</span><small></small></button>`).join('');
$('ing').innerHTML=Object.keys(F).map(k=>`<div class="i" id="i-${k}"><button data-a="${k}">${A.icon(k,'aria-hidden="true" preserveAspectRatio="xMidYMax"')}<span class="n"><span>${F[k].name.replace('hm','h&shy;m')}</span><em>${F[k].scoop}</em></span><small></small></button></div>`).join('')+'<div class="i" id="gap" aria-hidden="true"></div>';
const behind=(d,k)=>d==='last'?lately.includes(k):F[k].at===d;
function openDoor(d){door=d;$('shelf').dataset.door=d;for(const k in F){const b=$('i-'+k);b.hidden=!behind(d,k);b.style.order=d==='last'?lately.indexOf(k):''}for(const q of DOORS)$('d-'+q[0]).setAttribute('aria-pressed',q[0]===d);$('ing').scrollTo(0,0);board()}
// Every shelf shows its food at one size (--pic), whatever is on it. The fullest shelf decides: the columns that let its
// pictures be biggest. The others get that same size and more elbow room. The gap carries the last board on to the wall.
const MOST=Math.max(...TK.places.map(([d])=>Object.keys(F).filter(k=>F[k].at===d).length));
function board(){const g=$('ing'),gap=$('gap');g.style.gridTemplateColumns=g.style.gridAutoRows=g.style.gridAutoColumns=gap.style.gridColumn='';const W=g.clientWidth,H=g.clientHeight;if(!W||!H)return;
  const c=getComputedStyle(g),i=g.querySelector('.i:not([hidden])'),e=i.querySelector('em'),fs=parseFloat(getComputedStyle(i.firstChild).fontSize),n=Object.keys(F).filter(k=>behind(door,k)).length,row=c.gridAutoFlow==='row';
  const text=Math.ceil(fs*2)+(e.offsetHeight||0)+2,lab=text+parseFloat(getComputedStyle(i).borderBottomWidth)+12,rows=(q,m)=>Math.ceil(q/m),size=m=>Math.min(W/m-8,H/rows(MOST,m)-lab);
  let m,pic;if(row){let best=3;for(let q=4;q<=10&&W/q>fs*5.7;q++)if(size(q)>size(best))best=q;pic=Math.max(36,Math.floor(size(best)));
    // the emptiest look comes from cells much wider or taller than their picture, or from a last board with little on it
    m=best;if(n<MOST){let low=1e9;for(let q=2;q<=best;q++){const r=rows(n,q);if(H/r<pic+lab-1)continue;const v=Math.abs(Math.log(W/q/(H/r)))+(r*q-n)/n*1.1+(r<2&&rows(MOST,best)>1?1:0);if(v<low){low=v;m=q}}}
    g.style.gridTemplateColumns=`repeat(${m},minmax(0,1fr))`;g.style.gridAutoRows=`minmax(${pic+lab}px,1fr)`}
  else{const wide=parseFloat(c.gridAutoColumns);m=2;pic=Math.max(30,Math.floor(Math.min(wide/100*W-8,H/2-lab)));if(rows(n,2)*wide<100)g.style.gridAutoColumns=100/rows(n,2)+'%'}
  $('shelf').style.setProperty('--pic',pic+'px');$('shelf').style.setProperty('--text',text+'px');const left=(m-n%m)%m;gap.hidden=!left;if(row)gap.style.gridColumn='span '+(left||1)}
if(window.ResizeObserver)new ResizeObserver(()=>board()).observe($('shelf'));
addEventListener('resize',()=>{board();if(ph==='deco')requestAnimationFrame(()=>deco.refresh())})
// the little number on a door: how many scoops from behind it are already out
function doors(nd){for(const[d]of DOORS){const b=$('d-'+d);let n=0;for(const k in F)if(d!=='last'&&F[k].at===d)n+=(tray[k]||0)+(totals[k]||0);b.querySelector('small').textContent=n||'';b.classList.toggle('need',d!==door&&d!=='last'&&nd.some(k=>F[k].at===d))}$('d-last').hidden=lately.length<3}
$('doors').onclick=e=>{const b=e.target.closest('button');if(!b)return;openDoor(b.dataset.d);guide()};
const full=k=>(totals[k]||0)+(tray[k]||0)>=8;
const KIND=a=>a==='egg'||a==='white'?'egg':F[a].chunk||a==='butter'?'chunk':F[a].wet?'wet':'dry';
function pour(a,n=1,wait=0){SND.pour(KIND(a),wait);const prev=P.steps[P.steps.length-1];if(prev&&prev.do==='add'&&prev.what===a)prev.n+=n;else P.steps.push({do:'add',what:a,n});
  live.run({do:'add',what:a,n});totals[a]=(totals[a]||0)+n;if(ph==='mix')for(let i=0;i<(A.toolOf(a)?drops.length>3?1:Math.min(2,n):Math.min(3,n));i++)drops.push({img:A.image(a),tool:A.toolOf(a),color:F[a].color,wet:F[a].wet,chunk:F[a].chunk,t:A.toolOf(a)?Math.min(0,...drops.filter(d=>d.tool).map(d=>d.t-.42)):-.18*i-.05*drops.length,x:Math.random()*6-3});else drops=[]}
const quip=(a,n)=>{const m=bowl().m;return m.soda&&m.acid>1&&(a==='soda'||F[a].has.acid)&&m.water>5?'That will fizz as soon as you mix it. Some of the gas will escape.':ph==='cook'&&!(RX&&a in sofar(99))&&!/pot|loose/.test(P.o.pan)?'Added at the last second, and not mixed in. Bold. I will write that down.':TK.dyeTip(a,{...totals,...Object.fromEntries(Object.keys(tray).map(k=>[k,(totals[k]||0)+tray[k]]))})||(n===3?'That is three. Most recipes do not… okay.':n===6?'Six. I am going to sit down for a minute.':RX&&!(a in sofar(99))?`${F[a].name} ${plural(a)?'are':'is'} not in the recipe. ${plural(a)?'They are':'It is'} here now, though.`:TK.pip[a])};
$('ing').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(full(a))return say(tray[a]&&ph!=='gather'?'There is plenty of that waiting on the counter.':'Eight is the limit. The bowl has feelings.');
  if(!pouring()){tray[a]=(tray[a]||0)+1;fresh=a;SND.tap()}else pour(a);if(door!=='last')lately=[a,...lately.filter(k=>k!==a)].slice(0,10);panel();save();b.animate&&!calm()&&b.animate([{transform:'scale(1)'},{transform:'scale(1.14) rotate(-4deg)'},{transform:'scale(1)'}],180);say(quip(a,(totals[a]||0)+(tray[a]||0)))};
$('tray').onclick=e=>{const b=e.target.closest('button');if(!b||ph==='bake')return;
  if(b.dataset.all){const nd=RX?wants():{},K=Object.keys(tray).filter(k=>tray[k]),W=K.filter(k=>nd[k]),L=W.length?W:K;L.forEach((k,i)=>{const n=W.length?Math.min(nd[k],tray[k]):tray[k];pour(k,n,Math.min(i,5)*.22);tray[k]-=n;if(!tray[k])delete tray[k]});say(W.length?'In it goes. Just like the recipe said.':'Everything at once. Efficient. Slightly alarming.');panel();save();return}
  const k=b.dataset.k;if(pouring())pour(k);else SND.back();if(!--tray[k])delete tray[k];panel();save();say(pouring()?quip(k,totals[k]):'Back on the shelf. It understands.')};
$('in').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=b.dataset.r;P.steps=TK.change(P.steps,r,-1);rebuild();tray[r]=(tray[r]||0)+1;if(!count())P.steps=[];panel();save();($('in').querySelector(`[data-r=${r}]`)||$('in').querySelector('button')||$('ix')).focus();say('Out it goes. We will pretend that is how bowls work.')};
function pantry(on){open=on;letGo();needKey='';if(on)$('shead').append($('mb'),$('sx'));else $('head').prepend($('steps'),$('mb'));document.body.classList.toggle('pantry',on);panel();board();(on?$('sx'):$('pan')).focus({preventScroll:true})}
$('pan').onclick=()=>pantry(true);$('sx').onclick=()=>pantry(false);$('bb').onclick=()=>{letGo();$('inb').hidden=false;$('ix').focus({preventScroll:true})};$('ix').onclick=()=>{$('inb').hidden=true;$('bb').focus({preventScroll:true})};
const cyc=(k,list)=>()=>{const v=list();P.o[k]=v[(v.indexOf(P.o[k])+1)%v.length];panel();save();if(k==='heat')say(P.o.heat==='inferno'?'Inferno is a real setting? I thought it was a warning.':P.o.heat==='o-very'?'That is very hot oil. I am going to stand over there.':P.o.heat==='o-cool'?'Cool oil. It has time to sneak in. Let us see.':'Noted. I wrote down the temperature.')};
$('pa').onclick=cyc('pan',()=>TK.pansFor(P.o.heat));$('he').onclick=cyc('heat',()=>heatsOf(heat().tool).map(h=>h.id));$('ti').onclick=cyc('min',timesOf);
const MET={oven:'The oven. Dry heat from every side.',griddle:'The griddle. It heats whatever touches it. I will do the flipping.',pot:'The pot. Water stops at 212°F, so wet food will not brown in there.',steamer:'The steamer. Steam is gentle, and it gets everywhere.',fryer:'Hot oil. This one is for grown-ups in a real kitchen. In here, go ahead.',fridge:'The fridge. 38°F. Cold enough to set things, and not cold enough to freeze them.',freezer:'The freezer. That is the opposite of an oven. Interesting.'};
// another cooker comes with its own shapes, heats and times, so start in the middle of each
$('co').onclick=()=>{const t=COOKERS[(COOKERS.indexOf(heat().tool)+1)%COOKERS.length],H=heatsOf(t),h=H[H.length>>1].id,K=TK.pansFor(h),T=TK.timesFor(h).filter(t=>t);P.o={pan:K.includes(P.o.pan)?P.o.pan:K[0],heat:h,min:T.includes(P.o.min)?P.o.min:T[T.length>>1]};panel();save();say(MET[t])};
// ---- toasting in a dry pan, resting, and the stone mortar. Each is a step in the plan, like mixing
const addMin=(k,min)=>{const p=P.steps[P.steps.length-1];if(p&&p.do===k)p.min+=min;else P.steps.push({do:k,min});live.run({do:k,min})};
$('tb').onclick=()=>{letGo();if(busy)return;if(spent('toast')>=58)return say('It is as toasted as it can get. It is mostly smoke.');addMin('toast',2);const n=spent('toast'),was=live.bowl(),brown=Object.keys(was.toast).length;busy={k:'toast',t:0,for:calm()?.5:1.5};SND.pour('dry');panel();save();
  say(!brown?'It is too wet to toast. It only steamed.':onlySugar()?(n<4?'The sugar is melting around the edges.':n<8?'Caramel! It smells like the best kind of candy.':'That caramel has gone bitter. I can smell it from here.'):n>9?`${n} minutes. It is getting bitter. Black is not a flavor.`:totals.tomato||totals.chili||totals.onion?`${n} minutes. The skins are blistering, and it smells smoky.`:`Toasted for ${n} minutes. It smells warm and nutty.`)};
$('tc').onclick=()=>{if(busy)return;P.steps.push({do:'line'});live.run({do:'line'});SND.pour('wet');panel();save();say('The caramel is on the bottom of the pan. Whatever goes in next will sit on top of it.');if(!$('tc').offsetWidth)$('next').focus({preventScroll:true})};
$('napl').innerHTML=[30,60,120,480,2880].map(n=>`<button class="hold" data-n="${n}">${cap(long(n))}</button>`).join('');
$('napl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.n;if(busy)return;if(spent('rest')+n>4320)return say('Three days is my limit. After that it gets a name.');addMin('rest',n);const m=bowl().m;busy={k:'rest',t:0,for:calm()?.6:2,label:cap(long(n))};drops=[];panel();save();
  say(n>=480&&(m.egg||m.meat||m.cream||totals.milk)?'That sat out for a long time. In a real kitchen, it belongs in the fridge.':m.wild?(n>=1440?'It is bubbling all by itself! Wild yeast has been busy.':'A few tiny bubbles. Wild yeast is slow. It wants days.'):m.yeast?'The yeast had dinner. It got bigger, and it smells like a bakery.':m.wheat?'The dough relaxed. It stopped pulling back. I should try that.':'We waited. It did not seem to mind.')};
$('em').onclick=$('ne').onclick=()=>{letGo();clear();RX=null;SND.wash();show('gather');panel();save();say('Clean bowl. Put in anything you like.');$('pb').focus({preventScroll:true})};
// "Put it back" swaps what you had with what you have now, so nothing is ever lost by pressing it
function putBack(){const u=undo;if(!u)return;letGo();undo=null;stash();P=u.P;tray=u.tray;RX=u.RX;way=u.way;theme=u.theme;needKey='';rebuild();show(count()?stationIs(u.at||bowlAt()):'gather');panel();save();say('There. Like it never happened. I saw nothing.')}
$('pb').onclick=putBack;
$('un').onclick=()=>{letGo();P.steps=P.steps.filter(s=>s.do==='add');splat=[];$('inb').hidden=true;rebuild();panel();save();$('ms').focus();say('Science says you cannot unmix a bowl. I say nobody was looking.')};
$('su').onclick=()=>{letGo();clear();RX=null;const K=Object.keys(F);for(let i=0;i<5;i++)P.steps.push({do:'add',what:K[Math.random()*K.length|0],n:1+(Math.random()*3|0)});{const t=COOKERS[Math.random()*5|0],H=heatsOf(t),h=H[H.length>>1].id,K=TK.pansFor(h),T=TK.timesFor(h);P.o={pan:K[Math.random()*K.length|0],heat:h,min:T[T.length>>1]}}rebuild();join('mix');show(stationIs('mix'));panel();save();say('I closed my eyes and grabbed things. This is on both of us.')};
// ---- mixing: hold a button (touch, mouse, Space or Enter), or tap on and off
const FEEL={m1:'Lumps everywhere. That is what mixing is for.',m2:'A few lumps left. Nearly there.',m3:'Smooth! This is where I would stop. I would stop now.',g1:'It is getting stretchy. Cakes do not like stretchy.',g3:'That is overmixed. It is basically a trampoline.',g2:'Stretchy dough! For bread, that is exactly right.',f0:'Foamy. Big bubbles. Keep going.',f1:'Soft peaks! They flop over at the top.',f2:'Stiff peaks! They stand straight up. Stop. Please stop.',f3:'Overbeaten. It is going grainy and weeping. So am I.',c0:'Bubbles in the cream. Keep going.',c1:'Soft and floppy. Almost whipped.',c2:'Whipped cream! Perfect. Hands off the mixer.',c3:'It is getting grainy. That is a warning sign.',c4:'That is butter. You have made butter.',k1:'Chunky! The juice is coming out. A chip could carry this.',k2:'Saucy. Most of the chunks have given in.',k3:'That is soup now. Very loud soup.',t0:'Heavy. It would sink like a stone.',t1:'Fluffier. Keep going. Air is a real ingredient.',t2:'It floats! I dropped a pinch in water and it bobbed right up.'};
function mixFor(dt){ // whole ticks only, and each one is written into the plan, so replaying it gives the same bowl
  due+=dt;const sp=mortar?(hold===2?'mash':'crush'):hold===2?'fast':'slow';
  while(due>=TK.MIX_TICK){due-=TK.MIX_TICK;live.mixTick(sp);const p=P.steps[P.steps.length-1];if(p&&p.do==='mix'&&p.speed===sp&&p.ticks&&p.ticks<4000)p.ticks++;else P.steps.push({do:'mix',speed:sp,ticks:1})}
  const f=TK.stage(bowl());if(f!==last0){last0=f;if(FEEL[f])say(f==='m3'&&!totals.flour?'Smooth. There is nothing left to break up.':FEEL[f])}bar();
}
function letGo(){if(!hold)return;hold=0;SND.motor(0);due=0;if(RX)RX.mixed=true;$('ms').classList.remove('dn');$('mf').classList.remove('dn');const m=bowl().m;if(m.white&&m.foamCap<1&&m.starch<5&&m.foamy>.25)say('These whites will not go stiff. There is fat in the bowl, and fat pops the bubbles.');panel();save()}
let t0=0,tapOff=0,held=''; // a quick tap still mixes for a moment
const release=()=>{if(tapMix||!hold)return;const t=performance.now()-t0;clearTimeout(tapOff);if(t<250)tapOff=setTimeout(letGo,700-t);else letGo()};
for(const[id,v]of[['ms',1],['mf',2]]){const b=$(id),go=()=>{if(b.disabled||busy||ph!=='mix')return;clearTimeout(tapOff);t0=performance.now();hold=v;$('ms').classList.toggle('dn',v===1);$('mf').classList.toggle('dn',v===2)},flip=()=>{if(hold===v)letGo();else{go();panel()}};
  b.onpointerdown=e=>{if(e.button)return;if(tapMix)return;b.setPointerCapture(e.pointerId);go()};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=b.onkeyup=b.onblur=release;b.oncontextmenu=e=>e.preventDefault();b.onclick=()=>{if(tapMix||input.device()==='pad'||hold===v&&held==='pad'){held=input.device();flip()}};
  b.onkeydown=e=>{if(!tapMix&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)go()}}}
addEventListener('blur',letGo);document.addEventListener('visibilitychange',()=>{if(document.hidden)letGo()});
$('tp').onclick=()=>{letGo();tapMix=!tapMix;panel();save()};
// ---- cooking
function cook(){letGo();frames=[];undo=null;heat().tool==='oven'||cold()?SND.door():SND.pour('dry');const tool=P.o.min?heat().tool:'';S=TK.make(P,s=>{if(s.steps[s.steps.length-1].tool===tool){const d=TK.describe(s);d.t=s.minutes;frames.push(d)}});J=TK.judge(S);look=TK.describe(S,J);at=0;cut=false;
  done=sum();told=false;if(!P.o.min)return bench();show('bake');$('clock').textContent='';panel();$('sk').focus({preventScroll:true})}
$('go').onclick=cook;$('sk').onclick=()=>bench();
// ---- decorating: the dish comes out, and waits on the counter until it is served
function bench(){cut=false;join('deco');show('deco');panel();deco.enter(look);serveSays();$('dy').focus({preventScroll:true});save();if(!told){if(look.smoke)SND.alarm();else SND.ding()}}
const serveSays=()=>{$('dv').textContent=TK.decked(P.deco)||P.o.wrap?'Serve it':'Serve it plain'};
function serve(){deco.leave();look.deco=TK.dress(P);look.stack=TK.stackOf(P,look);reveal()}
$('dv').onclick=serve;
function note(d){
  if(heat().tool==='fridge')return d.form==='jelly'?'It wobbled at me. It is setting.':d.hot>90?'Still warm. The fridge is working on it.':d.hot>55?'It is cooling from the outside in.':'Nice and cold, all the way through.';
  if(cold())return d.frost>.6?'Solid. I tapped it. It tapped back.':d.frost>.1?'Ice crystals. Tiny ones. They look nice.':d.hot<40?'Very chilly. Not frozen yet.':'It is getting cold in here. I like it.';
  {const t=heat().tool,k=at;if(t!=='oven'&&!d.smoke){if(t==='griddle'){if(d.puff>.5)return'It is puffing! That is steam, trying to get out.';if(d.kind==='pour')return k<.4?'Bubbles are popping on top. Each one leaves a hole.':'No flipping this one. The lid steams the top.';if(k>.46&&k<.62&&d.kind!=='loose')return'Flip! Now the other side gets a turn.';return d.brown>1.6?'It is getting very dark where it touches the metal.':d.form==='tossed'?(d.brown>.4?'Hear that sizzle? The outside is browning.':'It is still giving off water. Browning comes after that.'):'The bottom is setting. The top has no idea yet.'}
    if(t==='pot')return d.form==='popcorn'?(d.pop>.7?'That is nearly all of them. The slow ones may never pop.':d.pop>.02?'POP. Pop pop. The water inside turned to steam and burst out.':'Quiet so far. Each kernel has a drop of water inside, and it is heating up.'):d.hot<190?'It is warming up. The bottom gets hot first.':d.grains?(k<.6?'The rice is drinking. Do not lift the lid.':'The water is nearly gone. It is inside the rice now.'):k<.5?'A gentle bubble. It is stuck at 212°F, no matter what I do.':'Everything is getting softer. This is the slow part.';
    if(t==='steamer')return k<.35?'Steam is climbing up around it.':k<.75?'Gentle heat, from every side. Nothing will burn in there.':'It is setting now. I can smell corn.';
    if(t==='fryer')return k<.35?'All those bubbles are water, leaving in a hurry.':d.brown>1.8?'That is getting dark. Oil works fast.':'The steam rushing out keeps the oil from getting in.'}}
  if(!d.smoke&&(totals.mozz||0)+(totals.cheddar||0)>count()*.6)return d.brown>1?'The water is leaving, and the edges are frying in their own fat.':d.hot>130?'It gave up being a shape. That is melting.':'The cheese is thinking about it.';
  if(d.smoke)return'That smell is information. I am writing it down.';if(d.fall>.35)return'It is sinking. Nobody slam a door.';
  const br=Math.max(d.slices[0].brown,d.slices[d.slices.length-1].brown),mid=d.slices[d.slices.length>>1];
  if(d.form==='solid'&&br>1&&mid.set<.5)return'Brown outside, and the middle is still raw. The heat has not made it in yet.';
  if(br>1.9)return'Getting quite dark. I would take it out. I said that out loud, right?';if(d.form==='solid'&&mid.set>.9)return'The middle is firm now. The bubbles are locked in.';
  if(d.over>.2)return'It is climbing out of the pan!';if(look.form==='flan')return d.hot<150?'Slowly, slowly. Eggs do not like to be rushed.':'The eggs are setting. It has started to wobble.';if(d.form==='round')return d.puff>.4?'It is puffing up like a balloon.':'The outside is setting fast. That oven is very hot.';if(d.lift>1.12)return'Bubbles are growing. Up it goes.';if(d.hot>95&&S.food[0].m.fat>30)return'The butter and oils are melting.';return'I am not upset. I am collecting data.'}
const nameOf=(id,items)=>P.o.pan==='muffin'&&TK.muffined(id,items)||TK.variant(id,items)||(W[id]||['Mystery Dish'])[0];
let fixZ=null,wantFix=false; // the smallest fix, looked for quietly while the tasters eat
function reveal(){
  const again=told;told=true;topped=TK.decoFacts(P,look);talk=TK.talkDeco(topped,J.score);if(talk&&talk.bad&&topped.frosting+topped.drizzle+topped.n+topped.layers<2)talk=null;
  const id=J.page,w=W[id],sl=slight(),odd=TK.oddest(totals),plain=!totals.flour&&!totals.egg&&!totals.white;job=fixZ=null;wantFix=false;$('nb').hidden=true;show('res');panel();
  title=(id==='raw'&&plain&&!odd?'Warm Puddle':nameOf(id,totals))+(sl?', '+(sl.cost>=14&&TK.shades[sl.id].b||TK.shades[sl.id].a):'');if(talk)title=talk.title(title,topped);$('ti2').textContent=topped?'Dressed up and ready':!P.o.min?'Straight from the bowl':toolAt(P.o)[4];$('why').textContent=outside();$('say').classList.remove('hush');fresher=!book.includes(id);
  $('cut').hidden=false;res.className='';if(look.stack&&look.stack.n>1)res.dataset.high='';else delete res.dataset.high;$('cut').textContent=(look.loose?'Look inside':OPENER[look.form])||(spoon(look)?'Scoop some out':'Cut it open');cutT=1;acts=[];gOn=false;
  $('nx').hidden=$('fix').hidden=$('rv').hidden=$('was').hidden=true;$('ch').textContent='Change one thing';$('ed').disabled=false;$('ed').textContent='Make it edible';
  $('tas').innerHTML=['s','c','g'].map(k=>`<div class="t wait"><button data-t="${k}" aria-label="What ${WHO[k]} thinks" disabled><span class="f">${A.taster(k,1)}</span><span>${WHO[k]}</span></button><div class="b" role="status"></div></div>`).join('');$('cut').focus({preventScroll:true});
  $('np').hidden=true;if(!book.includes(id))book.push(id);
  const small=JSON.parse(JSON.stringify(look,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v));if(again)kept.shift();kept.unshift(TK.keep(P,J,small));kept=kept.slice(0,12);album[id]={look:small,plan:kept[0].plan};save();
  save();
}
let topped=null,talk=null; // the decorating, in numbers and in words
function redo(){told=false}
// Before the cut, the card only says what you can see from outside, so there is something to guess. The name, and why it
// happened, come after the cut, and Dr. Petra is the one who explains it.
let title='',fresher=false;
const OPENER={muffins:'Split one',tacos:'Take a bite',tamal:'Unwrap it',sticks:'Snap one',mortar:'Dip a spoon in',bowl:'Dig in',popcorn:'Grab a handful',jelly:'Slice it',melt:'Pull it apart',lace:'Snap one'},SEEN={muffins:d=>d.loose?'Three paper cups, filled to the top. Careful when you pick one up.':d.brown>2.6?'Dark tops. How are they doing under there?':d.rise>1.25?'Round tops, peeking over the paper. Fluffy, or full of tunnels?':'Flat little tops. What happened in there?',round:d=>d.puff>.6?'It puffed up like a balloon. What do you think is in there?':d.kind==='pour'?(d.eyes>.4?'It is covered in tiny holes. How did they get there?':'Smooth on top, with hardly any holes. What does that mean?'):d.brown>2.6?'Very dark on the outside. How is the middle doing?':d.brown<.1?'Hardly any color on it. Is it cooked?':'Flat, with brown spots. What does it look like inside?',bowl:d=>d.hot<90&&!d.grains?'A cool bowl of something. What is at the bottom?':d.grains?'Every bowl of rice keeps a secret. Fluffy, or one big clump?':'It is steaming. What do you think sank to the bottom?',mortar:()=>'It smells bright and sharp. Chunky, or runny?',tacos:()=>'Three tacos, standing on their own. Is the meat brown all the way through?',tamal:()=>'They are wrapped up like presents. Light, or heavy?',sticks:()=>'A stack of ridges. Is it crisp outside and soft inside?',balls:()=>'Round and fried. Is the middle done?',flan:()=>'It wobbles when the table moves. Is it smooth inside, or full of holes?',tossed:()=>'It is a pile. What do you think got crispy?',popcorn:d=>d.pop>.6?'It filled the whole bowl. Did every kernel pop?':'That is mostly kernels. What went wrong in there?',jelly:()=>'It wobbles when you breathe on it. What is holding it up?',melt:()=>'It melted into a puddle. Will it stretch?',lace:()=>'Thin, bubbly and brown at the edges. How does it sound?'};
function outside(){const d=look,M=J.M,b=M.brownTop;if(d.stack&&d.stack.n>1)return Math.abs(d.stack.lean)>.09?'It is leaning over to say hello. Will it survive the knife?':'It is very tall. What do you think is holding it up?';if(SEEN[d.form])return SEEN[d.form](d);if(d.form==='swirl')return'White, fluffy and holding very still. How does it feel on a spoon?';if(d.form==='butter')return'That does not look like cream anymore. What happened in there?';if(d.form==='powder')return'A dry little heap. What do you think is under it?';if(D.isGoo(d))return'It is shiny, and it moved. What do you think it is now?';
  if(d.form==='pool')return d.frost>.4?'Frozen flat, with ice on top. How far down does it go?':b>2.6?'Dark, shiny and flat. Is it still liquid?':'Flat and shiny, with no crust. How runny do you think it is?';if(!P.o.min)return'It never got cooked. What do you think it is like inside?';if(d.frost>.4)return'Frosty all over, and it went clunk. Is it frozen all the way through?';if(d.volcano)return'It climbed out of the pan. What do you think is left inside?';
  const tall=M.tall/M.h,color=b<.3?'Pale':b<1.3?'Golden':b<2.6?'Dark brown':'Black';return`${color} on top, ${d.fall>.15?'with a dip in the middle':d.sheet?d.spread>2?'and spread out wide':'and nice and round':tall>1.5?'and puffed up tall':tall>1.25?'and a bit puffed up':'and pretty flat'}. What do you think is inside?`}
const WHO={s:'Dr. Petra Dish',c:'Rupert Crisp',g:'Grandma Dot'};
const fact=()=>{const sl=slight(),plain=!totals.flour&&!totals.egg&&!totals.white,t=(sl?W[sl.id]:W[J.page])[1];return plain?t.replace(/ \(In a real kitchen.*?\)/,''):t};
// a dish that is still good, with one small thing wrong: it keeps its name, and the small thing gets mentioned
const slight=()=>{const f=J.faults.find(i=>TK.shades[i.id]);return TK.good.includes(J.page)&&f&&f.cost>2.5?f:null};
const pick=a=>a[(Math.round(J.M.g)+J.M.m.n*7+P.o.min+P.steps.reduce((q,s)=>q+(s.ticks||0),0))%a.length],shade=f=>pick(TK.shades[f.id].l[TK.shadeOf(f.cost)]);
// what Rupert says: [one line, what else he noticed]
function remarks(){const[t,also]=critic();if(!talk||TK.gross(totals))return[t,also];return talk.bad||J.score>=72?[talk.rupert,t]:[t,also?`${talk.rupert} ${also}`:talk.rupert]}
const heard=[],unheard=(a)=>{const L=a.filter(t=>!heard.includes(t));return pick(L.length?L:a)}; // Rupert tries not to tell the same joke twice in a row
const sweet=[],gran=()=>{const t=pick(TK.grandma.filter(q=>!sweet.includes(q)));sweet.push(t);if(sweet.length>7)sweet.shift();return t}; // Grandma has more than one way to love it
function critic(){const bad=TK.gross(totals);if(bad){const t=unheard(TK.humbug[bad].rupert);heard.push(t);return[t,'']}const id=J.page,own=J.faults.find(f=>TK.pageOf(f.id)===id&&TK.shades[f.id]),sl=slight(),lines=W[id][2].concat(TK.more[id]||[]),used=sl||own,also=J.faults.find(f=>f!==used&&TK.shades[f.id]&&TK.pageOf(f.id)!==id&&f.cost>2.5);
  const lean=!sl&&!own&&TK.good.includes(id)&&P.o.min&&heat().tool==='oven'&&J.M.m.wetFlour?TK.leans(J.M).find(q=>q[1].some(t=>!heard.includes(t))):null,k=Object.keys(totals).filter(q=>TK.noticed[q]&&!(used&&{spicy:'hot',fishy:'sardine',sour:'pickle',mustard:'mustard',cheesy:'puffs',ketchup:'ketchup',leafy:'broccoli',cinnamon:'cinnamon'}[used.id]===q)).sort((a,b)=>(F[b].odd||0)-(F[a].odd||0))[0],saw=k&&!['charcoal','fish','goo'].includes(id)?F[k].dye?TK.dyed[TK.dyeWord(totals)][TK.dyesIn(totals).reduce((n,q)=>n+totals[q],0)>2?1:0]:TK.noticed[k][totals[k]>2?1:0]:'';
  let t=sl?shade(sl):own?shade(own):lean?unheard(lean[1]):'';if(!t)t=unheard(saw&&F[k].odd?lines.concat(saw,saw):lines);heard.push(t);if(heard.length>12)heard.shift();
  return[t+(J.score>=97&&!also&&pick([1,0,0])?' (offers a very serious handshake)':''),also?shade(also):saw&&saw!==t?saw:'']}
// what is different from the dish before it, and what was changed to get there. null when it is a whole new recipe
let before=null;
function changes(){const b=before;if(!b)return null;const D=[],all=new Set([...Object.keys(b.totals),...Object.keys(totals)]);let far=0;for(const k of all){const d=(totals[k]||0)-(b.totals[k]||0);if(d){far++;D.push([k,d,`${d>0?'more':totals[k]?'less':'no'} ${low(k)}`])}}
  if(b.o.pan!==P.o.pan&&TK.heat(b.o.heat).tool===heat().tool)D.push(['',0,heat().tool==='oven'?'a different pan':'a different shape']);if(b.o.heat!==P.o.heat)D.push(['',0,TK.heat(b.o.heat).tool!==heat().tool?TOOL[heat().tool][0].toLowerCase().replace(/^/,'the ').replace('the hot oil','hot oil'):TK.heat(b.o.heat).heat<heat().heat?'more heat':'less heat']);if(b.o.min!==P.o.min)D.push(['',0,P.o.min>b.o.min?'more time':'less time']);const mx=P.steps.reduce((q,s)=>q+(s.ticks||0),0)-b.ticks;if(Math.abs(mx)>4)D.push(['',0,mx>0?'more mixing':'less mixing']);const tt=spent('toast')-b.toast,rr=spent('rest')-b.rest;if(tt)D.push(['',0,tt>0?'more toasting':'less toasting']);if(rr)D.push(['',0,rr>0?'more resting':'less resting']);
  return!D.length||far>3?null:{did:D.slice(0,3),got:TK.compare(J.M,b.M).slice(0,3).map(q=>q[0])}}
const DROP='<svg viewBox="0 0 12 16" aria-hidden="true"><path d="M6 1q9 11 0 14Q-3 12 6 1z"/></svg>';
const sign=t=>/taller/.test(t)?'<i>▲</i>':/shorter|sunken/.test(t)?'<i>▼</i>':/darker/.test(t)?'<i class="sw" style="background:#6b3a1e"></i>':/paler/.test(t)?'<i class="sw" style="background:#f8dfae"></i>':/wetter/.test(t)?`<i class="wet">${DROP}</i>`:/drier/.test(t)?`<i class="dry">${DROP}</i>`:'';
function wasBox(v){ // the last slice, small, with what changed since
  const el=$('was');el.hidden=!v&&!topped;el.className=v?'':'whole';if(!v){ // decorated: keep the whole thing in view, because the slice shows only part of it
    if(!topped)return;el.innerHTML='<figure><canvas role="img" aria-label="How you decorated it"></canvas><figcaption>Before the cut</figcaption></figure>';const[g,w,h]=fitCanvas(el.querySelector('canvas'));return mini(g,look,w/2,h-3,w-6,h-6,false)}
  el.innerHTML=`<figure><canvas role="img" aria-label="Your last one, cut open"></canvas><figcaption>Last time</figcaption></figure><div class="did">${v.did.map(([k,d,t])=>k?`<span aria-label="${t}">${A.icon(k,'aria-hidden="true"')}<b>${d>0?'+':'−'}${Math.abs(d)}</b></span>`:`<span>${t}</span>`).join('')}</div><div class="got">${v.got.length?v.got.map(t=>`<span>${sign(t)}${t}</span>`).join(''):'<span>almost the same</span>'}</div>`;
  const p=el.querySelector('canvas'),[g,w,h]=fitCanvas(p);try{mini(g,before.look,w/2,h-3,w-6,h-6,true)}catch(e){}}
// how the mixing differed from what a good cook would do, in words
function mixWords(){const x=J.M.x,m=J.M.m;return x.foam>1.2?'stopping the mixer at stiff peaks':m.white*1/m.g>.15&&x.foam<.6?'whipping the egg whites to stiff peaks first, before anything else goes in':x.whip>1.2?'stopping the mixer sooner':m.creamy>.5&&x.whip<.7?'whipping the cream longer':x.even<.72?'mixing until it was smooth':'stopping the mixer as soon as it was smooth'}
// the best single change, and it has to be one that fixes the thing in the title. Anything truly bad gets "Make it edible" instead
function mattered(){if(J.score>=88)return'';if(J.score<65)return fixZ?`I found a fix. Press "Make it edible" to see it.`:'I am still testing fixes. Press "Make it edible" and I will hurry.';
  const own=J.faults.find(f=>TK.pageOf(f.id)===J.page)||slight(),odd=TK.oddest(totals),L=TK.why(P).filter(e=>!(e.what===odd&&e.all)),w=L.find(e=>own&&e.fixed.includes(own.id))||L[0];if(!w)return'';
  const t=w.kind==='mixing'?mixWords():w.kind==='time'?(w.plan.o.min?`${toolAt(P.o)[2]} it for ${mins(w.plan.o.min)}${P.o.min?` instead of ${mins(P.o.min)}`:''}`:`not ${toolAt(P.o)[2]} it at all`):w.kind==='heat'?`${w.dir>0||w.plan.o.heat==='inferno'?'a hotter':'a cooler'} ${{oven:'oven',griddle:'griddle',pot:'pot',fryer:'pot of oil'}[heat().tool]||'spot'}, at ${TK.heat(w.plan.o.heat).heat}°F`:w.kind==='pan'?`cooking it ${HOW[w.plan.o.pan]}${/sheet|thin|muffin/.test(w.plan.o.pan)?', because small, thin food cooks faster':''}`:w.kind==='less'?(w.n>=(totals[w.what]||0)?`leaving out the ${low(w.what)}`:`less ${low(w.what)}: ×${totals[w.what]-w.n} instead of ×${totals[w.what]}`):`a bit more ${low(w.what)}: ×${(totals[w.what]||0)+w.n}`;
  return`I tested lots of other versions. The best single fix: ${t}.`}
let gTo=1,gAt=1,gOn=false,notes=null;
// three tasters stand behind the counter. On a wide screen all three talk; on a small one you tap a face to hear it.
const res=$('res');
function hear(k){[...$('tas').children].forEach(t=>{const b=t.firstChild,on=b.dataset.t===k;t.classList.toggle('sel',on);if(on)t.classList.add('heard')});if(k==='g'&&gOn)gAt=1;plate()}
$('tas').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('more'))return notebook();if(acts.length)finish();hear(b.dataset.t)};
// loose, runny and fluffy things get a big spoon. Everything else gets the knife
const spoon=d=>D.FORMS[d.form]?D.FORMS[d.form].open==='spoon':d.form!=='solid'||d.volcano||d.raw>.6&&!d.frost;
const handy=d=>D.FORMS[d.form]&&D.FORMS[d.form].open==='hand'&&!(d.form==='round'&&/thick|coil|batter/.test(d.kind)); // torn, bitten, unwrapped or snapped, with no knife
const kindOf=()=>spoon(look)?'wet':look.frost>.5||['charcoal','brick','candy','burntsugar'].includes(J.name)?'hard':look.sheet||/round|sticks|balls|tacos/.test(look.form)?'crisp':'soft';

// ---- the cut. cutT runs from 0 to 1 over CUT seconds: the knife comes in level, saws down behind the front slice, then that
// slice falls forward and the knife lifts out. acts are the sounds and reactions, in turn: [when, what, 1 if it is only a sound]
const CUT=3.5,OPEN=2.35,CHOP=OPEN/CUT;let cutT=1,acts=[],actT=0;
$('cut').onclick=()=>{if(cut)return;cut=true;cutT=calm()?1:0;actT=0;$('cut').hidden=true;const q=J.score,M=J.M,m=q>=72?2:q>=45?1:0,mine=q>=88?2:q>=55?1:0,face=talk&&(talk.bad||q>=72)?Math.min(talk.mood,Math.max(1,mine)):mine,rose=M.tall/M.h,sl=slight(),v=changes(),[line,also]=remarks(),kind=kindOf();
  const top=talk&&(talk.bad||q>=72&&!v),did=v&&listed(v.did.slice(0,2).map(d=>d[2])),gross=TK.gross(totals),petra=gross?TK.humbug[gross].petra:talk&&(talk.bad||q>=72&&!v)?talk.petra:v&&q>=72?(v.got.length?`${cap(did)} made it ${listed(v.got.slice(0,2))}.`:`${cap(did)} changed almost nothing. Interesting.`):TK.petra[sl?sl.id:J.page]||TK.petra[J.page];
  const eats=q>=92?'every crumb':q>=72?'almost all of it':q>=45?'about half of it':'one polite bite';
  notes={also,v,did,eats,num:`${!P.o.min?'It never got cooked. ':cold()?`The middle got down to ${Math.round(M.coreNow)}°F. `:`The middle reached ${Math.round(M.core)}°F. `}${M.m.water>5?`About ${Math.round(100*M.water)}% of the bowl was water`:'There was almost no water in the bowl'}, and ${!P.o.min?'it stayed that way':heat().tool==='fridge'?'nothing freezes at that temperature':cold()?(M.ice>.9?'it froze solid':M.ice>.1?'it only froze partway':'it did not freeze'):look.form==='pool'?'it never held a shape':rose>1.25?`it rose ${Math.round((rose-1)*100)}%`:rose<.95?'it sank':'it barely rose'}.`,was:before&&v?before.M:null};
  const more='<button class="more">Tell me more</button>',T={s:[petra+' ',m,more],c:[line+' ',face,also?more:''],g:[gross?pick(TK.dizzyGran):talk?talk.grandma:gran(),2,`<canvas id="gp" role="img" aria-label="Grandma ate ${eats}"></canvas>`]},x={dizzy:!!TK.gross(totals),hot:M.m.hot>1,fish:M.m.fish>0,cold:M.ice>.35,shy:q<45};
  [...$('tas').children].forEach(t=>{const k=t.firstChild.dataset.t;t.firstChild.disabled=false;t.lastChild.innerHTML=`<b>${WHO[k]}</b><p>${T[k][0]}</p>${T[k][2]}`});hear('s');res.classList.add('open');gAt=1;gOn=false;gTo=q>=92?0:Math.min(.88,.16+(92-q)/92*.8);
  wasBox(v);before={look,totals:{...totals},o:{...P.o},M:J.M,ticks:P.steps.reduce((a,s)=>a+(s.ticks||0),0),toast:spent('toast'),rest:spent('rest')};
  const bite=document.createElement('canvas');bite.width=120;bite.height=88;try{mini(bite.getContext('2d'),look,60,80,104,70,true)}catch(e){}
  const show1=()=>{$('say').classList.remove('hush');$('ti2').focus({preventScroll:true})};
  acts=kind==='wet'?[[1.1,()=>SND.chop(kind),1]]:handy(look)?[[.7,()=>SND.saw('soft'),1],[1.4,()=>SND.saw('soft',true),1],[2.15,()=>SND.chop(kind),1]]:[[.6,()=>SND.saw(kind),1],[1.05,()=>SND.saw(kind,true),1],[1.5,()=>SND.saw(kind),1],[2.15,()=>SND.chop(kind),1]];acts.push([OPEN+.35,show1]);['s','c','g'].forEach((k,i)=>{const t=$('tas').children[i],f=t.querySelector('.f'),at=CUT+.1+i*1.05;
    acts.push([at,()=>{f.innerHTML=A.taster(k,3);t.classList.add('eat');const b=document.createElement('canvas');b.width=120;b.height=88;b.getContext('2d').drawImage(bite,0,0);b.className='bite';t.firstChild.append(b);SND.chew(kind)}],
      [at+.62,()=>{t.querySelectorAll('.bite').forEach(b=>b.remove());f.innerHTML=A.taster(k,T[k][1],{hot:x.hot&&k==='c',tail:x.fish&&k==='c',cold:x.cold&&k!=='g',shy:x.shy&&k==='g'&&!x.dizzy,dizzy:x.dizzy});f.classList.toggle('still',calm());t.classList.remove('eat','wait');t.classList.add(x.dizzy?'dizzy':k==='g'?(x.shy?'dab':'glad'):['yuck','hmm','glad'][T[k][1]]);x.dizzy?SND.dizzy(k):SND.taster(k,k==='g'?2:T[k][1]);if(x.hot&&k==='c')SND.steam();if(k==='g'){gOn=true;gAt=1}}])});
  acts.push([CUT+3.4,()=>{if(won.length)SND.sticker();else if(q>=95)SND.cheer();if(q<65)seek()}]);acts.sort((a,b)=>a[0]-b[0]);
  $('nx').hidden=false;$('ed').hidden=q>=65;$('ne').textContent='Start over';$('ne').classList.toggle('red',q>=65);$('nx').append($('ed'));if(q>=65)$('nx').append($('ne'));else $('nx').prepend($('ne'));const say2=[];
  const won=TK.dares.filter(d=>d.win(M,J,totals,topped)&&(!dared.includes(d.id)||d.id===dare));if(won.length){won.forEach(d=>dared.includes(d.id)||dared.push(d.id));say2.push(`Dare done: ${won.map(d=>`"${d.name}"`).join(' and ')}`);if(won.some(d=>d.id===dare))dare='';save()}else if(dare)tried=[dare,...TK.nearDare(dare,M,J,totals,topped)];ribbon();
  if(RX){const y=TK.recipes[RX.r],L=strayed(),ok=!L.length&&(q>=72||y.gross);say2.push(L.length?`${y.name}, your version: ${L.join(', ')}.`:ok?`You made ${y.name}, just like the recipe. Now try it again and change one thing.`:`Same ingredients as ${y.name}, but the mixing went its own way.`);if(ok){if(!y.gross)$('ch').textContent='Ruin it on purpose';if(!made.includes(y.id)){made.push(y.id);save()}}RX=null}
  $('rv').hidden=!say2.length;$('rv').textContent=say2.join('. ').replace(/\.\. /g,'. ');
  $('ti2').textContent=title;$('np').hidden=!fresher;const safe=/In a real kitchen, never eat/.test(fact());$('why').textContent=safe?'In a real kitchen, never eat raw flour, eggs or batter.':'';$('say').classList.add('hush');
  plate();if(calm()){show1();acts=acts.filter(a=>!a[2]&&a[1]!==show1).map(a=>[a[0]-CUT+.4,a[1]])}};
$('dish').onclick=()=>{if(cut&&cutT<1)finish()}; // seen it before? A tap skips ahead
function finish(){const L=acts;acts=[];cutT=1;L.forEach(a=>a[2]||a[1]())}
// ---- Dr. Petra's notebook: the numbers, for people who want them
const meter=(n,v,was,a,b)=>`<div class="mt"><b>${n}</b><span>${a}</span><i role="img" aria-label="${n}: ${Math.round(v*100)} out of 100${was===null?'':`. Last time: ${Math.round(was*100)}`}"><u style="width:${Math.round(v*100)}%"></u>${was===null?'':`<s style="left:${Math.round(was*100)}%"></s>`}</i><span>${b}</span></div>`;
function notebook(){const o=notes.was,G=[['Height','flat','tall',M=>cl((M.tall/M.h-.7)/1.3)],['Color','pale','black',M=>cl(M.brown/4.5)],['Water','dry','wet',M=>cl(M.water*(1-M.lost)/.6)]],f=mattered();
  $('nbx').innerHTML=`<p>${fact()}</p>${G.map(([n,a,b,k])=>meter(n,k(J.M),o?k(o):null,a,b)).join('')}${o?'<p class="key"><s></s> is where your last one was.</p>':''}<p>${notes.num}</p>${notes.v?`<p>You tried ${listed(notes.v.did.map(d=>d[2]))}. Next to your last one, this is ${notes.v.got.length?listed(notes.v.got):'almost exactly the same'}.</p>`:''}${f?`<p><b>${f}</b></p>`:''}${talk?`<p><b>On top:</b> ${talk.petra}</p>`:''}${notes.also?`<p><b>Rupert also says:</b> ${notes.also}</p>`:''}<p><b>Grandma ate</b> ${notes.eats}.</p>`;
  $('nb').hidden=false;$('nbc').focus({preventScroll:true})}
$('nbc').onclick=()=>{$('nb').hidden=true;const b=$('tas').querySelector('.sel .more')||$('ti2');b.focus({preventScroll:true})};
function fitCanvas(p){const w=p.clientWidth,h=p.clientHeight,d=Math.min(2,devicePixelRatio||1);if(p.width!==(w*d|0)||p.height!==(h*d|0)){p.width=w*d;p.height=h*d}const g=p.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return[g,w,h]}
function mini(g,d,X,Y,wide,tall,open){const own=D.FORMS[d.form],low=own?d.form==='round'?4:1.6:d.form==='solid'&&d.round&&!d.sheet&&!open?D.RB:0,z=Math.min(wide/(own?25:d.sheet&&d.form!=='swirl'?open?13:33:22),tall/(D.tall(d,open)+2.4+low));D.food(g,{...d,over:0},X,Y-z*(low||(D.isGoo(d)?2:0)),z,open,0,true)}
function plate(){ // what is left on Grandma's plate
  const p=$('gp');if(!p||!p.clientWidth)return;const[g,w,h]=fitCanvas(p),X=w/2,Y=h-28,pz=4.3;D.plate(g,X,Y-3,pz);
  if(gAt<=.02){[[-20,2],[-6,4],[9,1],[24,3]].forEach(q=>{g.fillStyle=D.css(look.top);g.beginPath();g.arc(X+q[0],Y+q[1],2.6,0,7);g.fill();D.ink(g,pz,null)});return}
  const L=88;if(gAt>.98){mini(g,look,X,Y+3,L,h-26,true);return}
  // Her share gone is a row of bites: draw the food apart, ink the bitten edge onto it, then cut away what she ate.
  const o=document.createElement('canvas'),k=p.width/w;o.width=p.width;o.height=p.height;const q=o.getContext('2d');q.scale(k,k);mini(q,look,X,Y+3,L,h-26,true);
  const wide=Math.min(L,21*(h-26)/(D.tall(look,true)+2.4)),r=X-wide/2+wide*gAt,e=new Path2D;e.moveTo(r,-9);for(let y=-9;y<h;y+=17)e.quadraticCurveTo(r-13,y+8.5,r,y+17);
  q.globalCompositeOperation='source-atop';q.strokeStyle='#4a2358';q.lineWidth=3.6;q.lineJoin='round';q.stroke(e);
  e.lineTo(w+20,h+20);e.lineTo(w+20,-9);e.closePath();q.globalCompositeOperation='destination-out';q.fill(e);g.drawImage(o,0,0,w,h);
}
$('ch').onclick=()=>{undo=null;show(stationIs(bowlAt()));panel();say(lastTry()?`Same bowl, mixed the same way. ${tried[2]}`:'Same bowl, mixed the same way. Change one thing and see what happens. That is all science is.')};
// ---- "Make it edible": the search runs in short slices between frames, so nothing freezes
function seek(){if(job||fixZ)return;const mine=job=TK.rescue(P),step=()=>{if(job!==mine)return;if(ph!=='res'){job=null;return}if(!mine.next(wantFix?12:5)){if(wantFix)$('ed').textContent=`Tried ${mine.tried()} fixes…`;return setTimeout(step,wantFix?0:12)}fixZ=mine.best;job=null;if(wantFix)fixed(fixZ)};step()}
$('ed').onclick=()=>{if(acts.length)finish();wantFix=true;if(fixZ)return fixed(fixZ);$('ed').disabled=true;seek()};
function fixed(z){const f=$('fix'),L=[],pics=[],r=TK.totals(z.plan.steps),o=z.plan.o,M=TK.gaugeAll(TK.make(z.plan)),x=J.M.x;wantFix=false;$('ed').textContent='Make it edible';$('ed').disabled=false;
  if(M.foam-x.foam>.3&&M.foamy>.15&&M.m.white)L.push('Whip the egg whites to stiff peaks first, with nothing fatty in the bowl');else if(x.foam>1.2)L.push('Stop whipping at stiff peaks');else if(M.m.wetFlour&&x.even<.72)L.push('Mix until it is smooth');else if(M.m.wetFlour&&x.gluten>.7&&M.gluten<x.gluten)L.push('Stop mixing as soon as it is smooth');
  const food=[];for(const k in F){const a=totals[k]||0,b=r[k]||0;if(a!==b){food.push(b>a?`Add ${unit(k,b-a)}`:b?`Use less ${low(k)}: ×${b} instead of ×${a}`:`Leave out the ${low(k)}`);pics.push(`<li>${A.icon(k,'aria-hidden="true"')}<b class="${b>a?'':'no'}">${b>a?'+':'−'}${Math.abs(b-a)}</b><small>${F[k].name}</small></li>`)}}
  if(o.pan!==P.o.pan)L.push(/sheet|cake|muffin/.test(o.pan)?`Use the ${PAN[o.pan].toLowerCase()}`:`Cook it ${HOW[o.pan]}`);if(o.heat!==P.o.heat)L.push(`Set the heat to ${TK.heat(o.heat).name.toLowerCase()}, ${TK.heat(o.heat).heat}°F`);if(o.min!==P.o.min)L.push(o.min?`Give it ${mins(o.min)}`+(P.o.min?` instead of ${mins(P.o.min)}`:''):'Do not cook it');
  // up to three changes is a fix. More than that is a rescue, and pictures read faster than a long list
  const big=L.length+food.length>3,K=(z.keeps||[z.keep]).filter(k=>k&&r[k]);
  f.innerHTML=`<h2>${!z.ok?'Closest I could get':big?'A rescue mission':'Smallest fix I found'}</h2><p><b>The problem:</b> ${TK.petra[J.page]}</p>${big&&pics.length?`<ul class="pics">${pics.join('')}</ul>`:''}<ul>${(big?L:L.concat(food)).map(t=>`<li>${t}</li>`).join('')}</ul><p>${K.length?`The ${listed(K.map(low))} ${K.length>1||plural(K[0])?'stay':'stays'}. I know better than to argue.`:big?'It can be saved. Everybody stand back.':'Hardly anything has to change.'}</p><div class="row"><button class="red" id="fx">${big?'Send in the rescue':'Make the fixed one'}</button><button id="fn">No thanks</button></div>`;
  f.hidden=false;$('fx').onclick=()=>{const on=P.deco;P=JSON.parse(JSON.stringify(z.plan));if(on)P.deco=on;rebuild();cook()};$('fn').onclick=()=>{f.hidden=true;$('ed').focus({preventScroll:true})};$('fx').focus({preventScroll:true})}
// ---- the sticker album: your own slice is the sticker. Pages nobody has found yet are an outline and a one-word hint
const SHAPE={slab:'M12 62V34Q12 24 24 22Q60 10 96 22Q108 24 108 34V62Q108 70 98 70H22Q12 70 12 62z',puddle:'M10 56Q4 40 26 38Q34 26 58 32Q84 22 96 38Q118 42 108 58Q98 72 60 70Q18 72 10 56z',cookies:'M8 54a24 13 0 1 1 48 0a24 13 0 1 1-48 0zM62 58a24 13 0 1 1 48 0a24 13 0 1 1-48 0zM36 34a24 13 0 1 1 48 0a24 13 0 1 1-48 0z',swirl:'M18 64Q12 50 28 48Q24 36 42 34Q42 20 62 10Q62 22 76 26Q90 32 84 42Q104 46 98 60Q92 72 58 72Q24 72 18 64z',lump:'M14 66L22 34L44 20L76 22L98 38L106 66Q60 76 14 66z'};
function sticker(p,d){ // the picture, with a thick white edge all the way around it
  const[g,w,h]=fitCanvas(p),k=p.width/w,a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=p.width;a.height=b.height=p.height;const q=a.getContext('2d'),e=b.getContext('2d');q.scale(k,k);mini(q,d,w/2,h-9,w-20,h-18,!d.deco);
  e.drawImage(a,0,0);e.globalCompositeOperation='source-in';e.fillStyle='#fff';e.fillRect(0,0,b.width,b.height);g.shadowColor='#4a235855';g.shadowBlur=3*k;g.shadowOffsetY=1.5*k;for(let i=0;i<16;i++){g.drawImage(b,Math.cos(i*.3927)*4.5,Math.sin(i*.3927)*4.5,w,h);g.shadowColor='#0000'}g.drawImage(a,0,0,w,h)}
const PG=Object.keys(W).filter(k=>TK.pageOf(k)===k);
function openBook(id){letGo();home=ph==='res'?'res':'gather';show('bk');$('bh').textContent=`Sticker album: ${book.length} of ${PG.length}`;
  $('al').innerHTML=PG.map(k=>{const got=book.includes(k),q=TK.hints[k]||['?','slab'];return got?`<button data-g="${k}" class="${k===id?'new':''}">${album[k]?'<canvas aria-hidden="true"></canvas>':`<svg viewBox="0 0 120 80" class="had" aria-hidden="true"><path d="${SHAPE[q[1]]}"/></svg>`}<span>${album[k]?nameOf(k,TK.totals(album[k].plan.steps)):W[k][0]}</span></button>`:`<button data-g="${k}" class="no" aria-label="Not found yet. Hint: ${q[0]}"><svg viewBox="0 0 120 80" aria-hidden="true"><path d="${SHAPE[q[1]]}"/></svg><span>${q[0]}?</span></button>`}).join('');
  $('sn').textContent=kept.length?'The last 12. Tap one to put its recipe back in the bowl.':'Nothing here yet. Make something.';$('sf').innerHTML=kept.map((q,i)=>`<button data-k="${i}"><canvas aria-hidden="true"></canvas>${nameOf(q.page,TK.totals(q.plan.steps))}</button>`).join('');
  const jobs=[...$('al').querySelectorAll('canvas')].map(p=>()=>sticker(p,album[p.parentNode.dataset.g].look)).concat([...$('sf').querySelectorAll('canvas')].map((p,i)=>()=>{const[g,w,h]=fitCanvas(p);mini(g,kept[i].look,w/2,h-6,w-8,h-12,false)})),next=()=>{if(ph!=='bk'||!jobs.length)return;try{jobs.shift()()}catch(e){}requestAnimationFrame(next)};
  const n=id&&$('al').querySelector('.new');if(n){n.scrollIntoView({block:'center'});n.focus({preventScroll:true});SND.sticker()}else $('bc').focus({preventScroll:true});next()}
$('bo').onclick=()=>openBook();$('np').onclick=()=>{if(acts.length)finish();openBook(J.page)};
$('al').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.g,got=book.includes(k),q=TK.hints[k]||['?','slab'],a=album[k],f=$('pg');
  f.innerHTML=got?`${a?'<canvas aria-hidden="true"></canvas>':''}<h2>${a?nameOf(k,TK.totals(a.plan.steps)):W[k][0]}</h2><p>${W[k][1]}</p><p><b>Rupert Crisp:</b> ${W[k][2][0]}</p><div class="row">${a?'<button class="red" id="pga">Put it back in the bowl</button>':''}<button id="pgc">Close</button></div>`:`<svg viewBox="0 0 120 80" class="huh" aria-hidden="true"><path d="${SHAPE[q[1]]}"/></svg><h2>Not found yet</h2><p>One word of help: <b>${q[0]}</b>.</p><div class="row"><button id="pgc" class="red">Close</button></div>`;
  f.hidden=false;const p=f.querySelector('canvas');if(p&&a)try{sticker(p,a.look)}catch(e){}$('pgc').onclick=()=>{f.hidden=true;b.focus({preventScroll:true})};if(got&&a)$('pga').onclick=()=>{f.hidden=true;reopen(a.plan)};(($('pga'))||$('pgc')).focus({preventScroll:true})};
function reopen(plan){const p=TK.safePlan(plan);if(!p)return;stash();RX=null;tray={};P=p;theme=null;way=TK.pathFrom(p);rebuild();if(way.length<2)way.push('mix');show(stationIs(bowlAt()));panel();save();say('I remember this one. Everything is back in the bowl, mixed the same way.')}
$('sf').onclick=e=>{const b=e.target.closest('button');if(b)reopen(kept[+b.dataset.k].plan)};
const goHome=()=>{show(home);panel();if(home==='res')plate()};
$('bc').onclick=goHome;
// ---- picture dares: something odd to aim for. No clock and no points, and any dish can win one by accident
const dareLook={};
$('db').onclick=()=>{letGo();home='gather';show('da');$('dal').innerHTML=TK.dares.map(d=>`<li><button data-d="${d.id}" class="${dared.includes(d.id)?'done':''}${d.id===dare?' on':''}"><canvas aria-hidden="true"></canvas><span>${dared.includes(d.id)?'✓ ':''}${d.name}</span></button></li>`).join('');$('dan').hidden=!dare;
  const L=[...$('dal').querySelectorAll('canvas')],next=()=>{const p=L.shift();if(ph!=='da'||!p)return;const d=TK.dares.find(q=>q.id===p.parentNode.dataset.d);if(!dareLook[d.id]){const s=TK.make(d.ex);dareLook[d.id]=TK.describe(s,TK.judge(s));dareLook[d.id].deco=TK.dress(d.ex);dareLook[d.id].stack=TK.stackOf(d.ex,dareLook[d.id])}const[g,w,h]=fitCanvas(p),pz=w/36,over=dareLook[d.id].volcano;try{if(over){D.panBack(g,dareLook[d.id],w/2,h-pz*3,pz);D.food(g,dareLook[d.id],w/2,h-pz*2.4,pz,false,0,true,true);D.pan(g,dareLook[d.id],w/2,h-pz*3,pz)}else{D.plate(g,w/2,h-pz*5.4,pz);mini(g,dareLook[d.id],w/2,h-pz*5.6,w*.6,h-pz*4.4,true)}}catch(e){}requestAnimationFrame(next)};next();$('dal').querySelector('button').focus({preventScroll:true})};
$('dal').onclick=e=>{const b=e.target.closest('button');if(!b)return;const had=trayN()+count();if(b.dataset.d!==dare){if(had)clear();RX=null}dare=b.dataset.d;save();show('gather');panel();say(dareNow().ask+(undo&&had?' We start with a clean bowl.':''))};
$('dan').onclick=()=>{dare='';save();show('gather');panel();say('No dare. Just us and sixty ingredients.')};
$('dac').onclick=()=>{show('gather');panel()};
// ---- settings: the same shared panel as every other game here, plus this kitchen's own switch
$('opl').append(ML.input.settingsPanel({rows:['sound','volume','text','motion','swap']}));
let optFrom=null;
function settings(on){if(on===!$('opt').hidden)return;letGo();paused=on;if(on)optFrom=document.activeElement;$('opt').hidden=!on;for(const n of document.querySelector('main').children)if(n!==$('opt'))n.inert=on;if(on){$('opc').focus({preventScroll:true});$('opt').scrollTop=0}else(optFrom&&optFrom.isConnected&&optFrom!==document.body?optFrom:$('mb')).focus({preventScroll:true})}
$('mb').onclick=()=>settings(true);$('opc').onclick=()=>settings(false);
const FS=document.documentElement;$('fu').hidden=!FS.requestFullscreen;$('fu').onclick=()=>{document.fullscreenElement?document.exitFullscreen():FS.requestFullscreen().catch(()=>{})};
// Add to Home Screen. Only an iPhone or iPad needs the steps (iPads call themselves Macs); other browsers hand us their own install question
const onHome=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;let askHome=null;
$('hs').hidden=onHome||!apple;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();askHome=e;$('hs').hidden=false});addEventListener('appinstalled',()=>{askHome=null;$('hs').hidden=true});
$('hs').onclick=()=>{if(askHome){askHome.prompt();askHome=null;$('hs').hidden=true;return}const p=$('hsp');p.hidden=!p.hidden;$('hs').setAttribute('aria-expanded',!p.hidden);if(!p.hidden)p.scrollIntoView({block:'nearest'})};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.closest('#ing,#tray,.hold')&&!['cut','go','ne','em'].includes(b.id))SND.tap()},true);
// ---- keyboard and controller: arrows or the D-pad move between buttons, Esc or B goes back, P or Start opens Settings
function backOut(){if(!$('opt').hidden)settings(false);else if(!$('fix').hidden)$('fn').click();else if(!$('nb').hidden)$('nbc').click();else if(!$('pg').hidden)$('pgc').click();else if(!$('ask').hidden)$('askx').click();else if(!$('inb').hidden)$('ix').click();else if(ph==='rk')($('rkb').hidden?$('rkg'):$('rkb')).click();else if(ph==='bk')$('bc').click();else if(ph==='da')$('dac').click();else if(ph==='rl')$('rc').click();else if(open)$('sx').click()}
const input=ML.input.create({actions:{left:{keys:['ArrowLeft'],pad:[14],axis:[0,-1]},right:{keys:['ArrowRight'],pad:[15],axis:[0,1]},up:{keys:['ArrowUp'],pad:[12],axis:[1,-1]},down:{keys:['ArrowDown'],pad:[13],axis:[1,1]}},onPauseKey:()=>settings($('opt').hidden),onMenuBack:backOut});
addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){const on=!SET.get().sound;SET.set({sound:on});document.querySelectorAll('[data-set=sound]').forEach(r=>r.checked=String(on)===r.value);say(on?'Sound is on.':'Sound is off. I will hum quietly.')}});
// ---- size: a TV or a big text setting makes the whole kitchen bigger, as far as the screen has room for it
function size1(){zk=0;const w=innerWidth,h=innerHeight,far=w>=1600&&h>=900?Math.min(w/1360,h/800):1,ask=({normal:1,large:1.25,tv:1.6}[SET.get().text]||1)*far,room=w<720&&h>=560?Math.min(w/360,h/640):h<560?Math.min(w/640,h/255):w<1000?Math.min(w/700,h/760):Math.min(w/1000,h/640),z=Math.max(1,Math.min(ask,room)),root=document.documentElement.style;root.setProperty('--z',z.toFixed(3));root.setProperty('--rt',Math.max(1,Math.min(1.25,ask/z)).toFixed(3));document.body.toggleAttribute('data-big',ask/z>1.1)}
addEventListener('resize',size1);SET.onChange(()=>{size1();if(ph==='deco')deco.refresh();if(ph==='res')plate()});
// ---- stage
let sharp=2,slow=0,shown=0; // on a slow device, moving pictures get less sharp. The finished dish never does
function pace(dt){if(!hold&&ph!=='bake'){slow=shown=0;return}slow+=dt;if(++shown===24){if(slow/shown>.031&&sharp>1)sharp-=.5;slow=shown=0}}
function size(){const d=Math.min(ph==='res'?2:sharp,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}c.setTransform(d,0,0,d,0,0);return[w,h]}
const back=document.createElement('canvas');let backKey='';
function room(w,h,kind,Y,o){ // each room is drawn once and kept until something in it changes
  const k=[cv.width,cv.height,kind,Math.round(Y),JSON.stringify(o||0)].join();if(k!==backKey){backKey=k;back.width=cv.width;back.height=cv.height;const b=back.getContext('2d'),s=cv.width/w;b.scale(s,s);N.room(b,w,h,kind,Y,o)}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(back,0,0);c.restore()}
// #work can be zoomed (TV size, large text). Some browsers report zoomed boxes and some don't, so measure which this is
let zk=0;const MAIN=document.querySelector('main'),rect=i=>{const r=$(i).getBoundingClientRect();if(!zk){const m=MAIN.getBoundingClientRect();zk=m.width?cv.clientWidth/m.width:1}const k=zk;return{left:Math.round(r.left*k),top:Math.round(r.top*k),width:Math.round(r.width*k),height:Math.round(r.height*k)}};
let rawKey='',rawLook=null;
function batter(){ // what the pan looks like before it goes in
  const k=sum();if(k!==rawKey){rawKey=k;rawLook=null;if(count()){let f=null;if(P.o.min){const t=heat().tool;TK.make(P,s=>{if(!f&&s.steps[s.steps.length-1].tool===t)f=TK.describe(s)})}rawLook=f||TK.describe(TK.make(P))}}return rawLook}
let dishOf=null;const dishCv=[0,1].map(()=>({cv:document.createElement('canvas'),key:'',of:null}));
function dish(w,h,X,Y,z,d,runny,open,quiet){ // the finished dish is the costly picture, so whole and cut are each drawn once and kept
  const o=dishCv[+open],k=[cv.width,cv.height,X,Y,z,J.page,P.steps.length,P.o.wrap].join();if(k!==o.key||o.of!==look){o.key=k;o.of=look;o.cv.width=cv.width;o.cv.height=cv.height;const b=o.cv.getContext('2d'),s=cv.width/w;b.scale(s,s);
    if((d.sheet&&!open)||runny&&!d.sheet){D.panBack(b,d,X,Y,z);D.food(b,d,X,Y+(d.sheet?0:.6*z),z,open,0,true,true);D.pan(b,d,X,Y,z)}else{D.plate(b,X,Y,z,open?(J.score>=72?'happy':J.score>=45?'sad':'dizzy'):'wow');D.food(b,d,X,foot(Y,z,d),d.sheet?z*1.62:z,open,0,true)}}
  if(quiet)return;c.save();const m=c.getTransform();c.setTransform(1,0,0,1,m.e,0);c.drawImage(o.cv,0,0);c.restore()}
// where the dish goes in its box, and how big. runny food stays in its pan, and cookies stay on their sheet until they are cut
function lay(b,d){const runny=(d.form==='pool'&&!D.isGoo(d))||!!d.volcano||(d.form==='solid'&&d.raw>.6&&!d.frost),open=ph==='res'&&cut&&cutT>=CHOP,onPan=d.sheet&&!open||runny&&!d.sheet,room=ph==='deco'?{...d,deco:{t:[{shape:'candle'}]}}:d,X=Math.round(b.left+b.width/2),z=Math.min(b.width/(onPan&&d.sheet?37:30),b.height/(Math.max(onPan?d.sheet?10:12.6:7,(d.sheet&&open?1.62*D.tall(d,true):D.tall(room)))+(onPan?5.2:8.4)));return{X,Y:Math.round(b.top+b.height-z*(onPan?4:6.8)),z,d,runny,open,onPan}}
const foot=(Y,z,d)=>d.form==='solid'&&d.round&&!d.sheet?Y-D.RISE*z:D.FORMS[d.form]?Y-D.FORMS[d.form].foot*z:Y-(D.isGoo(d)||d.sheet?.9*z:d.form==='butter'||d.form==='powder'?1.3*z:0),ease=t=>{t=cl(t);return t*t*(3-2*t)};
const KNIFE=A.prop('knife'),SCOOP=A.prop('scoop');
function served(w,h,X,Y,z,d,runny,dt){
  if(cut&&cutT<1)cutT=Math.min(1,cutT+dt/CUT);const open=cut&&cutT>=CHOP,wet=spoon(d),T=cutT*CUT,busy=cut&&cutT<1;
  if(busy&&!open&&!d.sheet)dish(w,h,X,Y,z,d,runny,true,true); // drawn ahead of time, so the reveal doesn't stutter
  const tug=busy&&!open&&handy(d)&&T>.5?Math.sin(T*22)*z*.35*ease((T-.5)/1.6):0;c.save();if(tug)c.translate(tug,0);dish(w,h,X,Y,z,d,runny,open);c.restore();if(d.smoke)D.smoke(c,X,Y-D.tall(d,open)*z*.8,z,tick,7);
  if(acts.length){actT+=dt;while(acts.length&&acts[0][0]<=actT)acts.shift()[1]()}
  if(!busy||handy(d))return;const base=foot(Y,z,d),own=D.FORMS[d.form];
  if(wet){ // a big spoon dips in, and lifts out again
    const tall=D.tall(d,false)*z,H=z*17,y=Y-tall+(T<.8?-(1-ease(T/.8))*z*2:T<1.9?ease((T-.8)/1.1)*tall*.8:tall*.8*(1-ease((T-1.9)/.7))),side=T<.8?(1-ease(T/.8))*z*26:ease((T-2.1)/1.2)*w*.8;
    c.save();c.globalAlpha=cl(T*5)*cl((CUT-T)*4);c.translate(X+Math.sin(T*2.6)*z*1.6+side,y);c.rotate(1+.14*Math.sin(T*2.6));if(SCOOP.complete)c.drawImage(SCOOP,-H*.5,-H*.96,H,H*1.076);c.restore();return}
  const back=d.form==='solid'&&!d.sheet?.3:0,S=own?{top:base-own.tall(d,false)*z,hw:9.6,front:new Path2D,line:new Path2D}:D.slab(d,X,d.sheet?Y:base,z,back),k=d.sheet?S.hw/9.6*1.15:1,floor=(d.sheet?Y:base)-back*z*2,sink=ease((T-.6)/1.55),deep=open?1:sink,falling=open&&back;
  // the knife: in from the right under the tasters, level, drawn back and forth, and always behind the slice it is cutting off
  const L=23.5*z*k,s=L/128,lift=T<.6?z*2*(1-ease(T/.6)):0,aside=T<.6?(1-ease(T/.6))*z*24:open?ease((T-OPEN-.2)/.85)*w*.8:0,stroke=T>.6&&T<2.15?Math.sin((T-.6)/1.55*Math.PI*3)*z*1.9*k:0,tilt=(T<.6?.16*(1-ease(T/.6)):open?0:.035*Math.sin((T-.6)*6))*-1;
  c.save();c.globalAlpha=cl(T*5)*cl((CUT-T)*3.5);c.translate(X-12.8*z*k+stroke+aside,S.top+(floor-S.top)*deep-lift);c.rotate(tilt);if(KNIFE.complete)c.drawImage(KNIFE,-8*s,-44*s,218*s,56*s);c.restore();
  const front=(cvs,sy,dy,a)=>{c.save();c.globalAlpha=a;c.translate(0,base+dy);c.scale(1,sy);c.translate(0,-base);c.clip(S.front);const m=cv.width/w;c.drawImage(cvs,0,0,cvs.width/m,cvs.height/m);c.restore()};
  if(own);else if(!open){front(dishCv[0].cv,1,0,1);if(sink>0){c.save();c.strokeStyle=D.INK;c.lineWidth=Math.max(1.5,z*.16);c.lineCap='round';c.globalAlpha=cl(sink*6);c.stroke(S.line);c.restore()}}
  else if(falling){ // the front slice tips toward you and lands with its inside facing up
    const u=ease((T-OPEN)/.8),sy=Math.cos(u*1.92),a=cl((CUT-T)*4);if(sy>.02)front(dishCv[0].cv,sy,u*z*1.2,a);else if(sy<-.02)front(dishCv[1].cv,sy,u*z*1.2,a)}
}
let still='';
function draw(dt){
  const[w,h]=size();if(!w)return;tick+=dt;if(!/mix|toast|rest/.test(ph))still='';
  if(/mix|toast|rest/.test(ph)){
    const b=rect('mid'),hand=byHand(),z=Math.min(b.width/22.6,b.height/20.2),B=TK.describeBowl(bowl()),rest=ph!=='toast'&&!hold&&!drops.length&&!splat.length&&1-lift<.002&&B.fizz<.1?[w,h,cv.width,b.left,b.top,b.width,b.height,sum(),mortar,hand,ph].join():'';
    if(rest&&!busy&&rest===still)return;still=busy?'':rest; // nothing is moving, so keep the last picture
room(w,h,'mix',b.top+b.height*.93-z*4);if(hold){mixFor(dt);if(hand&&!mortar)splat=[];if(mortar){if(beat%(hold===2?20:30)===0)hold===2?SND.chop('hard'):SND.saw('hard',beat%60>0)}else if(hand){if(beat%(hold===2?16:28)===0)SND.saw(hold===2?'crisp':'soft',beat%(hold===2?32:56)>0)}else if(beat%4===0)SND.motor(hold,bowl().mix.gluten*.7)}
    lift+=((hold?0:1)-lift)*Math.min(1,dt*7);spin+=dt*(hold===2?26:hold?9:0);
    c.save();c.translate(b.left,b.top);
    if(busy){busy.t+=dt/busy.for;if(busy.k==='toast')SND.sizzle(.7)}
    if(ph==='toast'){const L=B,q={left:0,top:-b.height*.02,width:b.width,height:b.height},n=spent('toast');N.hob(c,q,{tool:'griddle',heat:'g-med',skillet:true},tick,L.g?{form:'tossed',kind:'loose',seed:7,top:TK.toast(TK.colorOf(bowl().items),Math.min(3,n*(sugary()?.3:.14))),inside:[240,220,180],pieces:L.bits,brown:.5,hot:150,melted:sugary()?Math.min(1,n/3):0}:null,busy?.4:0,calm())}
    else{(ph==='rest'?N.bowl:mortar?N.mortar:hand?N.bowl:D.mixer)(c,b.width,b.height,z,{b:B,hold,lift,spin,tick,drops,splat,dt,calm:calm(),cloth:ph==='rest'});if(busy&&busy.k==='rest')N.clock(c,b.width/2,b.height*.42,Math.min(b.width,b.height)*.3,cl(busy.t),busy.label)}
    c.restore();if(busy&&busy.t>=1){busy=null;panel()}drops=drops.filter(d=>d.t<1);splat=splat.filter(p=>p.t<1).slice(-70);
  }else if(ph==='cook'||ph==='bake'){
    const g=rect('range'),q=rect('win'),o={open:P.o.heat==='p-boil'&&!totals.popcorn,ice:cold()&&!!P.o.min,fridge:heat().tool==='fridge',off:!P.o.min,heat:P.o.heat,tool:heat().tool},hob=!/oven|freezer|fridge/.test(o.tool);room(w,h,'cook',g.top+g.height-14,{...o,heat:'',range:g,win:q});
    let d=batter();if(ph==='bake'){at=Math.min(1,at+dt/(calm()?1.5:7));d=frames[Math.floor(at*(frames.length-1))]||look;if(beat%4===0)SND.sizzle(cold()?1:cl((d.hot-90)/110)*(d.form==='pool'?1:.7),cold())}
    if(hob){const z=N.hob(c,q,o,tick,d,ph==='bake'?at:0,calm());if(ph==='bake'&&d.smoke)D.smoke(c,q.left+q.width/2,q.top+q.height*.5,z,tick,9)}else{const X=q.left+q.width/2,sheet=P.o.pan==='sheet'||P.o.pan==='muffin',z=Math.min(q.width/(sheet?39:32),q.height/(sheet?19:20)),Y=q.top+q.height*.8-z*(sheet?3:1);
    c.save();c.beginPath();c.roundRect(q.left,q.top,q.width,q.height,18);c.clip();N.glow(c,q,o,tick,true);N.rack(c,q,Y+z*(sheet?3.4:1.6));
    const e=d||{form:'pool',sheet,h:0},as=d&&D.FORMS[d.form]&&D.FORMS[d.form].baking,own=d&&D.FORMS[d.form]&&!as,e2=own?{...e,sheet:true}:e;const bare=own&&d.form==='mortar';if(!bare)D.panBack(c,e2,X,Y-(own&&!sheet?z*1.6:0),z);if(d)D.food(c,as?{...d,form:as}:d,X,Y+(d.sheet||own?0:.6*z)-(bare?-.6*z:own?z*2:0),z,false,tick,false,true);if(!bare)D.pan(c,e2,X,Y-(own&&!sheet?z*1.6:0),z);if(ph==='bake'&&d.smoke)D.smoke(c,X,Y-z*6,z,tick,9);c.restore();N.glow(c,q,o,tick,false)}
    if(ph==='bake'){$('clock').textContent=P.o.min>=120?`${(d.t/60).toFixed(1)} of ${P.o.min/60} hours`:`${Math.round(d.t)} of ${P.o.min} minutes`;const n=note(d);if(n&&$('pipt').textContent!==n)say(n);if(at>=1)bench()}
  }else if(ph!=='res'&&ph!=='deco'){const b=ph==='gather'?rect('tray'):{top:h*.72};room(w,h,'gather',b.top-(ph==='gather'?18:0));
  }else if(ph==='res'||ph==='deco'){
    const{X,Y,z,d,runny,open,onPan}=lay(rect(ph==='res'?'dish':'cake'),look);room(w,h,ph,Y-z*(onPan?6:3));
    if(ph==='deco')return deco.draw(c,cv,w,h,dt,(b,f)=>{const y=runny&&!d.sheet||d.sheet?Y+(d.sheet?0:.6*z):foot(Y,z,d);if(b){if(d.sheet||runny){D.panBack(b,f,X,Y,z);D.food(b,f,X,y,z,false,0,true,true);D.pan(b,f,X,Y,z)}else{D.plate(b,X,Y,z,'happy');D.food(b,f,X,y,z,false,0,true)}}return{X,Y:y,z}});
    served(w,h,X,Y,z,d,runny,dt);
    if(gOn&&gAt>gTo&&$('gp')&&$('gp').clientWidth){gAt=Math.max(gTo,gAt-dt*.45);plate()}
  }
}
let last=0,beat=0;function loop(t){beat++;const dt=Math.min(.05,(t-last)/1000);last=t;requestAnimationFrame(loop);if(ph!=='bake'&&!busy||paused)SND.sizzle(0);if(beat%8===0)input.menu(!$('opt').hidden?$('opt'):document.querySelector('.pop:not([hidden])')||(open?$('shelf'):document.querySelector('main')));if(paused)return draw(0);pace(dt);draw(dt)}
const deco=window.DECORATE({plan:()=>P,garnish:()=>theme&&theme.g||(TK.recipes.find(q=>q.makes===J.page&&q.pack)||{}).g||'',stack(s){look.stack=s},fruity:()=>/^(jello|unset|eaten|fruitsalad|jam|bakedfruit|icedrink|snackmix)$/.test(J.page),say,calm,save,fit:fitCanvas,changed(){redo();serveSays();save()},
  // tortillas go around the filling after it is cooked, two for each taco. The dish is judged again, and nothing is cooked twice
  wraps:()=>P.o.min&&P.o.pan==='loose'&&!bowl().m.wraps&&(look.form==='tossed'||P.o.wrap)?P.o.wrap||0:-1,wrap(n){if(n)P.o.wrap=n;else delete P.o.wrap;S.run({do:'wrap',n});J=TK.judge(S);look=TK.describe(S,J);done=sum();return look},wanted:()=>RX&&RQ().o.wrap||0,dessert:()=>TK.isDessert(totals,theme)});
window.KITCHEN={go,here,load(q){clear();P.steps=TK.recipeSteps(q).filter(s=>!/^(pan|cook|flip|wrap)$/.test(s.do)).map(s=>s);P.o={...q.o};way=TK.pathFrom(P);if(way.length<2)way.push('mix');rebuild();show(stationIs(bowlAt()));panel()},cook(p){P=JSON.parse(JSON.stringify(p));RX=theme=null;tray={};way=TK.pathFrom(P);if(P.o.min)way.push('cook');rebuild();panel();cook()},bench,reveal:serve,deco,cut(){$('cut').click();finish();gAt=gTo;plate()},finish,at(v){at=v},state:()=>({even:bowl().mix.even,plan:P,stage:TK.stage(bowl()),want:RX&&(TK.recipes[RX.r].s[RX.k]||{}).m,o:P.o,ph,tray,page:J&&J.page,score:J&&J.score,totals,steps:P.steps})};
const got=store.load();
openDoor('pantry');
if(got.data){const d=got.data,list=v=>Array.isArray(v)?v:[];book=list(d.book).filter(k=>W[k]);seen=list(d.seen).filter(k=>TK.STAGES[k]);made=list(d.made);kept=list(d.kept).filter(k=>k&&k.look&&k.plan).slice(0,12);tapMix=!!d.tapMix;mortar=!!d.mortar;lately=list(d.lately).filter(k=>Object.prototype.hasOwnProperty.call(F,k)).slice(0,10);dared=list(d.dared).filter(k=>TK.dares.some(q=>q.id===k));dare=TK.dares.some(q=>q.id===d.dare)?d.dare:'';if(d.album&&typeof d.album==='object')for(const k in d.album)if(Object.prototype.hasOwnProperty.call(W,k)&&d.album[k]&&d.album[k].look&&TK.safePlan(d.album[k].plan))album[k]=d.album[k];if(d.tray&&typeof d.tray==='object')for(const q in d.tray)if(Object.prototype.hasOwnProperty.call(F,q)&&d.tray[q]>0)tray[q]=Math.min(8,Math.floor(d.tray[q]));P=TK.safePlan(d.plan)||P;kept.forEach(q=>{if(W[q.page]&&!album[q.page])album[q.page]={look:q.look,plan:q.plan}})}
size1();rebuild();if(got.data&&Array.isArray(got.data.way)){const L=got.data.way.filter((k,i,a)=>TK.STATIONS.includes(k)&&a.indexOf(k)===i);if(L[0]==='gather')way=L}else if(count())way=TK.pathFrom(P);if(!RX)way=way.filter(k=>k!=='res'&&k!=='deco');const d=got.data||{},find=id=>TK.recipes.findIndex(q=>q.id===id);if(find(d.theme)>=0)theme=TK.recipes[find(d.theme)];if(d.rx&&find(d.rx.id)>=0&&d.rx.k>=0){RX={r:find(d.rx.id),k:d.rx.k|0,mixed:!!d.rx.mixed};theme=RQ();way=TK.pathOf(theme).concat()}
{const at=way.includes(d.at)&&/toast|mix|crush|rest|cook/.test(d.at)&&(count()||trayN())?d.at:count()?bowlAt():'gather';if(at==='cook'&&!P.o.min)P.o=TK.suits(whole(),all());show(stationIs(at));if(ph!=='gather')join(here())}panel();if(count()&&got.data&&/^(deco|res)$/.test(got.data.out)&&!told){const o=got.data.out;S=TK.make(P);J=TK.judge(S);look=TK.describe(S,J);done=sum();told=true;bench();if(o==='res')serve()}
if(ph==='deco')say('Your dish is right where you left it.');else if(ph!=='res')say(count()?'Your bowl is right where you left it.':'Tap some food to put it on your counter, then press Mix it. If you want a plan, I have a recipe book.');requestAnimationFrame(loop);
})();
