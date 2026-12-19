/* ==========================================================================
   WE LOVE COLD WAR CASINO — GAME
   Files (all in the same folder as index.html):
     rules.js    cards, combos, economy, Cold War bar        (pure logic)
     sprites.js  pixel icons drawn in code
     scene.js    animated menu background
     game.js     this file: screens, reels, UI, sound, effects
   Every animation steps at 15 frames per second (see LOOP below).
   ========================================================================== */
(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SAVE_KEY='wlcw-casino-v2',SET_KEY='wlcw-casino-settings';

/* ============================== LOOP: 15 fps ============================== */
const FPS=15,FRAME=1000/FPS,tickers=new Set();
let loopNext=0,frameNo=0;
/* Fixed 15 fps: a tick is due every 66.7 ms of wall-clock time, whatever the screen refresh rate is
   (60 / 120 / 144 Hz). If the tab was hidden and we fell behind, we resync instead of fast-forwarding. */
function loop(t){
 requestAnimationFrame(loop);
 if(!loopNext){loopNext=t+FRAME;return}
 if(t<loopNext-4)return;
 loopNext+=FRAME;if(t>loopNext+FRAME*3)loopNext=t+FRAME;
 frameNo++;
 tickers.forEach(fn=>fn(frameNo));
}
const addTick=fn=>tickers.add(fn),delTick=fn=>tickers.delete(fn);

/* ============================== SETTINGS / SAVE ============================== */
const store={
 get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
 del(k){try{localStorage.removeItem(k)}catch(e){}}
};
const settings=Object.assign({sound:true,crt:true},store.get(SET_KEY)||{});
const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function saveSettings(){store.set(SET_KEY,settings)}
function loadGame(){
 const s=store.get(SAVE_KEY);if(!s||typeof s!=='object')return null;
 const d=newState(),n=v=>Number.isFinite(v);
 if(n(s.credits))d.credits=Math.max(0,Math.floor(s.credits));
 if(n(s.cash))d.cash=Math.max(0,Math.floor(s.cash));
 if(BET_STEPS.includes(s.bet))d.bet=s.bet;
 if(n(s.bar))d.bar=clamp(s.bar,1,99);
 if(s.support==='KGB'||s.support==='CIA')d.support=s.support;
 if(s.funded&&n(s.funded.KGB)&&n(s.funded.CIA))d.funded={KGB:s.funded.KGB,CIA:s.funded.CIA};
 if(s.score&&n(s.score.KGB)&&n(s.score.CIA))d.score={KGB:s.score.KGB|0,CIA:s.score.CIA|0};
 if(n(s.round))d.round=Math.max(1,s.round|0);
 if(n(s.spins))d.spins=Math.max(0,s.spins|0);
 if(n(s.best))d.best=Math.max(0,s.best|0);
 return d;
}
function saveGame(){if(st)store.set(SAVE_KEY,st)}

/* ============================== AUDIO ============================== */
let audio=null;
function ctx(){
 if(!audio){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;audio=new C()}
 if(audio.state==='suspended')audio.resume();return audio;
}
function tone(freq,dur=.08,type='square',vol=.035,delay=0){
 if(!settings.sound)return;const c=ctx();if(!c)return;
 const o=c.createOscillator(),g=c.createGain(),t0=c.currentTime+delay;
 o.type=type;o.frequency.setValueAtTime(freq,t0);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
 o.connect(g).connect(c.destination);o.start(t0);o.stop(t0+dur);
}
function staticBurst(dur=.14,delay=0){
 if(!settings.sound)return;const c=ctx();if(!c)return;
 const len=Math.max(1,Math.floor(c.sampleRate*dur)),b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(.7-i/len*.6);
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 s.buffer=b;f.type='bandpass';f.frequency.value=1700;g.gain.value=.09;s.connect(f).connect(g).connect(c.destination);s.start(c.currentTime+delay);
}
const sfx={
 click(){tone(240,.05)},
 stop(i){tone(880-i*120,.035,'square',.07);tone(220-i*25,.09,'square',.055,.035);staticBurst(.035,.015)},
 win(){[262,330,392,524].forEach((n,i)=>tone(n,.13,'square',.045,i*.1))},
 big(){[262,330,392,524,660,784,1046].forEach((n,i)=>tone(n,.16,'square',.05,i*.08))},
 lose(){tone(92,.3,'sawtooth',.04);staticBurst(.35)},
 cash(){tone(988,.05,'square',.04);tone(1319,.12,'square',.04,.05)},
 opOk(){tone(330,.06,'square',.045);tone(494,.06,'square',.045,.06);tone(660,.12,'square',.045,.12)},
 opBad(){tone(180,.12,'sawtooth',.05);tone(120,.22,'sawtooth',.05,.1);staticBurst(.2,.05)},
 boom(){[70,55,40].forEach((n,i)=>tone(n,.5,'sawtooth',.12,i*.07));staticBurst(.7)},
 transmit(){staticBurst(.1);tone(110,.05,'sawtooth',.025,.04)},
 menu(){[196,262,330,392].forEach((n,i)=>tone(n,.1,'square',.04,i*.07))}
};

/* ============================== CARD LOADER ==============================
   The PNGs are huge (up to 4500x4579). We load each one ONCE and keep a
   smaller copy in memory for the reels. The files themselves are never touched,
   the picture is the same, phones just do not choke. If shrinking is not
   possible (e.g. opened from file://) the original file is used as it is.    */
const Cards={url:{},done:0,total:SYMBOLS.length,failed:0,ready:false,waiters:[],listeners:[]};
function cardTarget(){const d=Math.min(window.devicePixelRatio||1,2),big=Math.max(innerWidth,innerHeight);return clamp(Math.round(big*d*.4),512,1024)}
function placeholder(sym){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 g.fillStyle='#352879';g.fillRect(0,0,256,256);g.fillStyle='#7c70da';g.fillRect(8,8,240,240);g.fillStyle='#1e1a4f';g.fillRect(16,16,224,224);
 g.fillStyle='#b8b2ff';g.font='24px Koop, monospace';g.textAlign='center';g.fillText('NO PHOTO',128,120);g.font='16px Koop, monospace';g.fillText(sym.name.slice(0,18),128,150);
 return c.toDataURL('image/png');
}
function shrink(img){
 return new Promise(res=>{
  try{
   const w=img.naturalWidth,h=img.naturalHeight,T=cardTarget(),mn=Math.min(w,h),mx=Math.max(w,h);
   let k=mn>T?T/mn:1;if(mx*k>3840)k=3840/mx;
   if(k>=.999)return res(img.src);
   const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
   const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height);
   c.toBlob(b=>res(b?URL.createObjectURL(b):img.src),'image/png');
  }catch(e){res(img.src)}
 });
}
function loadCard(sym){
 return new Promise(res=>{
  const img=new Image();img.decoding='async';
  const fin=url=>{Cards.url[sym.id]=url;Cards.done++;Cards.listeners.forEach(f=>f());res()};
  img.onload=()=>shrink(img).then(fin).catch(()=>fin(img.src));
  img.onerror=()=>{Cards.failed++;fin(placeholder(sym))};
  img.src=sym.file;
 });
}
function loadAllCards(){
 const queue=SYMBOLS.slice();let active=0;
 return new Promise(resolve=>{
  const next=()=>{
   while(active<3&&queue.length){active++;loadCard(queue.shift()).then(()=>{active--;next()})}
   if(!active&&!queue.length){Cards.ready=true;Cards.listeners.forEach(f=>f());Cards.waiters.forEach(f=>f());Cards.waiters=[];resolve()}
  };next();
 });
}
const cardURL=sym=>Cards.url[sym.id]||sym.file;
const whenCards=()=>Cards.ready?Promise.resolve():new Promise(r=>Cards.waiters.push(r));

