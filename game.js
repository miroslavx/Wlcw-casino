// CHANGE A CHARACTER'S FILE FIELD TO REPLACE THE PHOTO.
const SYMBOLS=[
 {id:'naomi',name:'NAOMI "BLUEBIRD" 01',file:'assets/images/NaomiStigger3.png',side:'CIA',mult:14},
 {id:'naomi_radio',name:'NAOMI "BLUEBIRD" 02',file:'assets/images/Naomer.png',side:'CIA',mult:12},
 {id:'naomi_lowres',name:'NAOMI "BLUEBIRD" 03',file:'assets/images/Naomichkalowres.png',side:'CIA',mult:11},
 {id:'naomi_agit',name:'NAOMI "BLUEBIRD" 04',file:'assets/images/NaomiStiggeAr.png',side:'CIA',mult:13},
 {id:'naomi_wide',name:'NAOMI "BLUEBIRD" 05',file:'assets/images/WideNaomi.png',side:'CIA',mult:13},
 {id:'sidney',name:'SIDNEY GODFREY',file:'assets/images/sidneyheart4.png',side:'CIA',mult:12},
 {id:'valerie',name:'VALERIE "VALKYRIE" 01',file:'assets/images/Valerichka.png',side:'KGB',mult:14},
 {id:'valerie_field',name:'VALERIE "VALKYRIE" 02',file:'assets/images/Valerichka2.png',side:'KGB',mult:12},
 {id:'valerie_agit',name:'VALERIE "VALKYRIE" 03',file:'assets/images/ValerieStigger.png',side:'KGB',mult:13},
 {id:'josie',name:'JOSEPHINE "JOSIE"',file:'assets/images/French_Peekaboo_Josie.png',side:'EU',mult:10},
 {id:'anne',name:'ANNE MACKENZIE',file:'assets/images/mackenzie-3.png',side:'UN',mult:9},
 {id:'ingrid',name:'INGRID ANDERSSON',file:'assets/images/ingrid-1.png',side:'UN',mult:9},
 {id:'yvette',name:'YVETTE CASTELNAU 01',file:'assets/images/Yvette3.png',side:'EU',mult:10},
 {id:'yvette_field',name:'YVETTE CASTELNAU 02',file:'assets/images/yvet.png',side:'EU',mult:10},
 {id:'tara',name:'TARA / MI6 OFFICER',file:'assets/images/tara.png',side:'NATO',mult:15},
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
 'CHANNEL 8: THIS MESSAGE WILL DENY ITSELF IN FIVE SECONDS'
];
const FACTIONS={
 CIA:{name:'CIA NETWORK',pair:3,triple:8},
 KGB:{name:'KGB RESIDENTURA',pair:4,triple:9},
 UN:{name:'UN PEACEKEEPERS',pair:2,triple:6},
 EU:{name:'DEUXIEME BUREAU',pair:3,triple:7},
 NATO:{name:'MI6 / NATO',pair:5,triple:10}
};
let credits=100,bet=5,lastwin=0,spinning=false,soundOn=true,audio=null,current=[0,2,4];
const $=s=>document.querySelector(s), reels=$('#reels');
function symbolHTML(s,blur=false){return `<div class="symbol${blur?' blur':''}${s.type==='agency'?' agency':''}"><img src="${s.file}" alt="${s.name}"><div class="tag">${s.name}</div></div>`}
function init(){reels.innerHTML='';current.forEach((n,i)=>{const r=document.createElement('div');r.className='reel';r.innerHTML=`<div class="strip" id="strip${i}">${symbolHTML(SYMBOLS[n])}</div>`;reels.appendChild(r)});$('#paytable').innerHTML=`<div class="pay"><span>3× SAME SYMBOL</span><b>×9–20</b></div>`+Object.values(FACTIONS).map(f=>`<div class="pay"><span>2× ${f.name}</span><b>×${f.pair}</b></div><div class="pay"><span>3× ${f.name}</span><b>×${f.triple}</b></div>`).join('');$('#tickerText').textContent=`*** ${BROADCASTS.join(' *** ')} ***`;render()}
function render(){credits=Math.max(0,credits);$('#credits').textContent=credits;$('#bet').textContent=bet;$('#lastwin').textContent=lastwin}
function ctx(){if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)()}if(audio.state==='suspended')audio.resume();return audio}
function tone(freq,dur=.08,type='square',vol=.035,delay=0){if(!soundOn)return;const c=ctx(),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,c.currentTime+delay);g.gain.setValueAtTime(vol,c.currentTime+delay);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+delay+dur);o.connect(g).connect(c.destination);o.start(c.currentTime+delay);o.stop(c.currentTime+delay+dur)}
function staticBurst(dur=.14,delay=0){if(!soundOn)return;const c=ctx(),len=c.sampleRate*dur,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(.7-i/len*.6);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1700;g.gain.value=.09;s.connect(f).connect(g).connect(c.destination);s.start(c.currentTime+delay)}
function stopClick(reel){tone(880-reel*120,.035,'square',.07);tone(220-reel*25,.09,'square',.055,.035);staticBurst(.035,.015)}
function transmit(text){$('#message').textContent=text;staticBurst(.1);tone(110,.05,'sawtooth',.025,.04)}
function pick(){return Math.floor(Math.random()*SYMBOLS.length)}
function outcome(){const r=[pick(),pick(),pick()],syms=r.map(i=>SYMBOLS[i]);let win=0,msg='CHANNEL EMPTY. AGENTS DISPERSED.';
 if(r[0]===r[1]&&r[1]===r[2]){win=bet*syms[0].mult;msg=`JACKPOT: ${syms[0].name} — NETWORK EXPOSED!`}
 else if(syms.every(s=>s.side===syms[0].side)){const f=FACTIONS[syms[0].side];win=bet*f.triple;msg=`TRIPLE COMBINATION: ${f.name}!`}
 else{const exact=r.map(x=>r.filter(y=>y===x).length);if(Math.max(...exact)===2){const doubled=r.find(x=>r.filter(y=>y===x).length===2),s=SYMBOLS[doubled],f=FACTIONS[s.side];win=bet*2;msg=`DOUBLE AGENT: ${s.name} / ${f.name}.`}else{const sides=syms.map(s=>s.side);const side=sides.find(x=>sides.filter(y=>y===x).length===2);if(side){const f=FACTIONS[side];win=bet*f.pair;msg=`DOUBLE NETWORK: ${f.name}!`}}}return{r,win,msg}}
