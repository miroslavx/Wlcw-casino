/* ==========================================================================
   WE LOVE COLD WAR CASINO — RULES (pure data + logic, no DOM)
   Loaded as a classic script before game.js. Everything here is global.

   * To swap a character photo, change that character's `file` field.
   * `person`  links several cards of the same character (ONE AGENT, THREE FACES).
   * `side`    is the bloc: CIA / KGB / UN / EU / NATO.
   ========================================================================== */

// CHANGE A CHARACTER'S FILE FIELD TO REPLACE THE PHOTO.
const SYMBOLS=[
 {id:'naomi',name:'NAOMI "BLUEBIRD" 01',file:'assets/images/NaomiStigger3.png',side:'CIA',mult:14,person:'naomi'},
 {id:'naomi_radio',name:'NAOMI "BLUEBIRD" 02',file:'assets/images/Naomer.png',side:'CIA',mult:12,person:'naomi'},
 {id:'naomi_lowres',name:'NAOMI "BLUEBIRD" 03',file:'assets/images/Naomichkalowres.png',side:'CIA',mult:11,person:'naomi'},
 {id:'naomi_agit',name:'NAOMI "BLUEBIRD" 04',file:'assets/images/NaomiStiggeAr.png',side:'CIA',mult:13,person:'naomi'},
 {id:'naomi_wide',name:'NAOMI "BLUEBIRD" 05',file:'assets/images/WideNaomi.png',side:'CIA',mult:13,person:'naomi'},
 {id:'sidney',name:'SIDNEY GODFREY',file:'assets/images/sidneyheart4.png',side:'CIA',mult:12,person:'sidney'},
 {id:'valerie',name:'VALERIE "VALKYRIE" 01',file:'assets/images/Valerichka.png',side:'KGB',mult:14,person:'valerie'},
 {id:'valerie_field',name:'VALERIE "VALKYRIE" 02',file:'assets/images/Valerichka2.png',side:'KGB',mult:12,person:'valerie'},
 {id:'valerie_agit',name:'VALERIE "VALKYRIE" 03',file:'assets/images/ValerieStigger.png',side:'KGB',mult:13,person:'valerie'},
 {id:'josie',name:'JOSEPHINE "JOSIE"',file:'assets/images/French_Peekaboo_Josie.png',side:'EU',mult:10,person:'josie'},
 {id:'anne',name:'ANNE MACKENZIE',file:'assets/images/mackenzie-3.png',side:'UN',mult:9,person:'anne'},
 {id:'ingrid',name:'INGRID ANDERSSON',file:'assets/images/ingrid-1.png',side:'UN',mult:9,person:'ingrid'},
 {id:'yvette',name:'YVETTE CASTELNAU 01',file:'assets/images/Yvette3.png',side:'EU',mult:10,person:'yvette'},
 {id:'yvette_field',name:'YVETTE CASTELNAU 02',file:'assets/images/yvet.png',side:'EU',mult:10,person:'yvette'},
 {id:'tara',name:'TARA / MI6 OFFICER',file:'assets/images/tara.png',side:'NATO',mult:15,person:'tara'},
 {id:'cia',name:'CIA',file:'assets/images/Cia.png',side:'CIA',mult:18,type:'agency'},
 {id:'fbi',name:'FBI',file:'assets/images/Fbi.png',side:'CIA',mult:17,type:'agency'},
 {id:'kgb',name:'KGB',file:'assets/images/Kgb.png',side:'KGB',mult:18,type:'agency'},
 {id:'un',name:'UNITED NATIONS',file:'assets/images/UN.png',side:'UN',mult:16,type:'agency'},
 {id:'bureau',name:'DEUXIEME BUREAU',file:'assets/images/2e_Bureau.png',side:'EU',mult:16,type:'agency'},
 {id:'mi6',name:'MI6',file:'assets/images/Mi6.png',side:'NATO',mult:20,type:'agency'},
 {id:'pact',name:'WARSAW PACT',file:'assets/images/WarshawPact.png',side:'KGB',mult:20,type:'agency'},
 {id:'shape',name:'SHAPE',file:'assets/images/SHAPE.png',side:'NATO',mult:19,type:'agency'}
];