/* ============================== SCREENS ============================== */
let screen='boot',st=null,spinning=false;
function show(name){
 screen=name;
 ['boot','menu','game'].forEach(n=>{const el=$('#'+n);el.hidden=n!==name});
 document.body.classList.toggle('is-boot',name==='boot');
 if(name==='menu'){menuScene.layout(innerWidth,innerHeight);addTick(menuTick)}else delTick(menuTick);
 if(name==='game'){addTick(gameTick);fitCells();initTicker();updateAll()}else delTick(gameTick);
}

/* ---------- 1. boot ---------- */
const BOOT=[
 '    //// WE LOVE COLD WAR CASINO ////\n\n',
 ' 64K RAM SYSTEM  38911 BASIC BYTES FREE\n\n',
 'READY.\n',
 'LOAD "DOSSIERS",8,1\n\n',
 'SEARCHING FOR DOSSIERS\n',
 'LOADING\n',
 'READY.\n',
 'RUN\n\n',
 'CHANNEL 8 // TOP SECRET 198X\n\n'
];
let bootDone=false,bootTimer=null;
function runBoot(){
 const el=$('#bootText');let line=0,col=0,text='';
 const full=BOOT.join('');
 const finish=()=>{bootDone=true;delTick(typeFn);el.innerHTML=esc(full)+'<span class="blink">PRESS ANY KEY OR TAP TO START</span> <span class="cur blink">_</span>'};
 const typeFn=()=>{
  for(let i=0;i<4;i++){
   if(line>=BOOT.length){finish();return}
   const s=BOOT[line];text+=s[col++];if(col>=s.length){line++;col=0}
  }
  el.textContent=text+'_';
 };
 const go=e=>{
  if(screen!=='boot')return;
  if(e&&e.type==='keydown'&&(e.key==='Tab'||e.key==='Shift'||e.key==='Control'||e.key==='Alt'||e.key==='Meta'))return;
  if(!bootDone){finish();return}
  document.removeEventListener('keydown',go);$('#boot').removeEventListener('pointerdown',go);
  ctx();sfx.menu();show('menu');$('#btnNew').focus({preventScroll:true});
 };
 document.addEventListener('keydown',go);$('#boot').addEventListener('pointerdown',go);
 if(calm)finish();else addTick(typeFn);
}

