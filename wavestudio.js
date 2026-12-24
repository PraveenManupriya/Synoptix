/* Air Wave Studio: draw air waves on the Synoptix canvas, bake them to a transparent GIF and add it as an Animation cell.
   The wave settings are stored in a GIF comment, so the same cell can be edited again later. */
window.__wsSelect=u=>{sel=u};
(function(){
const TAG='SXWAVE1:';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let on=false,waves=[],masks=[],sel=null,mode=null,draft=[],drag=null,target=null,busy=false,raf=0,last=0,panel=null,ov=null,ovx=null,hideSty=null;
let paused=false,pauseT=0;
const OPT={dur:4,fps:25,stop:true,smooth:false,hd:true};
let opt={...OPT},back=null,underKey='',underData=null;
/* picture of the page under the wave, so that soft edges can be blended into it */
async function grab(z=1){back=null;underKey='';const hidden=hideSty.textContent;hideSty.textContent='';try{const cv=await renderPageCanvas(z,false);cv.getContext('2d').getImageData(0,0,1,1);back={cv,k:cv.width/cv.__css.w}}catch(e){console.warn('[wave] background not captured',e)}finally{hideSty.textContent=hidden}}
function under(box,z){const key=[box.x,box.y,box.w,box.h,z].join();if(key!==underKey){const c=mk(box.w*z,box.h*z),g=c.getContext('2d',{willReadFrequently:true}),k=back.k;
    g.fillStyle=back.cv.getContext('2d').fillStyle;g.fillRect(0,0,c.width,c.height);g.drawImage(back.cv,box.x*k,box.y*k,box.w*k,box.h*k,0,0,c.width,c.height);underData=g.getImageData(0,0,c.width,c.height).data;underKey=key}
  return underData}
let tool='free',hist=[],redo=[],dirty=false,hover=null,openSec={},brush={};
const airC=mk(1,1),airX=airC.getContext('2d',{willReadFrequently:true});
function spline(Q){const P=Q.filter((p,i)=>!i||Math.hypot(p[0]-Q[i-1][0],p[1]-Q[i-1][1])>1);if(P.length<2)return[Q[0],Q[0]];const out=[];
  for(let i=0;i<P.length-1;i++){const p1=P[i],p2=P[i+1],p0=P[i-1]||[2*p1[0]-p2[0],2*p1[1]-p2[1]],p3=P[i+2]||[2*p2[0]-p1[0],2*p2[1]-p1[1]];
    const kn=(a,b)=>Math.sqrt(Math.hypot(b[0]-a[0],b[1]-a[1]))||1e-3,t1=kn(p0,p1),t2=t1+kn(p1,p2),t3=t2+kn(p2,p3);
    const mix=(a,b,ta,tb,t)=>[0,1].map(j=>a[j]+(b[j]-a[j])*(t-ta)/(tb-ta)),n=Math.max(2,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/5));
    for(let k=0;k<n;k++){const t=t1+(t2-t1)*k/n,a=mix(p0,p1,0,t1,t),b=mix(p1,p2,t1,t2,t),c=mix(p2,p3,t2,t3,t);out.push(mix(mix(a,b,0,t2,t),mix(b,c,t1,t3,t),t1,t2,t))}}
  out.push(P[P.length-1]);return out}
/* freehand stroke -> a few clean control points */
function simplify(P,eps){if(P.length<3)return P;const a=P[0],b=P[P.length-1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let m=0,ix=0;
  for(let i=1;i<P.length-1;i++){const p=P[i],d=L?Math.abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/L:Math.hypot(p[0]-a[0],p[1]-a[1]);if(d>m){m=d;ix=i}}
  return m>eps?simplify(P.slice(0,ix+1),eps).slice(0,-1).concat(simplify(P.slice(ix),eps)):[a,b]}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function renderAir(box,T,dur,z=1){const W=box.w*z,H=box.h*z;if(airC.width!==W||airC.height!==H){airC.width=W;airC.height=H}
  airX.setTransform(1,0,0,1,0,0);airX.globalCompositeOperation='source-over';airX.clearRect(0,0,W,H);airX.setTransform(z,0,0,z,-box.x*z,-box.y*z);const TAU=2*Math.PI;
  for(const w of waves){let it=w;const S=(it.cache||(it.cache={S:path(it)})).S,n=S.length,len=[0];
    for(let i=1;i<n;i++)len.push(len[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]));
    const L=len[n-1]||1;
    /* a ring has no ends: no tip fade or flare, and whole numbers of waves so there is no seam */
    if(w.shape==='circle')it={...w,fade:0,flare:1,twist:Math.ceil(w.twist/2)*2,turb:0,wl:L/Math.max(1,Math.round(L/w.wl))};
    const cyc=Math.max(1,Math.round(it.speed*dur/L*2)),dir=it.reverse?-1:1,A=hex(it.c1),B=it.grad?hex(it.c2):A,ph=T*cyc*dir;
    const col=f=>{const g=w.shape==='circle'?1-Math.abs(2*f-1):f;return`rgb(${A.map((v,j)=>Math.round(v+(B[j]-v)*g))})`},fade=f=>{if(w.shape==='circle')return 1;const e=Math.max(.001,it.fade),v=Math.max(0,Math.min(1,f/e,(1-f)/e));return v*v*(3-2*v)};
    airX.globalCompositeOperation='lighter';
    for(let l=0;l<it.lines;l++){const off=it.lines===1?0:(l/(it.lines-1)-.5);
      const ring=w.shape==='circle',nr=S.map((p,i)=>{const a=S[ring&&!i?n-2:Math.max(0,i-1)],b=S[ring&&i===n-1?1:Math.min(n-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/d,(b[0]-a[0])/d]});
      const Q=S.map((p,i)=>{const f=len[i]/L,o=off*it.spread*(1+(it.flare-1)*f)*(it.twist?Math.cos(TAU*(f*it.twist*.5-ph)):1)+it.amp*(Math.sin(TAU*(len[i]/it.wl-ph*2)+l*2)+it.turb*.5*Math.sin(TAU*(len[i]/(it.wl*.43)-ph*3)+l*4.7));return[p[0]+nr[i][0]*o,p[1]+nr[i][1]*o]});
      if(it.style==='chevron'){
        /* evenly spaced arrow heads; a whole number of steps per loop, so there is no jump */
        const cnt=Math.max(1,Math.round(L/(it.width*5))),m=Math.max(1,Math.round(it.speed*dur*cnt/L)),h=it.width*.9;
        airX.lineWidth=Math.max(1.5,it.width*.45);airX.lineJoin=airX.lineCap='round';
        for(let k=0;k<cnt;k++){let q=((k+T*m*dir)/cnt)%1;if(q<0)q+=1;let i=1;while(i<n-1&&len[i]<q*L)i++;
          const t=(q*L-len[i-1])/((len[i]-len[i-1])||1),x=Q[i-1][0]+(Q[i][0]-Q[i-1][0])*t,y=Q[i-1][1]+(Q[i][1]-Q[i-1][1])*t,g=Math.atan2(Q[i][1]-Q[i-1][1],Q[i][0]-Q[i-1][0])+(it.reverse?Math.PI:0),c=Math.cos(g),z=Math.sin(g);
          airX.globalAlpha=Math.min(1,it.alpha*fade(q));airX.strokeStyle=col(q);airX.beginPath();
          airX.moveTo(x-h*.6*c-h*z,y-h*.6*z+h*c);airX.lineTo(x+h*.4*c,y+h*.4*z);airX.lineTo(x-h*.6*c+h*z,y-h*.6*z-h*c);airX.stroke()}
        continue}
      if(it.dust||it.style==='particles'){const cnt=Math.max(3,Math.round(L/28));for(let k=0;k<cnt;k++){let q=((k+((k*7+l*3)%10)/12)/cnt+ph+l*.13)%1;if(q<0)q+=1;
          let i=0;while(i<n-1&&len[i]<q*L)i++;airX.globalAlpha=Math.min(1,it.alpha*1.6)*fade(q);airX.fillStyle=col(q);
          airX.beginPath();airX.arc(Q[i][0],Q[i][1]+((k*13)%11-5)*(it.width/8),it.width*(.18+((k*5)%4)/20),0,TAU);airX.fill()}if(it.style==='particles')continue}
      /* brightness and width along the line */
      const V=Q.map((p,i)=>{const f=len[i]/L,x=f*it.pulses-ph*it.pulses+l*.37,u=x-Math.floor(x);
        if(it.style==='solid')return[1,1];
        if(it.style==='dash'){const d=Math.max(0,Math.min(1,(.3-Math.abs(u-.5))*14+.5));return[d,1]}
        if(it.style==='comet'){const h=it.reverse?1-u:u;return[h*h*h,.25+.75*h]}
        const w=.5+.5*Math.sin(TAU*u);return[.35+.65*w*w*w,.4+.6*w]}); /* .35 stays above the GIF transparency cut, so the line never breaks */
      const vw=1-it.vary*((l*0.618+.3)%1)*.7;
      const ribbon=(scale,alpha,white)=>{const E=Q.map((p,i)=>{const r=it.width/2*scale*vw*V[i][1]*(.25+.75*fade(len[i]/L));return[p[0]+nr[i][0]*r,p[1]+nr[i][1]*r,p[0]-nr[i][0]*r,p[1]-nr[i][1]*r]});
        for(let i=1;i<n;i++){const f=(len[i-1]+len[i])/2/L,a=alpha*fade(f)*(V[i-1][0]+V[i][0])/2;if(a<.01)continue;const u=E[i-1],v=E[i];
          airX.globalAlpha=Math.min(1,a);airX.fillStyle=white?'#fff':col(f);airX.beginPath();airX.moveTo(u[0],u[1]);airX.lineTo(v[0],v[1]);airX.lineTo(v[2],v[3]);airX.lineTo(u[2],u[3]);airX.fill()}};
      if(it.glow){ribbon(3.4,it.alpha*it.glow*.16);ribbon(2,it.alpha*it.glow*.28)}
      if(it.soft){ribbon(1.7,it.alpha*it.soft*.22);ribbon(1.35,it.alpha*it.soft*.3)}
      ribbon(1,it.alpha*(1-it.soft*.3));if(it.core)ribbon(.3,it.alpha*it.core*.8,true)}}
  airX.globalAlpha=1;airX.globalCompositeOperation='destination-out';
  for(const m of masks){airX.beginPath();m.pts.forEach(p=>airX.lineTo(...p));airX.fill()}
  airX.globalCompositeOperation='source-over'}
function palette(frames,max=255){const px=[];for(const f of frames){const d=f.data;for(let i=0;i<d.length;i+=4*7)if(d[i+3]>40)px.push([d[i],d[i+1],d[i+2]])}
  let boxes=[px.length?px:[[0,0,0]]];
  const span=b=>{let best=[0,0];for(let k=0;k<3;k++){let lo=255,hi=0;for(const p of b){if(p[k]<lo)lo=p[k];if(p[k]>hi)hi=p[k]}if(hi-lo>best[0])best=[hi-lo,k]}return best};
  let meta=[span(boxes[0])];
  while(boxes.length<max){let bi=-1,bs=0;boxes.forEach((b,i)=>{const s=meta[i][0]*Math.sqrt(b.length);if(b.length>1&&s>bs){bs=s;bi=i}});if(bi<0)break;
    const b=boxes[bi],k=meta[bi][1];b.sort((a,c)=>a[k]-c[k]);const h=b.length>>1,A=b.slice(0,h),B=b.slice(h);
    boxes[bi]=A;meta[bi]=span(A);boxes.push(B);meta.push(span(B))}
  return boxes.map(b=>[0,1,2].map(k=>Math.round(b.reduce((s,p)=>s+p[k],0)/b.length)))}
function lzw(ix){const out=[];let buf=0,bits=0,size=9,next=258,dict=new Map();
  const emit=c=>{buf|=c<<bits;bits+=size;while(bits>=8){out.push(buf&255);buf>>=8;bits-=8}};
  emit(256);let cur=ix[0];
  for(let i=1;i<ix.length;i++){const k=ix[i],key=cur*256+k,v=dict.get(key);if(v!==undefined){cur=v;continue}
    emit(cur);if(next<4096){dict.set(key,next++);if(next>(1<<size)&&size<12)size++}else{emit(256);dict=new Map();next=258;size=9}cur=k}
  emit(cur);emit(257);if(bits)out.push(buf&255);return out}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function gif(frames,fps,blank){const soft=false,opt={};const w=frames[0].width,h=frames[0].height,lv=0,pal=palette(opt.sample||frames,[255,128,64][lv]),tol=[0,8,18][lv],opaque=frames.every(f=>{for(let i=3;i<f.data.length;i+=4)if(f.data[i]<250)return false;return true}),cache=new Int16Array(32768).fill(-1),parts=[];
  const u16=n=>[n&255,n>>8];const head=[...'GIF89a'].map(c=>c.charCodeAt(0));head.push(...u16(w),...u16(h),0xF7,255,0);
  for(let i=0;i<256;i++)head.push(...(pal[i]||[0,0,0]));head.push(33,255,11,...[...'NETSCAPE2.0'].map(c=>c.charCodeAt(0)),3,1,0,0,0);
  parts.push(new Uint8Array(head));
  let t=0,shown=null;
  frames.forEach((f,n)=>{const d=f.data,ix=new Uint8Array(w*h);
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const j=i*4,a=soft?Math.min(255,d[j+3]*1.6):d[j+3];
      /* dither soft alpha, since GIF has only on/off transparency */
      if(soft?(a<250&&a<=(BAYER[(y&3)*4+(x&3)]+0.5)*16):a<128){ix[i]=255;continue}
      const o=opt.dither&&lv<2?(BAYER[(y&3)*4+(x&3)]-7.5)*0.6:0,cl=v=>v<0?0:v>255?255:v|0;
      const key=(cl(d[j]+o)>>3)<<10|(cl(d[j+1]+o)>>3)<<5|cl(d[j+2]+o)>>3;let c=cache[key];
      if(c<0){let bd=1e9;for(let p=0;p<pal.length;p++){const q=pal[p],dd=(q[0]-d[j])**2+(q[1]-d[j+1])**2+(q[2]-d[j+2])**2;if(dd<bd){bd=dd;c=p}}cache[key]=c}
      ix[i]=c}
    const nt=Math.round((n+1)*100/fps),delay=blank&&!n?2:nt-t;t=nt;
    /* opaque animations: keep only the area that really changed since what is already on screen */
    let px=ix,L=0,T=0,fw=w,fh=h;
    if(opaque){if(!shown)shown=ix.slice();else{let x0=w,y0=h,x1=-1,y1=-1;const full=new Uint8Array(w*h).fill(255);
        for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){if(ix[i]===shown[i])continue;const c=pal[ix[i]],q=pal[shown[i]];
          if(Math.abs(c[0]-q[0])<=tol&&Math.abs(c[1]-q[1])<=tol&&Math.abs(c[2]-q[2])<=tol)continue;
          full[i]=shown[i]=ix[i];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
        if(x1<0)x0=y0=x1=y1=0;L=x0;T=y0;fw=x1-x0+1;fh=y1-y0+1;px=new Uint8Array(fw*fh);
        for(let y=0;y<fh;y++)px.set(full.subarray((y+T)*w+L,(y+T)*w+L+fw),y*fw)}}
    const data=lzw(px),b=[33,249,4,opaque?5:9,...u16(delay),255,0,44,...u16(L),...u16(T),...u16(fw),...u16(fh),0,8];
    for(let i=0;i<data.length;i+=255){const c=data.slice(i,i+255);b.push(c.length,...c)}b.push(0);parts.push(new Uint8Array(b))});
  parts.push(new Uint8Array([59]));return new Blob(parts,{type:'image/gif'})}
const DEF=()=>({shape:'curve',sm:30,radius:30,style:'flow',c1:'#2fd08a',c2:'#d6ffe9',grad:false,width:8,lines:3,spread:40,flare:1,amp:0,wl:220,pulses:2,speed:160,alpha:1,glow:0,soft:0,fade:.15,dust:false,core:0,twist:0,turb:0,vary:0,reverse:false});
const AIR=[['Fresh air','#2fd08a','#d6ffe9'],['Supply / cold','#48b4ff','#bff3ff'],['Return / warm','#ff7a2a','#ffd27a'],['Exhaust','#8a9bb0','#e3eaf2']];
const FLOW={'Arrows':{style:'chevron',lines:1,width:8,spread:0,amp:0,turb:0,twist:0,vary:0,fade:.15,speed:90,core:0,dust:false},
 'Clean':{style:'dash',lines:3,width:5,spread:30,amp:0,wl:280,pulses:2,turb:0,twist:0,vary:0,fade:.15,speed:150,core:0,dust:false},
 'Smooth':{style:'flow',lines:4,width:9,spread:46,amp:3,wl:280,pulses:1,core:0,twist:0,turb:0,vary:.3,fade:.3,speed:130},
 'Strong':{style:'comet',lines:5,width:6,spread:52,amp:2,wl:220,pulses:3,core:0,twist:0,turb:.1,vary:.4,fade:.2,speed:250},
 'Breeze':{style:'flow',lines:3,width:4,spread:40,amp:7,wl:220,pulses:2,core:0,twist:0,turb:.3,vary:.5,fade:.3,speed:100},
 'Braided':{style:'flow',lines:4,width:5,spread:40,amp:1,wl:220,pulses:2,core:0,twist:2,turb:0,vary:.2,fade:.2,speed:145}};

/* ---------- path shapes ---------- */
function resample(P,step){const out=[P[0]];let rest=step;for(let i=1;i<P.length;i++){let[x,y]=P[i-1];const[X,Y]=P[i];let d=Math.hypot(X-x,Y-y);
  while(d>=rest){x+=(X-x)*rest/d;y+=(Y-y)*rest/d;out.push([x,y]);d-=rest;rest=step}rest-=d}
  const e=P[P.length-1],l=out[out.length-1];if(Math.hypot(e[0]-l[0],e[1]-l[1])>step/3||out.length<2)out.push(e);else out[out.length-1]=e;return out}
/* gaussian smoothing; the ends are mirrored so they stay exactly where they were drawn */
function relax(P,sigma){const n=P.length,r=Math.min(n-1,Math.ceil(sigma*2.5));if(n<3||sigma<.3)return P;
  const get=i=>i<0?[2*P[0][0]-P[-i][0],2*P[0][1]-P[-i][1]]:i>=n?[2*P[n-1][0]-P[2*n-2-i][0],2*P[n-1][1]-P[2*n-2-i][1]]:P[i];
  return P.map((p,i)=>{let x=0,y=0,w=0;for(let k=-r;k<=r;k++){const g=Math.exp(-k*k/(2*sigma*sigma)),q=get(i+k);x+=q[0]*g;y+=q[1]*g;w+=g}return[x/w,y/w]})}
function rounded(P,R){const out=[P[0]];for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],l1=Math.hypot(b[0]-a[0],b[1]-a[1])||1,l2=Math.hypot(c[0]-b[0],c[1]-b[1])||1,d=Math.min(R,l1/2,l2/2);
  const s=[b[0]+(a[0]-b[0])*d/l1,b[1]+(a[1]-b[1])*d/l1],e=[b[0]+(c[0]-b[0])*d/l2,b[1]+(c[1]-b[1])*d/l2];
  for(let k=0;k<=16;k++){const t=k/16,u=1-t;out.push([0,1].map(j=>u*u*s[j]+2*u*t*b[j]+t*t*e[j]))}}out.push(P[P.length-1]);return out}