async function spin(){if(spinning)return;if(credits<bet){transmit('INSUFFICIENT CREDITS. PRESS BET + FOR A FRESH DOSSIER.');return}spinning=true;credits-=bet;lastwin=0;render();$('#spinBtn').disabled=true;transmit('TRANSMISSION ACTIVE... SEARCHING FOR AGENTS...');const o=outcome();
 for(let i=0;i<3;i++){const strip=$(`#strip${i}`),seq=[SYMBOLS[o.r[i]]];for(let j=0;j<10+i*2;j++)seq.push(SYMBOLS[pick()]);const distance=(seq.length-1)*strip.parentElement.clientHeight;strip.style.transition='none';strip.style.transform=`translateY(-${distance}px)`;strip.innerHTML=seq.map(s=>symbolHTML(s,true)).join('');void strip.offsetHeight;strip.style.transition=`transform ${1.05+i*.38}s steps(${9+i*3},end)`;strip.style.transform='translateY(0)';setTimeout(()=>{stopClick(i);strip.querySelectorAll('.symbol').forEach(x=>x.classList.remove('blur'))},1050+i*380)}
 await new Promise(r=>setTimeout(r,1900));current=o.r;credits+=o.win;lastwin=o.win;render();$('#message').textContent=o.msg;if(o.win){$('#message').classList.add('win');[262,330,392,524].forEach((n,i)=>tone(n,.13,'square',.045,i*.1));reels.classList.add('flash','winner')}else{tone(92,.3,'sawtooth',.04);staticBurst(.35)}setTimeout(()=>{reels.classList.remove('flash','winner');$('#message').classList.remove('win')},1500);spinning=false;$('#spinBtn').disabled=false}
$('#dossierBtn').onclick=()=>{const agents=SYMBOLS.filter(s=>s.type!=='agency'),s=agents[Math.floor(Math.random()*agents.length)];$('#brief').innerHTML=`<span class="stamp">ДОСЬЕ</span><p><b>${s.name}</b><br>BLOC: ${s.side}<br>STATUS: SUSPICIOUSLY PHOTOGENIC<br>RELIABILITY: ${Math.floor(Math.random()*101)}%</p>`;tone(520,.06)};
$('#redBtn').onclick=()=>{const b=document.createElement('div');b.className='boom';b.textContent='БУМ!';document.body.appendChild(b);[70,55,40].forEach((n,i)=>tone(n,.5,'sawtooth',.12,i*.07));staticBurst(.7);setTimeout(()=>b.remove(),800);setTimeout(()=>transmit('ПОЗДРАВЛЯЕМ. ВЫ НАЧАЛИ ТРЕТЬЮ МИРОВУЮ ВОЙНУ. ПРИЗОВ: 0.'),500)};
$('#spinBtn').onclick=spin;$('#betBtn').onclick=()=>{if(spinning)return;bet=bet>=20?1:bet+1;if(credits===0)credits=100;lastwin=0;render();tone(240,.05)};$('#soundBtn').onclick=()=>{soundOn=!soundOn;$('#soundBtn').textContent=`SOUND: ${soundOn?'ON':'OFF'}`;if(soundOn){tone(440,.06);staticBurst(.08)}};addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();spin()}});setInterval(()=>$('#clock').textContent=new Date().toLocaleTimeString('en-GB'),1000);init();