/* ---------- 2. menu ---------- */
let menuScene=null;
function menuTick(f){menuScene.tick(f)}
function initMenu(){
 menuScene=new Scene($('#sceneCv'));
 const refresh=()=>{
  const ready=Cards.ready;
  $('#loadLine').textContent=ready?(Cards.failed?`${Cards.failed} DOSSIER(S) MISSING`:`${Cards.total} DOSSIERS LOADED`):`LOADING DOSSIERS ${Cards.done}/${Cards.total}`;
  $('#btnNew').disabled=!ready;
  $('#btnContinue').disabled=!ready||!store.get(SAVE_KEY);
  $('#btnNew span').textContent=ready?(confirmNew?'SURE? PRESS AGAIN':'NEW GAME'):'LOADING...';
 };
 let confirmNew=false,confirmTimer=0;
 Cards.listeners.push(refresh);refresh();
 $('#btnNew').onclick=()=>{
  if(store.get(SAVE_KEY)&&!confirmNew){confirmNew=true;refresh();sfx.click();clearTimeout(confirmTimer);confirmTimer=setTimeout(()=>{confirmNew=false;refresh()},3000);return}
  confirmNew=false;clearTimeout(confirmTimer);startGame(true);
 };
 $('#btnContinue').onclick=()=>startGame(false);
 $('#btnHelp').onclick=()=>{sfx.click();openHelp()};
 $('#btnSound').onclick=()=>{settings.sound=!settings.sound;saveSettings();renderSettings();if(settings.sound){tone(440,.06);staticBurst(.08)}};
 $('#btnCrt').onclick=()=>{settings.crt=!settings.crt;saveSettings();renderSettings();sfx.click()};
 window.addEventListener('resize',()=>{if(screen==='menu')menuScene.layout(innerWidth,innerHeight)});
}
function renderSettings(){
 $('#btnSound span').textContent=`SOUND: ${settings.sound?'ON':'OFF'}`;
 $('#btnCrt span').textContent=`CRT: ${settings.crt?'ON':'OFF'}`;
 const sb=$('#soundBtn');sb.querySelector('span').textContent=settings.sound?'ON':'OFF';
 sb.querySelector('.ico').style.backgroundPositionX=settings.sound?'0':'calc(var(--w)*-1*var(--s,2)*1px)';
 document.body.classList.toggle('no-crt',!settings.crt);
}

/* ---------- 3. game ---------- */
async function startGame(fresh){
 await whenCards();
 st=fresh?newState():(loadGame()||newState());
 if(fresh)store.del(SAVE_KEY);
 warShown=st.bar;wireLines=[];
 buildReels();buildOps();buildPay();renderSupport();
 $('#message').textContent='INSERT DOSSIER. PRESS SPIN OR SPACE.';
 show('game');saveGame();sfx.menu();
 logWire(fresh?'CHANNEL OPEN. KGB AND CIA ARE LISTENING.':'CHANNEL RESTORED. WELCOME BACK, COMRADE.',null,true);
}
function backToMenu(){
 if(spinning)return;saveGame();closeHelp();clearFx();
 show('menu');initMenuButtons();
}
function initMenuButtons(){$('#btnContinue').disabled=!Cards.ready||!store.get(SAVE_KEY);$('#btnNew').focus({preventScroll:true})}

/* ---------- reels ---------- */
const reelRefs=[];let cellH=300,current=[0,2,4];
function symbolHTML(s){
 return `<div class="symbol${s.type==='agency'?' agency':''}"><img src="${esc(cardURL(s))}" alt="${esc(s.name)}" draggable="false"><div class="tag">${esc(s.name)}</div></div>`;
}
function buildReels(){
 const reels=$('#reels');reels.innerHTML='';reelRefs.length=0;
 current.forEach((n,i)=>{
  const r=document.createElement('div');r.className='reel';
  r.innerHTML=`<div class="strip">${symbolHTML(SYMBOLS[n])}</div>`;
  reels.appendChild(r);reelRefs.push({el:r,strip:r.firstChild});
 });
 fitCells();
}
function fitCells(){
 const r=reelRefs[0];if(!r||!r.el.clientHeight)return;
 cellH=r.el.clientHeight;$('#game').style.setProperty('--cell',cellH+'px');
}
if(window.ResizeObserver)new ResizeObserver(()=>{if(!spinning)fitCells()}).observe($('#game'));
addEventListener('resize',()=>{if(screen==='game'&&!spinning){fitCells()}resizeFx()});

