/* ==========================================================================
   WE LOVE COLD WAR CASINO — MENU SCENE
   A pixel-art night scene painted in code: Moscow on the left, Washington on
   the right, a wall with searchlights in between, a spy, a satellite.
   It renders at a tiny logical resolution (one logical pixel = SC screen px),
   so it is crisp on any screen, portrait or landscape, and steps at 15 fps.
   ========================================================================== */
const Scene=(()=>{
 const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
 const SKY=['#07051c','#0d0a30','#1e1a4f','#2a2166','#352879','#4a3d9a','#6c5eb5'];
 const P=Sprites.PAL;
 const rng=seed=>{let s=seed>>>0;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296};

 function Scene(canvas){
  this.cv=canvas;this.g=canvas.getContext('2d');this.W=0;this.H=0;this.SC=4;
  this.bg=document.createElement('canvas');this.frame=0;this.running=false;
 }
 Scene.prototype.layout=function(cssW,cssH){
  const SC=Math.max(2,Math.min(8,Math.round(Math.min(cssW,cssH)/150)));
  const W=Math.ceil(cssW/SC),H=Math.ceil(cssH/SC);
  if(W===this.W&&H===this.H&&SC===this.SC)return;
  this.SC=SC;this.W=W;this.H=H;this.portrait=cssH>cssW*1.05;
  this.cv.width=this.bg.width=W;this.cv.height=this.bg.height=H;
  this.cv.style.width=W*SC+'px';this.cv.style.height=H*SC+'px';
  this.hy=Math.round(H*(this.portrait?.63:.64));      // horizon
  this.wh=Math.max(10,Math.round(H*.13));              // wall height
  this.wallY=H-this.wh;
  this.s=Math.max(.8,Math.min(1.6,H/150));             // building scale
  this.build();
 };

 /* ---------- static background ---------- */
 Scene.prototype.build=function(){
  const g=this.bg.getContext('2d'),W=this.W,H=this.H,hy=this.hy,s=this.s,R=rng(42);
  g.imageSmoothingEnabled=false;
  const px=(x,y,c)=>{g.fillStyle=P[c]||c;g.fillRect(Math.round(x),Math.round(y),1,1)};
  const rect=(x,y,w,h,c)=>{g.fillStyle=P[c]||c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const disc=(cx,cy,r,c)=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+r*.6)px(cx+x,cy+y,c)};
  this.stars=[];
  // dithered banded sky
  const n=SKY.length,seg=hy/n,tr=Math.max(3,Math.round(seg*.45));
  for(let y=0;y<hy;y++){
   const bi=Math.min(n-1,Math.floor(y/seg)),edge=(bi+1)*seg-y;let c=SKY[bi];
   for(let x=0;x<W;x++){
    let cc=c;
    if(edge<tr&&bi<n-1){const mix=1-edge/tr;if(BAYER[y&3][x&3]/16<mix)cc=SKY[bi+1]}
    g.fillStyle=cc;g.fillRect(x,y,1,1);
   }
  }
  // stars
  const count=Math.round(W*hy/380);
  for(let i=0;i<count;i++){
   const x=Math.floor(R()*W),y=Math.floor(R()*hy*.78),k=R(),c=k<.6?'w':k<.85?'Y':'C';
   px(x,y,c);if(R()<.35)this.stars.push({x,y,c,ph:Math.floor(R()*24)});
  }
  // moon
  const mr=Math.max(5,Math.round(H*.055)),mx=Math.round(W*(this.portrait?.72:.78)),my=Math.round(hy*.2);
  disc(mx,my,mr+2,'#6c5eb5');disc(mx,my,mr+1,'#a49be8');disc(mx,my,mr,'Y');
  for(const [dx,dy,r] of [[-.35,-.2,.28],[.25,.2,.34],[-.1,.45,.2],[.4,-.3,.16]])disc(Math.round(mx+dx*mr),Math.round(my+dy*mr),Math.max(1,Math.round(r*mr)),'y');
  this.moon={x:mx,y:my,r:mr};
  // far skyline (two layers of boxes)
  for(const [layer,col,hmin,hmax] of [[0,'#1b1654',6,20],[1,'#120e3a',4,14]]){
   let x=-4;
   while(x<W){const w=Math.round((4+R()*7)*s*.8),h=Math.round((hmin+R()*(hmax-hmin))*s);
    rect(x,hy-h,w,h+2,col);
    if(R()<.4)rect(x+Math.floor(w/2),hy-h-Math.round(3*s),1,Math.round(3*s),col);
    if(layer===1)for(let wy=hy-h+2;wy<hy-2;wy+=3)for(let wx=x+1;wx<x+w-1;wx+=3)if(R()<.18)px(wx,wy,'#4a3d9a');
    x+=w+(R()<.3?Math.round(2*s):0)}
  }
  this.windows=[];
  // ---- Moscow (left) ----
  const kx=Math.round(W*(this.portrait?.31:.2)),u=Math.max(1,s);
  const wallW=Math.round(72*u*(this.portrait?.8:1)),wallH=Math.round(9*u);
  rect(kx-wallW/2,hy-wallH,wallW,wallH+3,'#6b1d2a');
  for(let x=kx-wallW/2;x<kx+wallW/2;x+=4)rect(x,hy-wallH-2,2,2,'#6b1d2a');
  for(let x=kx-wallW/2+3;x<kx+wallW/2-2;x+=7)rect(x,hy-wallH+3,1,3,'k');
  // Spasskaya tower
  const th=Math.round(30*u);
  rect(kx-4*u,hy-wallH-th,8*u,th+2,'#8e2c3c');rect(kx-4*u,hy-wallH-th,2*u,th,'#6b1d2a');
  rect(kx-3*u,hy-wallH-th-8*u,6*u,8*u,'#8e2c3c');
  rect(kx-2*u,hy-wallH-th-6*u,4*u,3*u,'k');rect(kx-1*u,hy-wallH-th-5*u,2*u,2*u,'Y');
  for(let i=0;i<10*u;i++){const w=Math.max(0,Math.round(3*u*(1-i/(10*u))));rect(kx-w,hy-wallH-th-8*u-i,w*2+1,1,'#6b1d2a')}
  this.kstar={x:kx,y:hy-wallH-th-8*u-10*u-3};
  // St. Basil's domes
  [[-30,22,'y'],[-22,30,'g'],[24,26,'r'],[32,20,'c'],[-14,18,'R']].forEach(([dx,h,c],i)=>{
   const bx=Math.round(kx+dx*u*(this.portrait?.8:1)),bh=Math.round(h*u*.8),r=Math.max(3,Math.round(3.2*u));
   rect(bx-r+1,hy-bh,r*2-1,bh,i%2?'#8e2c3c':'#a4793d');rect(bx-r+1,hy-bh,1,bh,'#6b1d2a');
   const cy=hy-bh-r;
   for(let yy=-r;yy<=r+1;yy++)for(let xx=-r;xx<=r;xx++){const k=(xx*xx)/(r*r)+(yy*yy)/((r+1)*(r+1));if(k<=1)px(bx+xx,cy+yy,c==='R'?'#e0606e':P[c])}
   for(let i2=1;i2<=r;i2++)px(bx,cy-r-i2,'#d9d27a');
   for(let yy=-r;yy<r;yy+=2)px(bx+((yy&2)?1:-1),cy+yy,'#090825');
   for(let wy=hy-bh+3;wy<hy-3;wy+=4)px(bx-1,wy,'k')
  });
  // ---- Washington (right) ----
  const cx=Math.round(W*(this.portrait?.74:.8));
  const bw=Math.round(60*u*(this.portrait?.7:1)),bh2=Math.round(9*u);
  rect(cx-bw/2,hy-bh2,bw,bh2+3,'#a8a3d6');
  rect(cx-bw/2,hy-bh2,bw,2,'S');
  for(let x=cx-bw/2+3;x<cx+bw/2-2;x+=4)rect(x,hy-bh2+3,1,bh2-3,'#6c5eb5');
  const dw=Math.round(22*u*(this.portrait?.8:1)),dh=Math.round(8*u);
  rect(cx-dw/2,hy-bh2-dh,dw,dh,'#c8c7ae');for(let x=cx-dw/2+2;x<cx+dw/2-1;x+=3)rect(x,hy-bh2-dh+2,1,dh-2,'#7c70da');
  const dr=Math.round(dw*.42);
  for(let yy=0;yy<=dr;yy++){const w=Math.round(Math.sqrt(dr*dr-yy*yy));rect(cx-w,hy-bh2-dh-yy,w*2+1,1,yy%4===3?'#a8a3d6':'#c8c7ae')}
  rect(cx-1,hy-bh2-dh-dr-Math.round(5*u),3,Math.round(5*u),'#c8c7ae');rect(cx,hy-bh2-dh-dr-Math.round(7*u),1,Math.round(2*u),'Y');
  // Washington monument
  this.beacon=null;
  if(!this.portrait){
   const mx2=Math.round(cx-bw/2-Math.round(14*u)),mh=Math.round(54*u);
   rect(mx2-2*u,hy-mh,4*u,mh+2,'#c8c7ae');rect(mx2-2*u,hy-mh,u,mh,'#a8a3d6');
   for(let i=0;i<3*u;i++)rect(mx2-2*u+i,hy-mh-3*u+i,4*u-2*i,1,'#c8c7ae');
   this.beacon={x:mx2,y:hy-mh-3*u-1};
  }
  // ---- ground + wall ----
  rect(0,hy,W,H-hy,'#090825');rect(0,hy,W,1,'#352879');
  for(let y=hy+3;y<this.wallY-1;y+=3)for(let x=(y%2)*2;x<W;x+=4)px(x,y,'#1e1a4f');
  const wy=this.wallY;rect(0,wy,W,this.wh,'#6c6c6c');rect(0,wy,W,1,'#c8c7ae');rect(0,wy+1,W,1,'#959595');
  for(let y=wy+4,row=0;y<H;y+=5,row++){rect(0,y,W,1,'#444444');for(let x=(row%2)*6;x<W;x+=12)rect(x,y-4,1,4,'#444444')}
  for(let i=0;i<Math.max(2,W/60);i++){const x=Math.floor(R()*W),y=wy+3+Math.floor(R()*(this.wh-6));
   rect(x,y,4+Math.floor(R()*5),1,['#e0606e','#9fe0ec','#d9d27a'][i%3])}
  for(let x=2;x<W;x+=11){rect(x,wy-7,1,7,'#444444')}
  for(let x=0;x<W;x++){px(x,wy-6+((x>>1)&1)*2,'#959595');px(x,wy-3-((x>>1)&1)*2,'#6c6c6c')}
  // searchlight towers on the wall
  this.towers=[this.portrait?Math.round(W*.36):Math.round(W*.37),this.portrait?Math.round(W*.64):Math.round(W*.63)].map(x=>{
   const th2=Math.round(16*u);
   rect(x-1,wy-th2,1,th2,'#444444');rect(x+3,wy-th2,1,th2,'#444444');
   rect(x-3,wy-th2-5,10,5,'#1e1a4f');rect(x-3,wy-th2-5,10,1,'#6c6c6c');rect(x,wy-th2-3,4,2,'Y');
   return{x:x+2,y:wy-th2-3}
  });
 };

 /* ---------- animation (called at 15 fps) ---------- */
 Scene.prototype.tick=function(frame){
  const g=this.g,W=this.W,H=this.H;if(!W)return;
  g.imageSmoothingEnabled=false;g.drawImage(this.bg,0,0);
  // twinkling stars
  for(const st of this.stars){if(((frame+st.ph)%24)<4){g.fillStyle='#352879';g.fillRect(st.x,st.y,1,1)}else if(((frame+st.ph)%24)>=20){g.fillStyle=P.w;g.fillRect(st.x-1,st.y,3,1);g.fillRect(st.x,st.y-1,1,3)}}
  // searchlight beams
  this.towers.forEach((t,i)=>{
   const ang=Math.sin((frame+i*45)/38*(i?-1:1)+i*2)*.85+(i?-.25:.25),len=Math.round(H*.95);
   this.beam(t.x,t.y,ang,len,frame);
  });
  // Soviet star pulse and Washington beacon
  if(this.kstar){const on=(frame>>3)&1;g.fillStyle=on?P.R:P.r;const k=this.kstar,r=Math.max(2,Math.round(this.s*2));
   g.fillRect(k.x-r,k.y-1,r*2+1,3);g.fillRect(k.x-1,k.y-r,3,r*2+1)}
  if(this.beacon&&((frame>>3)&1)){g.fillStyle=P.R;g.fillRect(this.beacon.x-1,this.beacon.y-1,3,3);g.fillStyle=P.Y;g.fillRect(this.beacon.x,this.beacon.y,1,1)}
  // satellite: crosses the upper sky every ~24 s
  const cyc=360,t=frame%cyc,span=W+30;
  if(t<span*1){const sx=t-15,sy=Math.round(this.hy*.12+Math.sin(t/55)*this.hy*.07+this.hy*.07);
   Sprites.draw(g,'sputnik',(frame>>2)&1,sx,sy,1)}
  // the spy
  const sp=Sprites.size('spy'),per=(W+sp.w*2)*3,pos=(frame%per)/3-sp.w;
  const spyY=this.wallY-sp.h+3;
  Sprites.draw(g,'spy',Math.floor(frame/3)%4,pos,spyY,1);
 };
 Scene.prototype.beam=function(x0,y0,ang,len,frame){
  const g=this.g,W=this.W,H=this.H,half=.1;
  const dx=Math.sin(ang),dy=-Math.cos(ang);
  const minX=Math.max(0,Math.floor(Math.min(x0,x0+dx*len)-len*.22)),maxX=Math.min(W-1,Math.ceil(Math.max(x0,x0+dx*len)+len*.22));
  const minY=Math.max(0,Math.floor(y0-len)),maxY=Math.floor(y0);
  g.fillStyle='#9fe0ec';
  for(let y=minY;y<=maxY;y++){
   for(let x=minX;x<=maxX;x++){
    const vx=x-x0,vy=y-y0,d=vx*dx+vy*dy;
    if(d<4||d>len)continue;
    const cross=Math.abs(vx*dy-vy*dx),w=d*half;
    if(cross>w)continue;
    const core=cross<w*.4;
    if(core?((x+y)&1)===0:((x&1)===0&&(y&1)===0&&((x>>1)+(y>>1))%3===0))g.fillRect(x,y,1,1);
   }
  }
 };
 return Scene;
})();