function path(a){if(a.pts.length<2)return[a.pts[0],a.pts[0]];
  if(a.shape==='circle'){const[x0,y0,x1,y1]=boxOf(a),rx=(x1-x0)/2,ry=(y1-y0)/2,n=Math.max(36,Math.ceil(Math.PI*(rx+ry)/4));
    return Array.from({length:n+1},(_,i)=>{const t=2*Math.PI*i/n;return[x0+rx+rx*Math.cos(t),y0+ry+ry*Math.sin(t)]})}
  if(a.shape==='duct')return resample(rounded(a.pts,a.radius),4);
  return relax(resample(spline(a.pts),4),a.sm*.1)}
const line_=a=>(a.cache||(a.cache={S:path(a)})).S;

function bounds(){const X=[],Y=[];for(const a of waves){const m=a.spread/2*Math.max(1,a.flare)+a.amp*(1+a.turb*.5)+a.width*2+8;for(const p of line_(a)){X.push(p[0]-m,p[0]+m);Y.push(p[1]-m,p[1]+m)}}
  if(!X.length)return null;const x=Math.max(0,Math.floor(Math.min(...X))),y=Math.max(0,Math.floor(Math.min(...Y)));
  return{x,y,w:Math.max(1,Math.min(S.page.w,Math.ceil(Math.max(...X)))-x),h:Math.max(1,Math.min(S.page.h,Math.ceil(Math.max(...Y)))-y)}}