/** One reel stops every few frames; positions are computed per frame, so the whole spin runs at 15 fps. */
function animateReels(result){
 return new Promise(resolve=>{
  fitCells();
  const plan=reelRefs.map((rl,i)=>{
   const n=9+i*3,seq=[SYMBOLS[result[i]]];
   for(let j=0;j<n;j++)seq.push(SYMBOLS[pick()]);
   seq.push(SYMBOLS[current[i]]);                         // the strip starts on the card already showing
   rl.strip.innerHTML=seq.map(symbolHTML).join('');
   rl.el.classList.add('spinning');
   return{rl,dist:(seq.length-1)*cellH,frames:Math.round((1.05+i*.45)*FPS),k:0,done:false,i};
  });
  plan.forEach(p=>p.rl.strip.style.transform=`translate3d(0,${-p.dist}px,0)`);
  const fn=()=>{
   let all=true;
   plan.forEach(p=>{
    if(p.done)return;p.k++;
    const t=p.k/p.frames,y=p.k>=p.frames?0:-p.dist*Math.pow(1-t,3);
    p.rl.strip.style.transform=`translate3d(0,${Math.round(y)}px,0)`;
    if(p.k>=p.frames){p.done=true;p.rl.el.classList.remove('spinning');sfx.stop(p.i)}else all=false;
   });
   if(all){delTick(fn);resolve()}
  };
  addTick(fn);
 });
}

/* ---------- messages / wire ---------- */
let wireLines=[];
function setMessage(text,cls){const m=$('#message');m.textContent=text;m.className='message'+(cls?' '+cls:'')}
function logWire(text,side,dim,bad){
 wireLines.unshift({text,side,dim,bad});wireLines=wireLines.slice(0,6);renderWire();
}
function renderWire(){
 $('#wire').innerHTML=wireLines.map(l=>`<div class="${l.dim?'dim':l.side==='KGB'?'k':l.side==='CIA'?'c':''}${l.bad?' bad':''}">${esc(l.text)}</div>`).join('');
}

/* ---------- spin ---------- */
async function spin(){
 if(spinning||!st||screen!=='game')return;
 if(st.credits<st.bet){
  const aff=BET_STEPS.filter(b=>b<=st.credits).pop();
  if(aff){st.bet=aff;updateStats();setMessage(`NOT ENOUGH CREDITS. BET LOWERED TO ${aff}.`);sfx.transmit();saveGame()}
  else brokeMessage();
  return;
 }
 spinning=true;ctx();setBusy(true);
 st.credits-=st.bet;st.lastwin=0;updateStats();
 setMessage('TRANSMISSION ACTIVE... SEARCHING FOR AGENTS...');sfx.transmit();
 const r=[pick(),pick(),pick()],e=evaluate(r,st.bet,st.bar);
 await animateReels(r);
 current=r;
 const before={credits:st.credits,cash:st.cash};
 const ev=afterSpin(st,e);
 let msg=e.msg;if(e.bonus>0)msg+=`  +${e.bonus} ${TEAM_NAME[e.perk.team]} BONUS`;
 setMessage(msg,(e.credits||e.cash)?'win':'');
 if(e.credits){reelsWin(e.credits>=st.bet*10);fxCoins(Math.min(70,8+Math.round(e.credits/st.bet*2)));(e.credits>=st.bet*10?sfx.big:sfx.win)()}
 else if(e.cash){sfx.cash();fxCoins(Math.min(14,3+e.cash),true)}
 else sfx.lose();
 bump(e.credits?'#lastwin':null);if(e.cash)bump('.stat.cash');
 processEvents(ev);
 spinning=false;setBusy(false);fitCells();updateAll();saveGame();
 if(st.credits<1)brokeMessage();
}
function brokeMessage(){
 const m=$('#message');m.className='message';
 m.innerHTML=`${esc('OUT OF CREDITS. SELL CASH AT THE CASHIER OR TAKE A NEW DOSSIER.')}<div class="fill"><button class="btn small" id="refillBtn">NEW DOSSIER: +100 CR</button></div>`;
 $('#refillBtn').onclick=()=>{st.credits+=START.credits;st.bet=Math.min(st.bet,5);setMessage('FRESH DOSSIER ISSUED. DO NOT LOSE IT.');sfx.win();updateAll();saveGame()};
}
function setBusy(b){['spinBtn','betDn','betUp'].forEach(id=>$('#'+id).disabled=b);renderOps()}
function bump(sel){if(!sel)return;const el=$(sel).closest('.stat');if(!el)return;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}

/* ---------- win effects ---------- */
let winFrames=0;
function reelsWin(big){
 const reels=$('#reels'),machine=$('.machine');
 reels.classList.add('winner');machine.classList.add('hot');winFrames=0;
 const fn=()=>{
  winFrames++;
  if(!calm)reels.classList.toggle('on-b',Math.floor(winFrames/5)%2===1);   // slow blink: a few per second at most
  if(winFrames>(big?60:36)){reels.classList.remove('winner','on-b');machine.classList.remove('hot');delTick(fn)}
 };
 delTick(reelsWin.fn);reelsWin.fn=fn;addTick(fn);
 if(big&&!calm)doFlash();
}
function doFlash(){const f=$('#flash');f.classList.add('on');let n=0;const fn=()=>{if(++n>=2){f.classList.remove('on');delTick(fn)}};addTick(fn)}