const BROADCASTS=[
 'SIGNAL INTERCEPTED',
 'MOSCOW CALLING WASHINGTON',
 'ДОВЕРЯЙ, НО ПРОВЕРЯЙ',
 'THREE AGENTS, ONE NETWORK — JACKPOT',
 'NAOMI: NEVER TRUST A COP IN A RAINCOAT.',
 'NAOMI: THE TRUTH IS NEVER TOLD DURING THE NINE-TO-FIVE HOURS.',
 'NAOMI: THERE IS NO SUCH THING AS PARANOIA. YOUR WORST FEARS CAN COME TRUE AT ANY MOMENT.',
 'SIDNEY: I ACCIDENTALLY DUMPED 500 GALLONS OF LSD IN THE WATER SUPPLY. WHOOPS.',
 'SIDNEY: WHY? FOR NO GOOD REASON!',
 'SIDNEY: FLASH YOUR TEETH IN THE SUN FOR HOT STEEL!',
 'SIDNEY: IT IS LIKE ONE OF MY JAPANESE ANIMES!',
 'VALERIE: ALL IS FAIR IN LOVE AND WAR, ISN’T THAT WHAT THE ROMANTICS SAY?',
 'VALERIE: A GIRL CANNOT READ THAT SORT OF THING WITHOUT HER LIPSTICK.',
 'VALERIE: THIS WOMAN WILL START WORLD WAR THREE.',
 'JOSIE: IT IS THAT RAT CIRCUS OUT THERE. I AM BEGINNING TO ENJOY IT.',
 'JOSIE: EH VOILÀ! THERE IS YOUR MEDAL!',
 'ANNE: THE SECURITY COUNCIL WILL HEAR ABOUT THIS!',
 'ANNE: AIM FOR THE LEGS! FIVE ROUNDS RAPID!',
 'ANNE: I DO NOT HAVE A MORAL PLAN, I AM A CANADIAN.',
 'INGRID: I WATCHED A SLUG CRAWL ALONG THE EDGE OF A STRAIGHT RAZOR.',
 'INGRID: SOME ASSEMBLY REQUIRED.',
 'YVETTE: EN AVANT! FORWARDS! EVERYWHERE, ALL THE WAY!',
 'YVETTE: HOPE IS A MISTAKE. ATTACK AT DAWN.',
 'CHANNEL 8: NO COMMENT FROM THE GENERAL ASSEMBLY',
 'CHANNEL 8: THIS MESSAGE WILL DENY ITSELF IN FIVE SECONDS',
 'KGB AND CIA: BOTH SIDES DENY EVERYTHING. BOTH SIDES TAKE CASH.',
 'CASHIER: BABKI ARE ACCEPTED IN ANY CURRENCY EXCEPT TRUTH.'
];

/* ---- blocs -----------------------------------------------------------------
   triple : credits multiplier for three symbols of the bloc
   pair   : CASH factor for two symbols of the bloc (see cashFor)
   push   : how far a bloc win nudges the KGB<->CIA bar (pair, triple)        */
const FACTIONS={
 CIA:{name:'CIA NETWORK',     short:'CIA', pair:.6, triple:3,  push:[1,3]},
 KGB:{name:'KGB RESIDENTURA', short:'KGB', pair:1,  triple:6,  push:[2,5]},
 UN:{name:'UN PEACEKEEPERS',  short:'UN',  pair:.8, triple:10, push:[1,3]},
 EU:{name:'DEUXIEME BUREAU',  short:'EU',  pair:.8, triple:8,  push:[1,3]},
 NATO:{name:'MI6 / NATO',     short:'NATO',pair:1.2,triple:10, push:[1,3]}
};
/* Which camp a bloc fights for in the Cold War tug-of-war. UN stays neutral. */
const TEAM={KGB:'EAST',CIA:'WEST',NATO:'WEST',EU:'WEST',UN:null};
const TEAM_NAME={EAST:'KGB',WEST:'CIA'};
const PEOPLE={naomi:'NAOMI',sidney:'SIDNEY',valerie:'VALERIE',josie:'JOSIE',anne:'ANNE',ingrid:'INGRID',yvette:'YVETTE',tara:'TARA'};