/* one frame exactly as it goes into the GIF. GIF transparency is on/off only, so soft edge pixels are
   mixed with the page under them (smooth) or simply cut at half strength (hard). */
function frame(box,T,z=1){renderAir(box,T,opt.dur,z);const d=airX.getImageData(0,0,box.w*z,box.h*z),p=d.data,u=opt.smooth&&back?under(box,z):null;
  for(let j=0;j<p.length;j+=4){if(!u){p[j+3]=p[j+3]>50?255:0;continue}
    if(p[j+3]<10){p[j+3]=0;continue}const a=p[j+3]/255;for(let k=0;k<3;k++)p[j+k]=Math.round(p[j+k]*a+u[j+k]*(1-a));p[j+3]=255}
  return d}

/* ---------- canvas overlay ---------- */
function paint(ms){if(!on)return;raf=requestAnimationFrame(paint);
  if(preview){exit();return}
  if(ov.parentNode!==page)page.appendChild(ov);
  if(ms-last<31)return;last=ms;
  const w=S.page.w,h=S.page.h;if(ov.width!==w||ov.height!==h){ov.width=w;ov.height=h}
  ovx.clearRect(0,0,w,h);const box=bounds();
  if(box&&box.w*box.h<4e6){const d=frame(box,paused?pauseT:(pauseT=(ms/1000/opt.dur)%1)),c=paint.c||(paint.c=mk(1,1));c.width=box.w;c.height=box.h;c.getContext('2d').putImageData(d,0,0);ovx.drawImage(c,box.x,box.y)}
  const info=panel.querySelector('.ws-info');if(info){const z=box&&opt.hd&&box.w*box.h*16*opt.dur*opt.fps<=8e8?2:1;info.textContent=box?'GIF '+box.w*z+' × '+box.h*z+' px · '+opt.dur+' s · '+opt.fps+' fps':'Draw a wave to start'}
  const k=1/(S.zoom||1);ovx.lineJoin=ovx.lineCap='round';
  ovx.setLineDash([]);ovx.strokeStyle='#f59e0b';ovx.lineWidth=2*k;ovx.strokeRect(k,k,w-2*k,h-2*k);
  const line=(P,close,col,wd)=>{ovx.beginPath();P.forEach(p=>ovx.lineTo(...p));if(close)ovx.closePath();ovx.strokeStyle=col;ovx.lineWidth=wd*k;ovx.stroke()};
  const dot=p=>{ovx.beginPath();ovx.arc(p[0],p[1],5*k,0,7);ovx.fillStyle='#fff';ovx.fill();ovx.lineWidth=2*k;ovx.strokeStyle='#2563eb';ovx.stroke()};
  /* small arrows show which way the air moves */
  const arrows=a=>{const P=line_(a);for(let i=12;i<P.length-2;i+=25){const p=P[i],q=P[i+2],ang=Math.atan2(q[1]-p[1],q[0]-p[0])+(a.reverse?Math.PI:0);
      ovx.save();ovx.translate(...p);ovx.rotate(ang);line([[-4*k,-5*k],[4*k,0],[-4*k,5*k]],false,'#2563eb',2);ovx.restore()}};
  ovx.setLineDash([6*k,5*k]);masks.forEach(m=>line(m.pts,true,m===sel?'#dc2626':'#dc262699',1.5));ovx.setLineDash([]);
  if(sel&&sel.type==='air'){line(line_(sel),false,'#2563eb55',1.5);arrows(sel);
    if(sel.shape==='circle'){const[x0,y0,x1,y1]=boxOf(sel);ovx.setLineDash([4*k,4*k]);line([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],true,'#2563eb',1);ovx.setLineDash([]);handles(sel).forEach(h=>dot(h.p))}
    else sel.pts.forEach(dot)}else if(sel)sel.pts.forEach(dot);
  if(mode==='circle'&&draft.length===2){const[x0,y0,x1,y1]=boxOf({pts:draft});line(path({shape:'circle',pts:draft}),false,'#2563eb',2);
    ovx.fillStyle='#2563eb';ovx.font=12*k+'px sans-serif';ovx.fillText(Math.round(x1-x0)+' × '+Math.round(y1-y0),x0,Math.max(12*k,y0-6*k))}
  else if(draft.length){const P=hover&&mode&&(mode==='duct'||mode==='mask')?[...draft,hover]:draft;
    line(mode==='duct'&&P.length>2?rounded(P,brush.radius||30):P,false,mode==='mask'?'#dc2626':'#2563eb',2);if(mode!=='free')draft.forEach(dot)}}