/* ---------- events from rules.js ---------- */
function processEvents(ev){
 ev.forEach(x=>{
  if(x.t==='log')logWire(x.text,x.side,false,x.ok===false);
  if(x.t==='win'){
   const name=TEAM_NAME[x.side==='CIA'?'WEST':'EAST'];
   logWire(`${name} WINS ROUND ${x.round}! PRIZE +${x.prize} CR`,x.side,false);
   banner(`${name} WINS`,x.side);setMessage(`${name} WINS THE COLD WAR (ROUND ${x.round})! ${x.funded?`YOUR FUNDING PAYS +${x.prize} CREDITS.`:'YOU BACKED NOBODY. PRIZE: ONLY THE BASE BONUS.'}`,'win');
   fxCoins(80);sfx.big();if(!calm)doFlash();
  }
 });
}
function banner(text,side){
 const b=document.createElement('div');b.className='boom-label';b.textContent=text;b.style.color=side==='KGB'?'#ff9aa4':'#9fe0ec';
 document.body.appendChild(b);setTimeout(()=>b.remove(),1400);
}

/* ============================== OPS / BAR / UI ============================== */
let warShown=50;
function gameTick(f){
 // 1) Cold War bar slides at 15 fps
 if(Math.abs(warShown-st.bar)>.01){warShown+=clamp(st.bar-warShown,-1.6,1.6);setBar(warShown)}
 // 2) ticker scroll
 tickerX-=3;if(tickerX<-tickerW)tickerX=$('.ticker').clientWidth;
 tickerEl.style.transform=`translateX(${tickerX}px)`;
}
function setBar(v){
 const t=$('#warTrack');t.style.setProperty('--front',String(100-v));t.setAttribute('aria-valuenow',String(Math.round(v)));
}
let tickerX=0,tickerW=0,tickerEl=null;
function initTicker(){
 tickerEl=$('#tickerText');tickerEl.textContent=BROADCASTS.join('   //   ')+'   //   ';
 tickerW=tickerEl.scrollWidth;tickerX=$('.ticker').clientWidth;
}
function updateAll(){updateStats();updateWar();renderOps();updatePay();renderRecord();renderBetButtons();setBar(warShown)}
function updateStats(){
 $('#credits').textContent=st.credits;$('#cash').textContent=st.cash;$('#bet').textContent=st.bet;$('#lastwin').textContent=st.lastwin;
}
function renderBetButtons(){
 const i=BET_STEPS.indexOf(st.bet);
 if(!spinning){$('#betDn').disabled=i<=0;$('#betUp').disabled=i>=BET_STEPS.length-1}
}
function changeBet(d){
 if(spinning)return;const i=BET_STEPS.indexOf(st.bet),j=clamp(i+d,0,BET_STEPS.length-1);
 if(j===i)return;st.bet=BET_STEPS[j];updateStats();renderBetButtons();updatePay();tone(240+j*40,.05);saveGame();
}
function updateWar(){
 const p=perkFor(st.bar),l=Math.round(Math.abs(st.bar-50)),info=$('#warInfo');
 $('#scoreKgb').textContent=st.score.KGB;$('#scoreCia').textContent=st.score.CIA;
 let txt=`ROUND ${st.round} // `,cls='';
 if(!p.team||l===0)txt+='BALANCE OF POWER';
 else{
  const n=TEAM_NAME[p.team];cls=p.team==='WEST'?'lead-cia':'lead-kgb';
  txt+=`${n} LEADS +${l}`;
  if(p.bonus>0)txt+=` // <span class="pulse">+${Math.round(p.bonus*100)}% ON ${p.team==='WEST'?'CIA / NATO / EU':'KGB'} WINS</span>`;
 }
 info.className='war-info '+cls;info.innerHTML=txt;
}
/* operations list */
function buildOps(){
 $('#opsList').innerHTML=OPS.map(o=>`<button class="op" data-op="${o.id}">${Sprites.icon(o.icon,2)}<span class="nm"></span><span class="cost">${Sprites.icon('coin',1,false)}<span>${o.cost}</span></span><span class="fx"></span><span class="rk"></span></button>`).join('');
 $$('#opsList .op').forEach(b=>b.onclick=()=>runOperation(b.dataset.op));
 $('#buyCash').onclick=()=>doExchange('buy');$('#sellCash').onclick=()=>doExchange('sell');
 $('#buyCash').textContent=`${EXCHANGE.buyCredits} CR → ${EXCHANGE.buyCash} CASH`;
 $('#sellCash').textContent=`${EXCHANGE.sellCash} CASH → ${EXCHANGE.sellCredits} CR`;
}
function renderOps(){
 if(!st)return;
 const side=st.support;
 $$('#opsList .op').forEach(b=>{
  const o=OPS.find(x=>x.id===b.dataset.op),cd=st.cds[o.id]||0,poor=st.cash<o.cost;
  b.className='op '+(side==='CIA'?'cia':'kgb')+(cd>0?' cd':'')+(poor?' poor':'');
  b.disabled=spinning||poor||cd>0;
  b.querySelector('.nm').textContent=opName(o,side);
  b.querySelector('.fx').innerHTML=`<b>${side==='CIA'?'→CIA':'←KGB'} +${o.shift}</b>${o.silence?` / ENEMY SILENT ${o.silence}`:''}`;
  b.querySelector('.rk').textContent=cd>0?`WAIT ${cd}`:o.risk?`${Math.round(o.risk*100)}% RISK`:'NO RISK';
  b.title=o.note;
 });
 $('#buyCash').disabled=spinning||st.credits<EXCHANGE.buyCredits;
 $('#sellCash').disabled=spinning||st.cash<EXCHANGE.sellCash;
}
function renderSupport(){
 const kgb=st.support==='KGB';
 $('#supKgb').classList.toggle('on',kgb);$('#supCia').classList.toggle('on',!kgb);
 $('#supKgb').setAttribute('aria-checked',String(kgb));$('#supCia').setAttribute('aria-checked',String(!kgb));
}
function runOperation(id){
 if(spinning)return;
 const ev=doOp(st,id);if(!ev.length)return;
 const o=ev.find(x=>x.t==='op');
 (o&&o.ok?sfx.opOk:sfx.opBad)();
 if(o)setMessage(o.ok?`OPERATION SUCCESS: ${OPS.find(x=>x.id===o.op).name}. THE BAR MOVES.`:'OPERATION BLOWN. THE BAR MOVES THE WRONG WAY.',o.ok?'win':'');
 processEvents(ev);                       // wire lines + a round victory, if this op ended the round
 bump('.stat.cash');updateAll();saveGame();
}
function doExchange(dir){
 if(spinning)return;if(exchange(st,dir)){sfx.cash();bump('.stat.cash');updateAll();saveGame();
  logWire(dir==='buy'?`CASHIER: ${EXCHANGE.buyCredits} CR → ${EXCHANGE.buyCash} CASH`:`CASHIER: ${EXCHANGE.sellCash} CASH → ${EXCHANGE.sellCredits} CR`,null,true)}
 else sfx.opBad();
}
/* pay table */
const fmtX=m=>'×'+(Number.isInteger(m)?m:m.toFixed(1));
function buildPay(){updatePay()}
function updatePay(){
 if(!st)return;
 const jm=SYMBOLS.map(s=>s.mult*JACKPOT_K),jmin=Math.min(...jm),jmax=Math.max(...jm);
 const cashAt=m=>'+'+cashFor(m,st.bet);
 const rows=[
  ['JACKPOT','3 IDENTICAL SYMBOLS',`${fmtX(jmin)}–${jmax}`],
  ['ONE AGENT, THREE FACES','3 DIFFERENT CARDS OF ONE CHARACTER',fmtX(FACES_MULT)],
  ['AGENCY SUMMIT','3 DIFFERENT AGENCY EMBLEMS',fmtX(SUMMIT_MULT)],
  ['RED PHONE','KGB + CIA EMBLEMS TOGETHER',fmtX(PHONE_MULT)],
  ['SECURITY COUNCIL','ONE KGB, ONE CIA, ONE UN SYMBOL',fmtX(COUNCIL_MULT)],
  ['DOUBLE AGENT','2 IDENTICAL SYMBOLS',fmtX(2)]
 ];
 $('#paytable').innerHTML=
  `<div class="pay-h">CREDITS (× BET)</div>`+
  rows.map(r=>`<div class="pay"><span>${r[0]}<small>${r[1]}</small></span><b>${r[2]}</b></div>`).join('')+
  `<div class="pay-h">3 SYMBOLS OF ONE BLOC</div>`+
  Object.values(FACTIONS).map(f=>`<div class="pay"><span>${f.name}</span><b>${fmtX(f.triple)}</b></div>`).join('')+
  `<div class="pay-h">CASH / БАБКИ (BET ${st.bet})</div>`+
  Object.values(FACTIONS).map(f=>`<div class="pay cash"><span>2× ${f.name}</span><b>${cashAt(f.pair)}</b></div>`).join('')+
  `<div class="pay cash"><span>WESTERN ALLIANCE<small>ONE CIA, ONE NATO, ONE EU SYMBOL</small></span><b>${cashAt(ALLIANCE_CASH)}</b></div>`+
  `<div class="pay-h">COLD WAR ADVANTAGE</div>`+
  `<div class="pay"><span>CIA LEADS BY 12 / 26 / 40<small>CIA / NATO / EU CREDIT WINS</small></span><b>+15 / 30 / 50%</b></div>`+
  `<div class="pay"><span>KGB LEADS BY 12 / 26 / 40<small>KGB CREDIT WINS</small></span><b>+30 / 60 / 100%</b></div>`;
}
function renderRecord(){
 $('#record').innerHTML=`<span>SPINS</span><b>${st.spins}</b><span>BEST WIN</span><b>${st.best}</b><span>ROUNDS KGB</span><b>${st.score.KGB}</b><span>ROUNDS CIA</span><b>${st.score.CIA}</b><span>FUNDED KGB</span><b>${st.funded.KGB}</b><span>FUNDED CIA</span><b>${st.funded.CIA}</b>`;
}
/* tabs */
function selectTab(name){
 $$('.tab').forEach(t=>{const on=t.dataset.tab===name;t.classList.toggle('on',on);t.setAttribute('aria-selected',String(on))});
 $$('.tabbody').forEach(b=>b.hidden=b.id!=='tab-'+name);
}
/* dossier + red button */
function dossier(){
 const agents=SYMBOLS.filter(s=>s.type!=='agency'),s=agents[Math.floor(Math.random()*agents.length)];
 $('#brief').innerHTML=`<div class="dos"><div><span class="stamp">ДОСЬЕ</span><p><b>${esc(s.name)}</b><br>BLOC: ${s.side}<br>STATUS: SUSPICIOUSLY PHOTOGENIC<br>RELIABILITY: ${Math.floor(Math.random()*101)}%</p></div><img src="${esc(cardURL(s))}" alt="${esc(s.name)}"></div>`;
 tone(520,.06);
}
function redButton(){
 if(spinning)return;
 sfx.boom();fxBoom();document.body.querySelector('#game').classList.remove('shake');void $('#game').offsetWidth;if(!calm)$('#game').classList.add('shake');
 const b=document.createElement('div');b.className='boom-label';b.textContent='БУМ!';document.body.appendChild(b);setTimeout(()=>b.remove(),1000);
 if(!calm)doFlash();
 setTimeout(()=>{setMessage('ПОЗДРАВЛЯЕМ. ВЫ НАЧАЛИ ТРЕТЬЮ МИРОВУЮ ВОЙНУ. ПРИЗОВ: 0.');sfx.transmit()},500);
}