const JACKPOT_K=4;      // symbol.mult x JACKPOT_K x bet
const FACES_MULT=8;     // three different cards of one character
const SUMMIT_MULT=5;    // three different agency emblems
const COUNCIL_MULT=2;   // KGB + CIA + UN bloc symbol, one each
const PHONE_MULT=6;     // KGB emblem + CIA emblem together
const ALLIANCE_CASH=2;  // CIA + NATO + EU bloc symbol, one each (pays CASH)
const CASH_K=2;         // cash = ceil(mult x sqrt(bet) x CASH_K): fat envelopes for fat bets, but not linearly
function cashFor(mult,bet){return Math.max(1,Math.ceil(mult*Math.sqrt(bet)*CASH_K))}

/* ---- the Cold War bar --------------------------------------------------------
   bar 0 = KGB wins the round, 100 = CIA wins the round, 50 = balance.
   The leading camp gives a payout bonus on its own bloc's credit wins.        */
const BAR_START=50;
const PERK_TIERS={ // minimum |bar-50| : bonus
 WEST:[[40,.5],[26,.3],[12,.15]],
 EAST:[[40,1],[26,.6],[12,.3]]
};
const ENEMY_CHANCE=.15;           // per spin
const PRIZE_BASE=30, PRIZE_RATE=.15; // victory prize = BASE + RATE x cash you funded
const TEAM_PUSH={WEST:.4,EAST:1};  // slot wins nudge the bar; the West has far more symbols, so each push is smaller

/* ---- operations (conventional only: the nukes are not for sale) ------------- */
const OPS=[
 {id:'leaflets',icon:'leaflet', name:'LEAFLET DROP',     cost:6,   shift:3,  risk:0,   back:0,  cd:1, note:'PAPER IS CHEAP. OPINIONS ARE CHEAPER.'},
 {id:'radio',   icon:'radio',   name:'RADIO BROADCAST',  cost:16,  shift:9,  risk:.08, back:4,  cd:2, names:{CIA:'RADIO FREE EUROPE',KGB:'RADIO MOSCOW'}, note:'LOUD ENOUGH TO CROSS A BORDER.'},
 {id:'bribe',   icon:'case',    name:'BRIBE A DIPLOMAT', cost:36,  shift:22, risk:.18, back:9,  cd:3, note:'A BRIEFCASE FULL OF FRIENDSHIP.'},
 {id:'sabotage',icon:'dynamite',name:'SABOTAGE',         cost:50,  shift:14, risk:.22, back:7,  cd:4, silence:5, note:'ENEMY OPERATIONS GO DARK FOR 5 SPINS.'},
 {id:'proxy',   icon:'grenade', name:'PROXY WAR',        cost:80,  shift:36, risk:.3,  back:14, cd:6, note:'SOMEONE ELSE FIGHTS. YOU PAY.'},
 {id:'coup',    icon:'tank',    name:'COUP D\'ETAT',     cost:150, shift:60, risk:.42, back:25, cd:10,names:{CIA:'INSTALL A JUNTA',KGB:'TANKS IN THE CAPITAL'}, note:'EXPENSIVE, LOUD, VERY CONVENTIONAL.'}
];
const OP_BACKFIRE=['AGENT EXPOSED IN GENEVA!','THE PAPERS GOT THE STORY!','DOUBLE AGENT SOLD YOU OUT!','CUSTOMS FOUND THE BRIEFCASE!','THE MOLE WAS A MOLE.'];