const near=(p,q,r)=>Math.hypot(p[0]-q[0],p[1]-q[1])<r/(S.zoom||1);
/* nothing can be drawn or dragged outside the canvas */
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const inPage=p=>[lim(p[0],0,S.page.w),lim(p[1],0,S.page.h)];
const at=ev=>{const q=pt(ev);return inPage([q.x,q.y])};
const boxOf=a=>{const[p,q]=a.pts;return[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]};
/* keep an oval and its line width inside the canvas */
const fitBox=(p,q,o)=>{const m=((o.spread??40)+(o.width??8))/2,f=v=>[lim(v[0],m,S.page.w-m),lim(v[1],m,S.page.h-m)];return[f(p),f(q)]};
/* Shift = same width and height */
const square=(a,p)=>{const d=Math.max(Math.abs(p[0]-a[0]),Math.abs(p[1]-a[1]));return[a[0]+(p[0]<a[0]?-d:d),a[1]+(p[1]<a[1]?-d:d)]};
/* the 8 resize handles: hx / hy say which side moves (0 = left or top, 1 = right or bottom) */
const handles=a=>{const[x0,y0,x1,y1]=boxOf(a),X=[x0,(x0+x1)/2,x1],Y=[y0,(y0+y1)/2,y1],out=[];
  [[0,0,'nwse'],[1,0,'ns'],[2,0,'nesw'],[2,1,'ew'],[2,2,'nwse'],[1,2,'ns'],[0,2,'nesw'],[0,1,'ew']].forEach(([i,j,c])=>out.push({p:[X[i],Y[j]],hx:i===1?null:i/2,hy:j===1?null:j/2,cur:c+'-resize'}));return out};
const inOval=(p,a)=>{const[x0,y0,x1,y1]=boxOf(a);return((p[0]-(x0+x1)/2)/((x1-x0)/2||1))**2+((p[1]-(y0+y1)/2)/((y1-y0)/2||1))**2<=1};
function setSize(a,k,v){const[x0,y0,x1,y1]=boxOf(a),m=(a.spread+a.width)/2,max=(k?S.page.h:S.page.w)-2*m,half=lim(v||0,12,Math.max(12,max))/2;
  let lo=(k?(y0+y1):(x0+x1))/2;lo=lim(lo,m+half,(k?S.page.h:S.page.w)-m-half);
  a.pts=k?[[x0,lo-half],[x1,lo+half]]:[[lo-half,y0],[lo+half,y1]];a.cache=null}
/* how far a whole item may be moved before any part of it leaves the canvas */
function shift(a,dx,dy){let P=a.pts,m=0;
  if(a.shape==='circle')m=(a.spread+a.width)/2;
  const X=P.map(p=>p[0]),Y=P.map(p=>p[1]);
  return[lim(dx,Math.min(0,m-Math.min(...X)),Math.max(0,S.page.w-m-Math.max(...X))),lim(dy,Math.min(0,m-Math.min(...Y)),Math.max(0,S.page.h-m-Math.max(...Y)))]}