/* ============================== HELP ============================== */
function openHelp(){
 $('#helpBody').innerHTML=`
 <h3>THE GAME</h3>
 <p>Press <b>SPIN</b> (or Space). Three agents, one payline. Match them for <b>CREDITS</b>.</p>
 <p style="color:#9d97dc">Крутите барабан: три карточки на одной линии выплат.</p>
 <h3>COMBINATIONS</h3>
 <p><b>JACKPOT</b> 3 identical · <b>THREE FACES</b> one character, 3 covers · <b>TRIPLE BLOC</b> · <b>AGENCY SUMMIT</b> · <b>RED PHONE</b> KGB + CIA emblems · <b>SECURITY COUNCIL</b> · <b>DOUBLE AGENT</b>. Open the <b>PAY</b> tab for the numbers.</p>
 <h3>CASH / БАБКИ</h3>
 <p>A second currency. Two symbols of one bloc, or a Western Alliance, pay <b>CASH</b> instead of credits. Cash cannot be bet, it is spent on operations. The cashier swaps 20 credits for 10 cash, or 10 cash for 5 credits.</p>
 <p style="color:#9d97dc">Бабки тратятся на операции. Ставки делаются кредитами.</p>
 <h3>THE COLD WAR BAR</h3>
 <p>The bar shows the front line between the <b>KGB</b> (red) and the <b>CIA</b> (cyan). Pick a side under <b>OPS</b> and fund <b>conventional operations</b>: leaflets, radio, bribes, sabotage, proxy wars, coups. Each one pushes the front your way. Risky ones can backfire. The enemy runs counter-operations too.</p>
 <p>The leader of the bar gets a <b>bonus on its own bloc's credit wins</b>. Push the front all the way to the enemy's end to win the round: the money you funded comes back as a <b>prize</b>.</p>
 <p style="color:#9d97dc">Кто перетянул канат, у того перевес. Деньги, вложенные в победителя, возвращаются призом.</p>
 <h3>KEYS</h3>
 <p><b>SPACE</b> spin · <b>↑ ↓</b> bet · <b>ESC</b> menu. On a phone just tap.</p>`;
 $('#help').hidden=false;$('#helpClose').focus({preventScroll:true});
}
function closeHelp(){$('#help').hidden=true}