/* ---- cashier -------------------------------------------------------------- */
const EXCHANGE={buyCredits:20,buyCash:10,sellCash:10,sellCredits:5}; // 20 CR -> 10 $, 10 $ -> 5 CR
const BET_STEPS=[1,2,5,10,20,50];
const START={credits:100,cash:12,bet:5};

/* ---- helpers ------------------------------------------------------------- */
function teamOf(side){return TEAM[side]||null}
function lean(bar){return bar-50}
/** Which camp currently leads and how big the payout bonus is. */
function perkFor(bar){
 const l=lean(bar),team=l>0?'WEST':l<0?'EAST':null;
 if(!team)return{team:null,bonus:0,tier:0};
 const t=PERK_TIERS[team],a=Math.abs(l);
 for(let i=0;i<t.length;i++)if(a>=t[i][0])return{team,bonus:t[i][1],tier:3-i};
 return{team,bonus:0,tier:0};
}
function pick(rnd=Math.random){return Math.floor(rnd()*SYMBOLS.length)}

/** Describe a spin result (r = three symbol indices) as a list of combos.
    kind 'credits' pays chips, kind 'cash' pays BABKI. `side` = bloc of the win. */
function matchCombos(r,bet){
 const s=r.map(i=>SYMBOLS[i]),out=[];
 const same3=r[0]===r[1]&&r[1]===r[2];
 const countBy=k=>{const m={};s.forEach(x=>{const v=x[k];if(v)m[v]=(m[v]||0)+1});return m};
 const sides=countBy('side'),people=countBy('person');
 const sideN=name=>sides[name]||0;
 // 1. three identical symbols
 if(same3)out.push({id:'jackpot',kind:'credits',mult:s[0].mult*JACKPOT_K,side:s[0].side,push:6,
   msg:`JACKPOT: ${s[0].name} — NETWORK EXPOSED!`});
 // 2. three different covers of one character
 const person=Object.keys(people).find(p=>people[p]===3);
 if(person&&!same3)out.push({id:'faces',kind:'credits',mult:FACES_MULT,side:s[0].side,push:4,
   msg:`ONE AGENT, THREE FACES: ${PEOPLE[person]} HAS MANY COVERS!`});
 // 3. three symbols of one bloc
 const bloc3=Object.keys(sides).find(k=>sides[k]===3);
 if(bloc3&&!same3){const f=FACTIONS[bloc3];out.push({id:'triple',kind:'credits',mult:f.triple,side:bloc3,push:f.push[1],
   msg:`TRIPLE COMBINATION: ${f.name}!`})}
 // 4. three different agency emblems
 if(s.every(x=>x.type==='agency')&&new Set(r).size===3)out.push({id:'summit',kind:'credits',mult:SUMMIT_MULT,side:null,push:0,center:3,
   msg:'AGENCY SUMMIT: THREE SERVICES, ONE TABLE!'});
 // 5. KGB-bloc + CIA-bloc + UN-bloc symbol
 if(sideN('KGB')===1&&sideN('CIA')===1&&sideN('UN')===1)out.push({id:'council',kind:'credits',mult:COUNCIL_MULT,side:null,push:0,center:4,
   msg:'SECURITY COUNCIL: EAST, WEST AND THE BLUE HELMETS.'});
 // 6. KGB emblem and CIA emblem on the same spin
 if(r.includes(SYMBOLS.findIndex(x=>x.id==='kgb'))&&r.includes(SYMBOLS.findIndex(x=>x.id==='cia')))
   out.push({id:'phone',kind:'credits',mult:PHONE_MULT,side:null,push:0,center:5,
   msg:'RED PHONE: MOSCOW CALLING WASHINGTON!'});
 // 7. exactly two identical symbols
 if(!same3){const dup=r.find(x=>r.filter(y=>y===x).length===2);
  if(dup!==undefined){const d=SYMBOLS[dup];out.push({id:'double',kind:'credits',mult:2,side:d.side,push:1,
   msg:`DOUBLE AGENT: ${d.name} / ${FACTIONS[d.side].name}.`})}}
 // 8. two symbols of one bloc -> CASH
 const bloc2=Object.keys(sides).find(k=>sides[k]===2);
 if(bloc2){const f=FACTIONS[bloc2];out.push({id:'pair',kind:'cash',mult:f.pair,side:bloc2,push:f.push[0],
   msg:`DOUBLE NETWORK: ${f.name}!`})}
 // 9. one symbol each from CIA, NATO and EU -> CASH
 if(sideN('CIA')===1&&sideN('NATO')===1&&sideN('EU')===1)out.push({id:'alliance',kind:'cash',mult:ALLIANCE_CASH,side:null,push:3,team:'WEST',
   msg:'WESTERN ALLIANCE: WASHINGTON, LONDON AND PARIS AGREE!'});
 return out;
}