/* Shift = keep the segment at 0 / 45 / 90 degrees */
const snapAng=(a,p)=>{const d=Math.hypot(p[0]-a[0],p[1]-a[1]),g=Math.round(Math.atan2(p[1]-a[1],p[0]-a[0])/(Math.PI/4))*Math.PI/4;return[lim(a[0]+d*Math.cos(g),0,S.page.w),lim(a[1]+d*Math.sin(g),0,S.page.h)]};
function inPoly(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const look=a=>{const{pts,cache,type,...rest}=a;return rest};
const state=()=>JSON.stringify({w:waves.map(({cache,...a})=>a),m:masks,i:waves.indexOf(sel)});
function snap(){const s=state();if(hist[hist.length-1]!==s){hist.push(s);if(hist.length>60)hist.shift()}redo=[];dirty=true}
function restore(s){const d=JSON.parse(s);waves=d.w.map(a=>({...a,cache:null}));masks=d.m;sel=waves[d.i]||null;draft=[];ui()}
function undo_(){if(draft.length){draft.pop();ui();return}if(hist.length){redo.push(state());restore(hist.pop())}}
function redo_(){if(redo.length){hist.push(state());restore(redo.pop())}}
function down(ev){if(ev.button!==0||busy)return;ev.preventDefault();let p=at(ev);ov.setPointerCapture(ev.pointerId);
  if(mode==='free'){drag={kind:'free',path:[p]};draft=drag.path;return}
  if(mode==='line'||mode==='circle'){drag={kind:mode,from:p};draft=[p,p];return}
  if(mode){const l=draft[draft.length-1];if(l&&ev.shiftKey)p=snapAng(l,p);if(!l||!near(l,p,5))draft.push(p);ui();return}
  if(sel&&sel.shape==='circle'){const h=handles(sel).find(h=>near(p,h.p,10));if(h){drag={kind:'size',hx:h.hx,hy:h.hy,box:boxOf(sel),before:state()};return}}
  if(sel&&sel.shape!=='circle'){const i=sel.pts.findIndex(q=>near(p,q,12));if(i>=0){drag={kind:'pt',i,before:state()};return}}
  const hit=[...waves].reverse().find(a=>line_(a).some(q=>near(p,q,Math.max(14,a.spread/2))))||[...waves].reverse().find(a=>a.shape==='circle'&&inOval(p,a))||masks.find(m=>inPoly(p[0],p[1],m.pts));
  sel=hit||null;if(hit)drag={kind:'move',from:p,before:state()};ui()}
function move(ev){let p=at(ev);const l=draft[draft.length-1];hover=ev.shiftKey&&l?snapAng(l,p):p;
  const h=sel&&sel.shape==='circle'&&handles(sel).find(h=>near(p,h.p,10));
  if(!drag&&!mode)ov.style.cursor=h?h.cur:sel&&sel.shape!=='circle'&&sel.pts.some(q=>near(p,q,12))?'grab':waves.some(a=>(a.shape==='circle'&&inOval(p,a))||line_(a).some(q=>near(p,q,Math.max(14,a.spread/2))))?'move':'default';
  if(!drag)return;
  if(drag.kind==='free'){drag.path.push(p);return}
  if(drag.kind==='line'){draft=[drag.from,ev.shiftKey?snapAng(drag.from,p):p];return}
  if(drag.kind==='circle'){draft=fitBox(drag.from,ev.shiftKey?square(drag.from,p):p,{...(waves.length?look(waves[waves.length-1]):DEF()),...brush});return}
  if(drag.before){hist.push(drag.before);redo=[];dirty=true;drag.before=null}
  if(drag.kind==='size'){const[x0,y0,x1,y1]=drag.box,{hx,hy}=drag;let q=p;
    if(ev.shiftKey&&hx!==null&&hy!==null)q=square([hx?x0:x1,hy?y0:y1],p);
    sel.pts=fitBox([hx===0?q[0]:x0,hy===0?q[1]:y0],[hx===1?q[0]:x1,hy===1?q[1]:y1],sel)}
  else if(drag.kind==='pt')sel.pts[drag.i]=p;
  else{const[dx,dy]=shift(sel,p[0]-drag.from[0],p[1]-drag.from[1]);sel.pts=sel.pts.map(q=>[q[0]+dx,q[1]+dy]);drag.from=p}
  sel.cache=null}
function up(){const d=drag;drag=null;if(!d)return;const z=S.zoom||1;
  if(d.kind==='free'){const P=d.path;draft=[];if(!P.some(q=>!near(q,P[0],12)))return;
    /* take the hand shake out first, then keep only a few editable points */
    commitItem('air',simplify(relax(resample(P,4),3),6/z),'curve')}
  else if(d.kind==='line'){const[a,b]=draft;draft=[];if(!near(a,b,12))commitItem('air',[a,b],'curve')}
  else if(d.kind==='circle'){const[a,b]=draft;draft=[];if(b&&Math.abs(b[0]-a[0])>12&&Math.abs(b[1]-a[1])>12)commitItem('air',[a,b],'circle')}
  if(d.kind==='size'||d.kind==='move')ui()}
function commitItem(kind,pts,shape){snap();const last=waves[waves.length-1];
  const it=kind==='air'?Object.assign(DEF(),last?look(last):{},brush,{shape,type:'air',pts,cache:null,name:'',box:true}):{type:'mask',pts};
  (kind==='air'?waves:masks).push(it);sel=it;mode=null;draft=[];ui()}
function finish(){if(mode!=='duct'&&mode!=='mask')return;const need=mode==='duct'?2:3;if(draft.length<need){toast('Click at least '+need+' points');return}
  commitItem(mode==='duct'?'air':'mask',draft,'duct')}
function start(m){mode=m;draft=[];if(m){tool=m;sel=null}ui()}
function remove(){if(!sel)return;snap();waves=waves.filter(x=>x!==sel);masks=masks.filter(x=>x!==sel);sel=null;ui()}
/* a change from the panel goes to the selected wave, and is remembered for the next one */
function apply(props){Object.assign(brush,props);if(sel&&sel.type==='air')Object.assign(sel,props,{cache:null})}
function close_(){if(dirty&&waves.length&&!confirm('Close without adding the wave to the canvas?'))return;exit()}

/* ---------- panel (takes the place of the Properties panel while open) ---------- */
function ui(){if(!panel)return;const scrolled=panel.querySelector('.ws-body')?.scrollTop||0;panel.innerHTML='';
  const el=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
  const btn=(t,fn,cls='',o={})=>el('button',Object.assign({type:'button',className:'b '+cls,textContent:t,onclick:fn},o));
  const a=sel&&sel.type==='air'?sel:null,cur={...DEF(),...(waves.length?look(waves[waves.length-1]):{}),...brush,...(a||{})};
  const body=el('div',{className:'ws-body'});
  const sec=(title,...kids)=>body.append(el('section',{},el('h4',{textContent:title}),...kids));
  const more=(title,...kids)=>{const d=el('details',{open:!!openSec[title]},el('summary',{textContent:title}),...kids);d.ontoggle=()=>openSec[title]=d.open;body.append(d)};
  const slider=(t,k,min,max,step,show)=>{const out=el('output',{textContent:show?show(cur[k]):cur[k]});
    const i=el('input',{type:'range',min,max,step,value:cur[k],onpointerdown:()=>a&&snap(),onkeydown:()=>a&&snap(),oninput:()=>{apply({[k]:+i.value});out.textContent=show?show(+i.value):i.value}});
    return el('label',{className:'ws-s'},el('span',{textContent:t}),out,i)};
  const check=(t,val,fn)=>el('label',{className:'ws-f'},el('span',{textContent:t}),el('input',{type:'checkbox',checked:val,onchange:e=>fn(e.target.checked)}));
  const select=(t,opts,val,fn)=>{const s=el('select',{});opts.forEach(([v,n])=>s.add(new Option(n,v)));s.value=val;s.onchange=()=>fn(s.value);return el('label',{className:'ws-f'},el('span',{textContent:t}),s)};

  panel.append(el('div',{className:'ws-top'},el('b',{textContent:target?'Edit air wave':'Air wave'}),btn(paused?'▶ Play':'⏸ Pause',()=>{paused=!paused;ui()},'',{title:'Space'}),btn('✕',close_,'ws-x',{title:'Close (Esc)'})),body);
  const tools=[['free','✎','Freehand'],['line','╱','Straight'],['duct','⌐','Duct'],['circle','◯','Circle'],[null,'⬚','Select']];
  sec('1. Draw',el('div',{className:'ws-tools'},...tools.map(([m,icon,name])=>el('button',{type:'button',className:'ws-tool'+(mode===m?' on':''),onclick:()=>start(m)},el('i',{textContent:icon}),el('span',{textContent:name}),el('small',{textContent:{Freehand:'F',Straight:'L',Duct:'D',Circle:'C',Select:'V'}[name]})))),
    el('p',{className:'ws-hint',textContent:{free:'Drag along the air path. The line is smoothed for you.',line:'Drag from start to end. Hold Shift for a level or upright line.',circle:'Drag corner to corner to set width and height. Hold Shift for a perfect circle.',duct:'Click at each bend. Double-click to finish. Shift keeps it square.',mask:'Click around the part where air must be hidden, then Finish.'}[mode]||(sel&&sel.shape==='circle'?'Drag inside to move. Drag the handles to change width and height.':'Drag a wave or its points. Double-click adds a point, right-click removes one.')}));
  if(mode==='duct'||mode==='mask')body.lastChild.append(el('div',{className:'ws-row'},btn('✓ Finish',finish,'ws-go'),btn('Cancel',()=>start(null))));
  if(waves.length)body.lastChild.append(el('div',{className:'ws-chips'},...waves.map((w,i)=>{const c=btn(w.name||'Wave '+(i+1),()=>{mode=null;draft=[];sel=w;ui()},'ws-chip'+(w===sel?' on':''));c.style.setProperty('--c',w.c1);return c})));

  if(a)body.lastChild.append(el('label',{className:'ws-f'},el('span',{textContent:'Name'}),el('input',{type:'text',maxLength:40,value:a.name||'',placeholder:'Wave '+(waves.indexOf(a)+1),
    onfocus:()=>snap(),oninput:e=>{a.name=e.target.value;const c=panel.querySelector('.ws-chip.on');if(c)c.textContent=a.name||e.target.placeholder}})));
  if(a&&a.shape==='circle'){const[x0,y0,x1,y1]=boxOf(a),num=(t,k,v)=>el('label',{className:'ws-f'},el('span',{textContent:t}),el('input',{type:'number',min:12,step:2,value:Math.round(v),onchange:e=>{snap();setSize(a,k,+e.target.value);ui()}}));
    body.lastChild.append(num('Width',0,x1-x0),num('Height',1,y1-y0),el('div',{className:'ws-row'},btn('◯ Make round',()=>{snap();const d=Math.min(x1-x0,y1-y0);setSize(a,0,d);setSize(a,1,d);ui()})))}
  sec('2. Style',el('div',{className:'ws-air'},...AIR.map(([name,c1,c2])=>{const b=btn(name,()=>{if(a)snap();apply({c1,c2});ui()},cur.c1===c1&&cur.c2===c2?'on':'');b.style.setProperty('--g','linear-gradient(90deg,'+c1+','+c2+')');return b})),
    el('div',{className:'ws-seg'},...Object.keys(FLOW).map(n=>btn(n,()=>{if(a)snap();apply(FLOW[n]);brush.flow=n;if(a)a.flow=n;ui()},cur.flow===n?'on':''))),
    ...(cur.shape==='duct'&&mode!=='free'&&mode!=='line'&&mode!=='circle'?[slider('Bend roundness','radius',0,150,5)]:[slider('Line smoothness','sm',0,100,5,v=>v+'%')]),
    slider('Thickness','width',2,30,1),slider('Flow width','spread',0,200,2),slider('Number of lines','lines',1,8,1),slider('Speed','speed',30,500,10),
    el('div',{className:'ws-row'},btn('⇄ Flip direction',()=>{if(a)snap();apply({reverse:!cur.reverse});ui()},cur.reverse?'on':'')));

  const color=(t,k)=>el('label',{className:'ws-f'},el('span',{textContent:t}),el('input',{type:'color',value:cur[k],onpointerdown:()=>a&&snap(),oninput:e=>apply({[k]:e.target.value})}));
  more('Fine tune',color('Colour','c1'),check('Two colour gradient',!!cur.grad,v=>{if(a)snap();apply({grad:v});ui()}),...(cur.grad?[color('End colour','c2')]:[]),
    select('Line style',[['flow','Flow'],['comet','Comet'],['dash','Dash'],['solid','Solid'],['particles','Particles'],['chevron','Arrows']],cur.style,v=>{if(a)snap();apply({style:v})}),
    slider('End flare','flare',0,3,.1),slider('Wave height','amp',0,30,1),slider('Wavelength','wl',40,800,10),slider('Pulses','pulses',1,8,1),slider('Tip fade','fade',0,.5,.05),
    slider('Highlight','core',0,1,.1),slider('Twist','twist',0,4,1),slider('Turbulence','turb',0,1,.1),slider('Line variation','vary',0,1,.1),
    check('Dust particles',cur.dust,v=>{if(a)snap();apply({dust:v})}),
    el('div',{className:'ws-row'},btn('▧ Hide an area',()=>start('mask'),mode==='mask'?'on':'')));
  more('GIF settings',select('Loop length',[[2,'2 s'],[4,'4 s']],opt.dur,v=>opt.dur=+v),select('Frame rate',[[15,'15'],[20,'20'],[25,'25 (smooth)']],opt.fps,v=>opt.fps=+v),
    check('Smooth edges',opt.smooth,v=>opt.smooth=v),check('HD (2x, bigger file)',!!opt.hd,v=>opt.hd=v),check('Blank stop frame',opt.stop,v=>opt.stop=v),
    el('div',{className:'ws-row'},btn('⬇ Download GIF',()=>bake(true),'',{disabled:!waves.length||busy})));

  panel.inert=busy;
  panel.append(el('div',{className:'ws-foot'},el('div',{className:'ws-info'}),
    el('div',{className:'ws-row'},btn('↶ Undo',undo_,'',{disabled:!hist.length&&!draft.length,title:'Ctrl+Z'}),btn('↷ Redo',redo_,'',{disabled:!redo.length,title:'Ctrl+Y'}),
      btn('⧉ Copy',()=>{snap();let[dx,dy]=shift(a,0,30);if(!dy)[dx,dy]=shift(a,0,-30);const c={...a,pts:a.pts.map(p=>[p[0]+dx,p[1]+dy]),cache:null};waves.push(c);sel=c;ui()},'',{disabled:!a}),btn('🗑 Delete',remove,'',{disabled:!sel})),
    el('div',{className:'ws-row'},btn(busy?'Working…':target?'✓ Update cell':'✓ Add to canvas',()=>bake(false),'ws-go ws-big',{disabled:!waves.length||busy})),
    ...(waves.length>1?[el('div',{className:'ws-row'},btn('✓ Add separately ('+waves.length+' cells)',bakeEach,'',{disabled:busy}))]:[]),
    ...(target?[el('div',{className:'ws-row'},btn('＋ New animation',fresh,'',{disabled:busy}))]:[])));
  body.scrollTop=scrolled;ov.style.cursor=mode?'crosshair':'default'}

/* ---------- GIF <-> wave settings ---------- */
function embed(gifBytes,obj){const s=TAG+JSON.stringify(obj),ext=[0x21,0xFE];for(let i=0;i<s.length;i+=255){const c=s.slice(i,i+255);ext.push(c.length);for(let j=0;j<c.length;j++)ext.push(c.charCodeAt(j))}ext.push(0,0x3B);
  const out=new Uint8Array(gifBytes.length-1+ext.length);out.set(gifBytes.subarray(0,gifBytes.length-1));out.set(ext,gifBytes.length-1);return out}
/* walk the GIF blocks and return the stored settings, or null */
function readSettings(bytes){try{const d=new Uint8Array(bytes);let p=13;if(d[10]&0x80)p+=3<<((d[10]&7)+1);
  const sub=()=>{let s='';while(d[p]){for(let j=1;j<=d[p];j++)s+=String.fromCharCode(d[p+j]);p+=d[p]+1}p++;return s};
  while(p<d.length){const t=d[p++];
    if(t===0x21){const label=d[p++],s=sub();if(label===0xFE&&s.startsWith(TAG))return JSON.parse(s.slice(TAG.length))}
    else if(t===0x2C){const f=d[p+8];p+=9;if(f&0x80)p+=3<<((f&7)+1);p++;sub()}
    else break}}catch(e){console.warn('[wave] settings unreadable',e)}return null}
const settingsOf=e=>{const r=e&&e.type==='digitalanimation'&&RES.animations[e.p.default_image];return r?readSettings(r.bytes):null};

/* every wave becomes its own Animation cell (an edited cell keeps the first one) */
async function bakeEach(){if(busy)return;const all=waves,pick=sel,made=[];
  for(const w of all){waves=[w];sel=null;const e=await bake(false,true);if(!e)break;made.push(e.uid);target=null}
  if(made.length===all.length){waves=all;exit();sel_(made);refresh();toast(made.length+' animation cells added')}
  /* on a failure keep only the waves that are not on the canvas yet */
  else{waves=all.slice(made.length);sel=waves.includes(pick)?pick:waves[0];ui()}}
/* leave the edited cell as it is and start a new one */
function fresh(){if(dirty&&!confirm('Discard the unsaved changes and start a new animation?'))return;target=null;exit();sel_([]);refresh();enter()}
async function bake(download,keep){const box=bounds();if(!box||busy)return;
  const n=opt.dur*opt.fps,z=opt.hd&&box.w*box.h*16*n<=8e8?2:1;if(box.w*box.h*z*z*4*n>8e8){toast('Cannot export: the wave area is too large. Use shorter or separate waves.');return}
  busy=true;ui();try{if(opt.smooth){await grab(z);if(!back)toast('Cannot read the background: using hard edges')}const frames=[];
    for(let i=0;i<n;i++){frames.push(frame(box,i/n,z));if(i%4===0){const t='Building GIF… '+Math.round(i/n*100)+'%',bt=panel.querySelector('.ws-big');if(bt)bt.textContent=t;await new Promise(r=>setTimeout(r))}}
    if(opt.stop)frames.unshift(new ImageData(box.w*z,box.h*z));
    const rel=P=>P.map(p=>[Math.round((p[0]-box.x)*10)/10,Math.round((p[1]-box.y)*10)/10]);
    const data={w:box.w,h:box.h,opt,waves:waves.map(a=>({...look(a),pts:rel(a.pts)})),masks:masks.map(m=>rel(m.pts))};
    const bytes=embed(new Uint8Array(await gif(frames,opt.fps,opt.stop).arrayBuffer()),data);
    /* the file takes the wave's name; an edited cell may keep using the same number series */
    const base=((waves.find(a=>a.name)||{}).name||'').trim().replace(/[^\p{L}\p{M}\p{N} _-]+/gu,'').replace(/\s+/g,'_')||'air_wave';
    let i=1,name=base+'.gif';if(base==='air_wave')name='air_wave_1.gif';while(RES.animations[name]||RES.images[name])name=base+'_'+(++i)+'.gif';
    if(download){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'image/gif'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);toast('Downloaded '+name);return}
    addRes('animations',name,bytes);
    let e=target&&S.els.includes(byUid(target.uid))?byUid(target.uid):null;
    if(e)setProp(e,'default_image',name);else{e=mkEl('digitalanimation',0,0);e.p.default_image=name;S.els.push(e)}
    Object.assign(e,{x:box.x,y:box.y,w:box.w,h:box.h});
    busy=false;if(!keep){exit();sel_(e.uid)}commit();refresh();toast((opt.hd&&z===1?'Too large for HD, made at 1x. ':'')+'Animation cell '+e.p.id+' added ('+Math.round(bytes.length/1024)+' KB)')
    return e
  }catch(err){console.error(err);toast('GIF export failed: '+err.message)}
  finally{busy=false;if(on)ui()}}

