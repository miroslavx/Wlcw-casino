/* ==========================================================================
   WE LOVE COLD WAR CASINO — PIXEL SPRITES
   Every icon / UI sprite is drawn here, in code, one pixel at a time.
   (The character cards on the reels are NOT touched: they stay your PNG files.)

   Sprites.install()           -> injects CSS: <i class="ico s-coin anim" style="--s:3">
   Sprites.draw(ctx,name,frame,x,y,scale)   -> blit one frame onto any canvas
   All CSS animations step at 15 frames per second:  duration = frames x hold / 15
   ========================================================================== */
const Sprites=(()=>{
 const FPS=15;
 /* C64-flavoured palette. One letter = one colour. */
 const PAL={
  k:'#090825', K:'#000000', d:'#1e1a4f', b:'#352879', l:'#7c70da', p:'#b8b2ff', w:'#ffffff',
  r:'#b23a48', R:'#e0606e', h:'#6b1d2a', o:'#e08a3c', O:'#9c5a1e', y:'#d9d27a', Y:'#fff3a0',
  n:'#6f4f25', N:'#a4793d', T:'#d9c07a', j:'#2f6b52', g:'#6ab29f', G:'#a9efbd',
  c:'#3a8fa8', C:'#9fe0ec', m:'#6c6c6c', s:'#959595', S:'#c8c7ae', e:'#444444', z:'#e0b090'
 };
 const col=c=>PAL[c]||c;
 const defs={};

 function surface(w,h){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const A={cv,g,ox:0,oy:0,
   px(x,y,c){g.fillStyle=col(c);g.fillRect(Math.floor(x)+A.ox,Math.floor(y)+A.oy,1,1)},
   rect(x,y,w,h,c){g.fillStyle=col(c);g.fillRect(x+A.ox,y+A.oy,w,h)},
   line(x0,y0,x1,y1,c){x0|=0;y0|=0;x1|=0;y1|=0;const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
    for(;;){A.px(x0,y0,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}},
   /* filled ellipse, centre in pixel-edge coordinates */
   ell(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){
     const u=(x+.5-cx)/rx,v=(y+.5-cy)/ry;if(u*u+v*v<=1)A.px(x,y,c)}},
   ring(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){
     const u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,d=u*u+v*v;if(d<=1.18&&d>=.62)A.px(x,y,c)}},
   /* ascii art: '.' is transparent, any other char is a PAL key */
   art(x,y,rows){rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const ch=row[i];if(ch!=='.'&&ch!==' ')A.px(x+i,y+j,ch)}})}
  };
  return A;
 }
 function define(name,w,h,n,fn,hold=1){defs[name]={w,h,n,fn,hold,sheet:null}}
 function sheet(name){
  const d=defs[name];if(d.sheet)return d.sheet;
  const A=surface(d.w*d.n,d.h);
  for(let f=0;f<d.n;f++){A.ox=f*d.w;d.fn(A,f)}
  return d.sheet=A.cv;
 }
 function draw(ctx,name,frame,x,y,scale=1,flip=false){
  const d=defs[name],s=sheet(name);ctx.imageSmoothingEnabled=false;
  if(flip){ctx.save();ctx.translate(Math.round(x+d.w*scale),Math.round(y));ctx.scale(-1,1);ctx.drawImage(s,(frame%d.n)*d.w,0,d.w,d.h,0,0,d.w*scale,d.h*scale);ctx.restore()}
  else ctx.drawImage(s,(frame%d.n)*d.w,0,d.w,d.h,Math.round(x),Math.round(y),d.w*scale,d.h*scale);
 }
 function install(){
  let css=`.ico{display:inline-block;flex:none;width:calc(var(--w)*var(--s,2)*1px);height:calc(var(--h)*var(--s,2)*1px);background-repeat:no-repeat;`+
   `background-size:calc(var(--w)*var(--n)*var(--s,2)*1px) calc(var(--h)*var(--s,2)*1px);image-rendering:pixelated;vertical-align:middle}`+
   `.ico.anim{animation:ico-play calc(var(--n)*var(--hold,1)/${FPS}*1s) steps(var(--n)) infinite}`+
   `@keyframes ico-play{from{background-position:0 0}to{background-position:calc(var(--w)*var(--n)*var(--s,2)*-1px) 0}}`;
  for(const name in defs){const d=defs[name];
   css+=`.s-${name}{--w:${d.w};--h:${d.h};--n:${d.n};--hold:${d.hold};background-image:url(${sheet(name).toDataURL()})}`}
  const st=document.createElement('style');st.id='sprite-css';st.textContent=css;document.head.appendChild(st);
 }
 function icon(name,scale=2,anim=true,extra=''){return `<i class="ico s-${name}${anim&&defs[name].n>1?' anim':''} ${extra}" style="--s:${scale}" aria-hidden="true"></i>`}
 function size(name){const d=defs[name];return{w:d.w,h:d.h,n:d.n}}

 /* ======================= SPRITE DEFINITIONS ======================= */

 // spinning coin (cash / win particles)
 define('coin',12,12,4,(A,f)=>{
  const rx=[5.5,4.2,1.6,4.2][f];
  A.ell(6,6,rx,5.5,'n');
  if(rx>2){A.ell(6,6,rx-1,4.5,'o');A.ell(6,6,Math.max(rx-1.8,.6),3.7,'y')}
  else A.rect(5,1,2,10,'y');
  if(f===0){A.art(4,3,['.nn','n..','.n.','..n','nn.']);A.px(3,2,'Y');A.px(4,2,'Y')}
  if(f===1){A.px(3,3,'Y');A.px(4,2,'Y')}
  if(f===3){A.px(8,3,'Y');A.px(7,2,'Y')}
 },2);

 // banknote
 define('bill',16,10,2,(A,f)=>{
  A.rect(0,0,16,10,'j');A.rect(1,1,14,8,'g');A.rect(2,2,12,6,'G');
  A.ell(8,5,3,2.5,'g');A.art(7,3,['.jj','j..','.j.','..j','jj.']);
  A.px(2,2,'j');A.px(13,2,'j');A.px(2,7,'j');A.px(13,7,'j');
  if(f)A.rect(3,4,1,2,'g');else A.rect(12,4,1,2,'g');
 },5);

 // red star (KGB) and blue roundel (CIA)
 const STAR=['.....y.....','.....y.....','....yyy....','yyyyyyyyyyy','.yyyyyyyyy.','..yyyyyyy..','...yyyyy...','..yyyyyyy..','..yyy.yyy..','.yy.....yy.','.y.......y.'];
 define('starR',13,13,2,(A,f)=>{A.ell(6.5,6.5,6.4,6.4,'h');A.ell(6.5,6.5,5.4,5.4,'r');A.art(1,1,STAR.map(r=>r.replace(/y/g,f?'Y':'y')))},4);
 define('starC',13,13,2,(A,f)=>{A.ell(6.5,6.5,6.4,6.4,'d');A.ell(6.5,6.5,5.4,5.4,'c');A.art(1,1,STAR.map(r=>r.replace(/y/g,f?'C':'w')))},4);
 define('star',11,11,2,(A,f)=>A.art(0,0,STAR.map(r=>r.replace(/y/g,f?'Y':'y'))),4);

 // ---- operation icons (16x16) ----
 define('leaflet',16,16,2,(A,f)=>{
  const o=f?1:0;
  A.rect(3,1+o,10,13,'k');A.rect(4,2+o,8,11,'S');A.rect(4,2+o,8,3,'r');A.rect(5,3+o,6,1,'Y');
  for(let i=0;i<4;i++)A.rect(5,6+o+i*2,i===3?4:6,1,'e');
  A.px(12,1+o,'.');A.rect(11,1+o,2,1,'k');A.px(11,2+o,'p');
 },5);
 define('radio',16,16,3,(A,f)=>{
  A.line(8,4,4,14,'s');A.line(8,4,12,14,'s');A.line(6,9,10,9,'m');A.line(5,12,11,12,'m');A.line(7,6,9,11,'m');A.line(9,6,7,11,'m');
  A.rect(3,14,10,1,'e');A.ell(8,3,1.6,1.6,f===1?'Y':'R');
  if(f>0){const r=f===1?3.2:5.2;A.ring(8,3,r,r*.9,'C')}
 },4);
 define('case',16,16,2,(A,f)=>{
  A.rect(5,2,6,1,'k');A.rect(5,3,1,3,'k');A.rect(10,3,1,3,'k');
  if(f){A.rect(2,3+0,12,3,'k');A.rect(3,4,10,1,'G');A.rect(4,3,8,1,'g')}
  A.rect(1,f?6:5,14,9,'k');A.rect(2,f?7:6,12,7,'n');A.rect(2,f?7:6,12,1,'N');A.rect(2,10,12,1,'O');
  A.rect(7,9,2,3,'y');A.px(7,9,'Y');A.rect(0,15,0,0,'k');
 },6);
 define('dynamite',16,16,2,(A,f)=>{
  [[3,'r'],[7,'R'],[11,'r']].forEach(([x,c],i)=>{A.rect(x,5+(i===1?0:1),3,10-(i===1?0:1),'k');A.rect(x+.0,6+(i===1?0:1),2,8-(i===1?0:1),c)});
  A.rect(3,9,11,2,'S');A.rect(3,9,11,1,'w');
  A.line(8,5,10,2,'n');A.line(10,2,12,1,'n');
  const spark=f?['Y','o']:['o','Y'];A.px(13,0,spark[0]);A.px(12,0,spark[1]);A.px(13,1,spark[1]);A.px(12,2,spark[0]);
 },3);
 define('grenade',16,16,2,(A,f)=>{
  A.ell(8,10,5.4,5.4,'k');A.ell(8,10,4.4,4.4,'g');A.ell(7,9,1.6,1.6,'G');
  A.line(4,10,12,10,'j');A.line(8,6,8,14,'j');A.line(5,7,11,13,'j');A.line(11,7,5,13,'j');
  A.rect(6,3,4,3,'k');A.rect(7,3,2,3,'m');A.rect(9,2,5,2,'k');A.rect(9,2,5,1,'s');
  A.ring(5,3,2,2,f?'Y':'y');
 },5);
 define('tank',16,16,2,(A,f)=>{
  A.rect(1,10,14,4,'k');A.rect(2,13,12,2,'e');
  for(let i=0;i<6;i++)A.rect(2+i*2+(f?1:0),13,1,2,'m');
  A.ell(3,12,1.6,1.6,'s');A.ell(13,12,1.6,1.6,'s');A.rect(3,10,10,3,'j');
  A.rect(4,7,7,3,'k');A.rect(5,7,5,3,'g');A.rect(5,7,5,1,'G');
  A.rect(10,8,6,2,'k');A.rect(10,8,6,1,'j');A.px(1,10,'.');
 },5);
 define('folder',16,16,2,(A,f)=>{
  A.rect(1,3,6,2,'k');A.rect(1,4,14,11,'k');A.rect(2,5,12,9,'T');A.rect(2,4,5,1,'T');
  A.rect(3,7,10,4,'r');A.rect(4,8,8,2,'R');A.rect(5,8,6,1,'w');A.rect(4,12,6,1,'N');
  if(f)A.px(13,2,'y');
 },6);
 define('speaker',12,12,2,(A,f)=>{
  A.art(0,3,['..kk','.kSk','kSSk','kSSk','.kSk','..kk']);A.rect(4,4,1,4,'S');
  if(f===0){A.px(8,4,'C');A.px(9,3,'C');A.px(9,8,'C');A.px(8,7,'C');A.rect(9,5,1,2,'C');A.px(11,2,'C');A.px(11,9,'C');A.rect(11,4,1,4,'C')}
  else{A.line(7,3,11,8,'R');A.line(11,3,7,8,'R')}
 },1);
 define('arrow',8,9,2,(A,f)=>{
  A.art(f,0,['k.......','kk......','kyk.....','kyyk....','kyyyk...','kyyk....','kyk.....','kk......','k.......'])
 },4);
 define('flag',10,14,2,(A,f)=>{
  A.rect(0,0,1,14,'S');A.px(0,0,'w');
  A.rect(1,1,8,5,'k');A.rect(1,1,7,4,'Y');A.rect(1,2,7,2,'y');
  if(f){A.rect(8,2,1,3,'k');A.px(8,1,'.');A.px(8,5,'k')}else{A.rect(8,1,1,5,'.');A.px(8,5,'.')}
 },3);
 define('sputnik',13,11,2,(A,f)=>{
  A.ell(6.5,5.5,2.6,2.6,'s');A.px(5,4,'w');A.px(5,3,'w');A.px(7,7,'m');
  A.line(4,3,0,f?0:1,'p');A.line(4,8,0,f?10:9,'p');A.line(9,3,12,f?1:0,'p');A.line(9,8,12,f?9:10,'p');
  if(f)A.px(6,5,'R');
 },4);
 define('spy',13,22,4,(A,f)=>{
  const bob=(f%2)?1:0,sw=[0,2,0,-2][f];
  A.rect(1,2+bob,11,1,'k');A.rect(3,0+bob,7,3,'k');A.rect(3,2+bob,7,1,'r');           // fedora
  A.rect(4,3+bob,5,4,'z');A.rect(4,4+bob,5,1,'k');A.px(8,6+bob,'k');                  // face + shades
  A.rect(2,7+bob,9,9,'N');A.rect(2,11+bob,9,1,'n');A.rect(6,7+bob,1,9,'n');           // trench coat
  A.rect(1,7+bob,1,7,'N');A.rect(11,7+bob,1,7,'N');A.rect(11,13+bob,2,3,'k');          // arms + case
  A.rect(2,7+bob,2,2,'T');A.rect(9,7+bob,2,2,'T');
  A.rect(4+Math.min(sw,0),16,2,5-bob,'k');A.rect(7+Math.max(sw,0),16,2,5-bob,'k');
  A.rect(3+Math.min(sw,0),20,3,1,'e');A.rect(7+Math.max(sw,0),20,3,1,'e');
 },2);
 /* explosion for the big red button: 6 frames, 48x48 */
 define('boom',48,48,6,(A,f)=>{
  let seed=7+f*13;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const R=[5,12,19,23,24,24][f];
  if(f<5){A.ell(24,24,R,R,'k');A.ell(24,24,Math.max(R-3,1),Math.max(R-3,1),'r');
   A.ell(24,24,Math.max(R-7,1),Math.max(R-7,1),'o');A.ell(24,24,Math.max(R-11,1),Math.max(R-11,1),'y');
   if(R>14)A.ell(24,24,R-15,R-15,'Y');}
  for(let i=0;i<46;i++){const a=rnd()*Math.PI*2,d=R*(.6+rnd()*(f<5?.55:.9)),x=24+Math.cos(a)*d,y=24+Math.sin(a)*d;
   if(x>=0&&x<47&&y>=0&&y<47)A.rect(Math.floor(x),Math.floor(y),f>3?1:2,f>3?1:2,f>=4?'m':(rnd()<.5?'o':'y'))}
  if(f===5)for(let i=0;i<60;i++)A.px(8+rnd()*32,4+rnd()*30,rnd()<.4?'m':'e');
 },2);

 return{define,sheet,draw,install,icon,size,PAL,FPS,defs};
})();