/** Turn a spin into payouts. `bar` is the current Cold War bar position. */
function evaluate(r,bet,bar=BAR_START){
 const combos=matchCombos(r,bet),perk=perkFor(bar);
 const credit=combos.filter(c=>c.kind==='credits').sort((a,b)=>b.mult-a.mult)[0]||null;
 const cashes=combos.filter(c=>c.kind==='cash');
 let credits=0,cash=0,bonus=0,msg='CHANNEL EMPTY. AGENTS DISPERSED.';
 if(credit){credits=bet*credit.mult;msg=credit.msg;
  const t=credit.side?teamOf(credit.side):null;
  if(t&&perk.team===t&&perk.bonus>0){bonus=Math.round(credits*perk.bonus);credits+=bonus}}
 cashes.forEach(c=>{cash+=cashFor(c.mult,bet)});
 if(cashes.length)msg=credit?`${msg}  +${cash} CASH`:`${cashes[0].msg}  +${cash} CASH`;
 else if(credit&&!bonus)msg=credit.msg;
 // bar movement: every matched combo pushes its camp's way; neutral combos pull to the centre
 let push=0;
 combos.forEach(c=>{
  const t=c.team||(c.side?teamOf(c.side):null);
  if(t==='WEST')push+=c.push*TEAM_PUSH.WEST;else if(t==='EAST')push-=c.push*TEAM_PUSH.EAST;
  else if(c.center){const d=50-bar;push+=Math.sign(d)*Math.min(Math.abs(d),c.center)}
  else if(c.side==='UN'){const d=50-bar;push+=Math.sign(d)*Math.min(Math.abs(d),c.push)}
 });
 push=Math.round(push*10)/10;
 return{combos,top:credit||cashes[0]||null,credits,cash,bonus,perk,push,msg};
}

/** Resolve one funded operation. Returns what happened; the caller applies it. */
function runOp(op,side,rnd=Math.random){
 const ok=rnd()>=op.risk,dir=side==='CIA'?1:-1;
 return ok?{ok,delta:dir*op.shift,silence:op.silence||0}
          :{ok,delta:-dir*op.back,silence:0,enemyGain:op.id==='proxy'?4:0};
}
/** Enemy counter-move: which side acts and how far it pushes. */
function enemyMove(funded,rnd=Math.random){
 let side;
 if(funded.KGB>funded.CIA)side='CIA';else if(funded.CIA>funded.KGB)side='KGB';else side=rnd()<.5?'CIA':'KGB';
 return{side,delta:(side==='CIA'?1:-1)*(2+Math.floor(rnd()*3))};
}
function victoryPrize(funded){return PRIZE_BASE+Math.round(funded*PRIZE_RATE)}
function opName(op,side){return(op.names&&op.names[side])||op.name}

/* ---- game state transitions (shared by the UI and the balance simulator) ----
   Every function mutates `st` and returns a list of events for the UI to show:
   {t:'log',side,text}  {t:'win',side,prize}  {t:'op',ok,...}                    */