/* ---------- open / close ---------- */
let sel_;
function enter(){if(on){exit();return}
  paused=false;
  if(preview)act.prev();if(RT.tedit)exitTable();
  const e=selEls().length===1?selEls()[0]:null,data=settingsOf(e);
  waves=[];masks=[];sel=null;mode=tool='free';draft=[];drag=null;target=null;hist=[];redo=[];dirty=false;brush={};opt={...OPT};
  if(data){const kx=e.w/data.w,ky=e.h/data.h,abs=P=>P.map(p=>[e.x+p[0]*kx,e.y+p[1]*ky]);
    waves=data.waves.map(a=>({...DEF(),sm:0,...a,core:a.grad===undefined?0:a.core,type:'air',pts:abs(a.shape==='circle'&&!a.box?(([[x,y],[X,Y]])=>{const R=Math.hypot(X-x,Y-y);return[[x-R,y-R],[x+R,y+R]]})(a.pts):a.pts),box:true,cache:null}));masks=data.masks.map(P=>({type:'mask',pts:abs(P)}));
    opt={...opt,...data.opt};if(data.opt.smooth===undefined)Object.assign(opt,{fps:25,stop:false,smooth:false,hd:true});target=e;mode=null;sel=waves[0]||null;}
  sel_([]);refresh();
  /* only image, image switch and animation cells stay visible while drawing */
  hideSty.textContent=S.els.filter(x=>!/^(image|digitalimage|digitalanimation)$/.test(x.type)||x===target).map(x=>'#page .el[data-uid="'+x.uid+'"]{display:none!important}').join('')+'#page .grp,#page .ncn{display:none!important}';
  on=true;grab();page.appendChild(ov);const pp=document.getElementById('pp');pp.appendChild(panel);pp.classList.add('ws-on');document.body.classList.add('ws-active');ui();raf=requestAnimationFrame(paint)}