/* ============================== FX: coins + explosion ============================== */
const fx={cv:null,g:null,sc:4,parts:[],boom:null,on:false};
function resizeFx(){
 const cv=fx.cv;if(!cv)return;
 fx.sc=Math.max(2,Math.round(Math.min(innerWidth,innerHeight)/230));
 cv.width=Math.ceil(innerWidth/fx.sc);cv.height=Math.ceil(innerHeight/fx.sc);
 fx.g=cv.getContext('2d');fx.g.imageSmoothingEnabled=false;
}
function fxStart(){if(!fx.on){fx.on=true;addTick(fxTick)}}
function clearFx(){fx.parts.length=0;fx.boom=null;if(fx.g)fx.g.clearRect(0,0,fx.cv.width,fx.cv.height);fx.on=false;delTick(fxTick)}
function fxCoins(n,small){
 if(!fx.g)return;if(calm)n=Math.min(n,10);
 const W=fx.cv.width,H=fx.cv.height;
 for(let i=0;i<n;i++)fx.parts.push({x:Math.random()*W,y:-12-Math.random()*H*.6,vx:(Math.random()-.5)*1.6,vy:1+Math.random()*2.2,f:Math.floor(Math.random()*4),s:1});
 fxStart();
}
function fxBoom(){fx.boom={f:0};fxStart()}
function fxTick(){
 const g=fx.g,W=fx.cv.width,H=fx.cv.height;g.clearRect(0,0,W,H);
 let alive=false;
 for(let i=fx.parts.length-1;i>=0;i--){
  const p=fx.parts[i];p.vy+=.28;p.x+=p.vx;p.y+=p.vy;p.f++;
  if(p.y>H+14){fx.parts.splice(i,1);continue}
  alive=true;Sprites.draw(g,'coin',(p.f>>1)&3,p.x,p.y,p.s);
 }
 if(fx.boom){
  const b=fx.boom,fr=Math.floor(b.f/2);
  if(fr<6){alive=true;const s=Math.max(1,Math.floor(Math.min(W,H)/48*.9));Sprites.draw(g,'boom',fr,(W-48*s)/2,(H-48*s)/2,s);b.f++}else fx.boom=null;
 }
 if(!alive&&!fx.boom){fx.on=false;delTick(fxTick);g.clearRect(0,0,W,H)}
}