function newState(){return{credits:START.credits,cash:START.cash,bet:START.bet,bar:BAR_START,support:'CIA',
 funded:{KGB:0,CIA:0},score:{KGB:0,CIA:0},cds:{},silence:0,spins:0,round:1,lastwin:0,best:0}}

function moveBar(st,delta,ev){
 if(!delta)return;
 st.bar=Math.max(0,Math.min(100,st.bar+delta));
 if(st.bar>=100||st.bar<=0){
  const w=st.bar>=100?'CIA':'KGB',prize=victoryPrize(st.funded[w]);
  st.score[w]++;st.credits+=prize;st.best=Math.max(st.best,prize);
  ev.push({t:'win',side:w,prize,round:st.round,funded:st.funded[w]});
  st.round++;st.bar=BAR_START;st.funded={KGB:0,CIA:0};st.silence=0;
 }
}
function canBuyOp(st,op){return st.cash>=op.cost&&!(st.cds[op.id]>0)}
function doOp(st,opId,rnd=Math.random){
 const op=OPS.find(o=>o.id===opId),ev=[];
 if(!op||!canBuyOp(st,op))return ev;
 const side=st.support,res=runOp(op,side,rnd);
 st.cash-=op.cost;st.funded[side]+=op.cost;st.cds[op.id]=op.cd;
 if(res.ok){if(res.silence)st.silence=Math.max(st.silence,res.silence);
  ev.push({t:'log',side,ok:true,text:`${side}: ${opName(op,side)} ${res.delta>0?'+':''}${res.delta}`})}
 else ev.push({t:'log',side,ok:false,text:`${OP_BACKFIRE[Math.floor(rnd()*OP_BACKFIRE.length)]} ${res.delta>0?'+':''}${res.delta}`});
 ev.push({t:'op',ok:res.ok,op:op.id,side,delta:res.delta});
 moveBar(st,res.delta+(res.enemyGain?(side==='CIA'?-1:1)*res.enemyGain:0),ev);
 return ev;
}
/** Everything that happens after the reels stop: payouts, bar pushes, enemy move, cooldowns. */
function afterSpin(st,e,rnd=Math.random){
 const ev=[];
 st.credits+=e.credits;st.cash+=e.cash;st.lastwin=e.credits;st.spins++;
 if(e.credits>st.best)st.best=e.credits;
 moveBar(st,e.push,ev);
 Object.keys(st.cds).forEach(k=>{if(st.cds[k]>0)st.cds[k]--});
 if(st.silence>0)st.silence--;
 else if(rnd()<ENEMY_CHANCE){
  const m=enemyMove(st.funded,rnd),ops=OPS.slice(0,4),op=ops[Math.floor(rnd()*ops.length)];
  ev.push({t:'log',side:m.side,ok:true,enemy:true,text:`${m.side}: ${opName(op,m.side)} ${m.delta>0?'+':''}${m.delta}`});
  moveBar(st,m.delta,ev);
 }
 return ev;
}
function exchange(st,dir){
 if(dir==='buy'&&st.credits>=EXCHANGE.buyCredits){st.credits-=EXCHANGE.buyCredits;st.cash+=EXCHANGE.buyCash;return true}
 if(dir==='sell'&&st.cash>=EXCHANGE.sellCash){st.cash-=EXCHANGE.sellCash;st.credits+=EXCHANGE.sellCredits;return true}
 return false;
}

if(typeof module!=='undefined')module.exports={SYMBOLS,FACTIONS,TEAM,OPS,PERK_TIERS,cashFor,CASH_K,ENEMY_CHANCE,JACKPOT_K,matchCombos,evaluate,perkFor,runOp,enemyMove,victoryPrize,pick,BET_STEPS,START,EXCHANGE,BAR_START,PRIZE_BASE,PRIZE_RATE,newState,moveBar,canBuyOp,doOp,afterSpin,exchange};