function exit(){if(!on)return;on=false;cancelAnimationFrame(raf);ov.remove();panel.remove();hideSty.textContent='';document.getElementById('pp').classList.remove('ws-on');document.body.classList.remove('ws-active');mode=null;draft=[];drag=null;
  if(target&&S.els.includes(target)){sel_(target.uid);refresh()}}
/* sel is the editor's selection (declared in app.js); this module's own "sel" shadows it, so reach it through window.__wsSelect */
sel_=u=>window.__wsSelect([].concat(u));

/* ---------- wiring ---------- */
const st=document.createElement('style');st.textContent=`
#wsOv{position:absolute;left:0;top:0;z-index:999;cursor:crosshair;touch-action:none}
#pp.ws-on>:not(#wsPanel){display:none!important}
#wsPanel{display:flex;flex-direction:column;flex:1;min-height:0;height:100%;font-size:12px}
#wsPanel .ws-top{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;font-size:14px;border-bottom:1px solid var(--line,#8884)}
#wsPanel .ws-body{flex:1;min-height:0;overflow:auto;padding:0 12px 12px}
#wsPanel h4{margin:14px 0 8px;font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--mute)}
#wsPanel summary{cursor:pointer;font-weight:600;padding:10px 0;border-top:1px solid var(--line,#8884);margin-top:10px}
#wsPanel .ws-tools{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
#wsPanel .ws-tool{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px;border:1px solid var(--line,#8884);border-radius:8px;background:none;color:inherit;font:inherit;cursor:pointer}
#wsPanel .ws-tool i{font-style:normal;font-size:18px;line-height:1.1}
#wsPanel .ws-tool.on{border-color:var(--acc);background:var(--accbg);color:var(--acc);font-weight:700}
#wsPanel .ws-tool small{color:var(--mute);font-size:9px}
#wsPanel .ws-info{color:var(--mute);font-size:11px;text-align:center}
#wsPanel .ws-hint{color:var(--mute);margin:8px 0;line-height:1.45;min-height:34px}
#wsPanel .ws-row{display:flex;gap:6px;margin:6px 0}#wsPanel .ws-row>*{flex:1}
#wsPanel .ws-chips{display:flex;flex-wrap:wrap;gap:4px}#wsPanel .ws-chip{border-left:4px solid var(--c);padding:3px 8px}
#wsPanel .ws-air{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#wsPanel .ws-air .b{text-align:left;padding:7px 8px 11px;background-image:var(--g);background-repeat:no-repeat;background-size:100% 4px;background-position:bottom}
#wsPanel .ws-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:8px 0}#wsPanel .ws-seg .b{padding:5px 0}
#wsPanel .ws-s{display:grid;grid-template-columns:1fr auto;margin:8px 0;row-gap:2px}#wsPanel .ws-s input{grid-column:1/-1;width:100%;margin:0;accent-color:var(--acc)}#wsPanel output{color:var(--mute)}
#wsPanel .ws-f{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:7px 0}#wsPanel select{min-width:130px}
#wsPanel .b.on{outline:2px solid var(--acc);outline-offset:-2px;color:inherit;background-color:var(--accbg)}
body.ws-active #v2empty{display:none!important}
#wsPanel .ws-foot{padding:6px 12px 10px;border-top:1px solid var(--line,#8884)}
#wsPanel .ws-go{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:700}#wsPanel .ws-big{padding:11px;font-size:13px}`;
document.head.appendChild(st);hideSty=document.head.appendChild(document.createElement('style'));
ov=mk(1,1);ov.id='wsOv';ovx=ov.getContext('2d');panel=document.createElement('div');panel.id='wsPanel';
ov.addEventListener('pointerdown',down);ov.addEventListener('pointermove',move);ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);
/* keep the editor's own canvas handlers away while drawing */
for(const t of['pointerdown','pointermove','pointerup','mousedown','mouseup','click'])ov.addEventListener(t,ev=>ev.stopPropagation());
ov.addEventListener('dblclick',ev=>{ev.stopPropagation();if(mode==='duct'){finish();return}if(mode||!sel||sel.type!=='air'||sel.shape==='circle')return;const p=at(ev);let best=0,bd=1e9;
  for(let i=0;i<sel.pts.length-1;i++){const a=sel.pts[i],b=sel.pts[i+1],d=Math.hypot(p[0]-a[0],p[1]-a[1])+Math.hypot(p[0]-b[0],p[1]-b[1])-Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<bd){bd=d;best=i}}
  snap();sel.pts.splice(best+1,0,p);sel.cache=null;ui()});