/* ============================== INPUT ============================== */
function wire(){
 $('#spinBtn').onclick=spin;$('#betUp').onclick=()=>changeBet(1);$('#betDn').onclick=()=>changeBet(-1);
 $('#soundBtn').onclick=()=>{settings.sound=!settings.sound;saveSettings();renderSettings();if(settings.sound){tone(440,.06);staticBurst(.08)}};
 $('#menuBtn').onclick=backToMenu;
 $('#dossierBtn').onclick=dossier;$('#redBtn').onclick=redButton;
 $('#supKgb').onclick=()=>{st.support='KGB';renderSupport();renderOps();tone(300,.05);saveGame()};
 $('#supCia').onclick=()=>{st.support='CIA';renderSupport();renderOps();tone(400,.05);saveGame()};
 $$('.tab').forEach(t=>{t.onclick=()=>{selectTab(t.dataset.tab);tone(360,.04)};
  t.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const ts=$$('.tab'),i=ts.indexOf(t),n=ts[(i+(e.key==='ArrowRight'?1:ts.length-1))%ts.length];n.focus();n.click()}}});
 $('#helpClose').onclick=closeHelp;
 $('#help').addEventListener('pointerdown',e=>{if(e.target.id==='help')closeHelp()});
 addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!$('#help').hidden)closeHelp();else if(screen==='game')backToMenu();return}
  if(!$('#help').hidden)return;
  if(screen==='game'){
   const tag=e.target&&e.target.tagName;
   if(e.code==='Space'){if(tag==='BUTTON'&&e.target.id!=='spinBtn')return;e.preventDefault();if(!e.repeat)spin()}
   else if(e.key==='ArrowUp'&&!e.target.closest('.tabs')){e.preventDefault();changeBet(1)}
   else if(e.key==='ArrowDown'&&!e.target.closest('.tabs')){e.preventDefault();changeBet(-1)}
  }else if(screen==='menu'&&(e.key==='ArrowDown'||e.key==='ArrowUp')){
   const bs=$$('#menu .btn').filter(b=>!b.disabled),i=bs.indexOf(document.activeElement);
   e.preventDefault();bs[(i+(e.key==='ArrowDown'?1:bs.length-1))%bs.length].focus();
  }
 });
 setInterval(()=>{$('#clock').textContent=new Date().toLocaleTimeString('en-GB')},1000);
 document.addEventListener('pointerdown',()=>{if(settings.sound)ctx()},{once:true});
}

/* ============================== START ============================== */
function init(){
 Sprites.install();
 fx.cv=$('#fx');resizeFx();
 renderSettings();
 initMenu();wire();initTicker();
 addEventListener('resize',()=>{if(screen==='game'){tickerW=tickerEl.scrollWidth}});
 requestAnimationFrame(loop);
 loadAllCards();
 const fonts=document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load('16px Koop'),document.fonts.load('40px Agit')]),new Promise(r=>setTimeout(r,1500))]):Promise.resolve();
 fonts.then(()=>{runBoot();initTicker()});
 if(/[?&]debug\b/.test(location.search))window.__wlcw={get st(){return st},show,startGame,spin,Cards,sfx};   // index.html?debug exposes this for testing
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