ov.addEventListener('contextmenu',ev=>{ev.preventDefault();ev.stopPropagation();if(mode||!sel||sel.type!=='air'||sel.pts.length<3)return;const p=at(ev),i=sel.pts.findIndex(q=>near(p,q,14));if(i>=0){snap();sel.pts.splice(i,1);sel.cache=null;ui()}});
window.addEventListener('keydown',ev=>{if(!on)return;const c=ev.ctrlKey||ev.metaKey,k=ev.key.toLowerCase();
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(ev.target.tagName)&&ev.key!=='Escape'&&!c){ev.stopImmediatePropagation();return}
  const tk={f:'free',l:'line',d:'duct',c:'circle',v:null};
  if(!busy&&!drag&&!c&&!ev.altKey&&k in tk)start(tk[k]);
  else if(ev.key===' '){ev.preventDefault();if(!ev.repeat){paused=!paused;ui()}}
  else if(c&&k==='d'){ev.preventDefault();const b=[...panel.querySelectorAll('button')].find(x=>x.textContent==='⧉ Copy');if(b)b.click()}
  else if(busy)ev.preventDefault();
  else if(ev.key==='Escape'){if(mode){start(null)}else close_()}
  else if(ev.key==='Enter'){ev.preventDefault();finish()}
  else if(c&&k==='z'){ev.preventDefault();ev.shiftKey?redo_():undo_()}
  else if(c&&k==='y'){ev.preventDefault();redo_()}
  else if(ev.key==='Delete'||ev.key==='Backspace'){ev.preventDefault();if(mode){draft.pop();ui()}else remove()}
  else if(!c&&ev.key.startsWith('Arrow')){ev.preventDefault();
    if(sel&&sel.type==='air'&&!busy&&!mode){const d=ev.shiftKey?10:1,[dx,dy]=shift(sel,({ArrowLeft:-d,ArrowRight:d})[ev.key]||0,({ArrowUp:-d,ArrowDown:d})[ev.key]||0);
      if(!ev.repeat)snap();sel.pts=sel.pts.map(q=>[q[0]+dx,q[1]+dy]);sel.cache=null}}
  ev.stopImmediatePropagation()},true);
CMD.wave=enter;
RIB.home.push(['Animation',[['〰 Air Wave','wave','Draw an air wave and add it as an Animation cell. Select a wave cell first to edit it.']]]);
renderRibbon();
})();
