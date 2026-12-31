// Rainbow kit: frame mouldings shaded from a height map, the wall of corners, the 3D sign. No library.
const Kit=(()=>{
const S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}, B=(c,w,x)=>Math.max(0,1-((x-c)/w)**2)**.5||0;
const N=(x,y)=>{const f=Math.sin(x*127.1+y*311.7)*43758.5453;return f-Math.floor(f)};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=S(0,1,x-i),b=S(0,1,y-j);return (N(i,j)*(1-a)+N(i+1,j)*a)*(1-b)+(N(i,j+1)*(1-a)+N(i+1,j+1)*a)*b};
// height h(u,v): u 0 outside edge, 1 inside edge. v along the wood, in widths.
const leaf=(u,v)=>{const p=((v*1.6)%1+1)%1-.5,c=(u-.45)/.27; if(Math.abs(c)>1)return 0; const r=Math.hypot(p*1.5,c*.85); return .16*Math.max(0,Math.cos(r*7))*(1-c*c)+.05*Math.cos(Math.atan2(c,p)*6)*S(.9,.2,r)};
const kinds={
 gold:{name:'Carved gold',col:[196,148,62],dark:[70,40,12],shine:1.1,h:(u,v)=>.22*B(.08,.09,u)+.2*S(.16,.3,u)*S(.98,.7,u)+leaf(u,v)+.13*B(.8,.05,u)+.1*B(.93,.06,u),t:(u,v)=>.88+.2*noise(v*3,u*5)},
 black:{name:'Black with a gold edge',col:[34,33,35],dark:[6,6,8],shine:.75,h:u=>.34*S(0,.32,u)*S(1.15,.5,u)+.1*B(.92,.07,u),t:()=>1,edge:[205,158,72]},
 silver:{name:'Silver leaf',col:[178,180,178],dark:[62,62,66],shine:1.15,h:(u,v)=>.3*B(.5,.62,u)+.1*B(.1,.08,u),t:(u,v)=>.93+.09*noise(v*1.3,u*22)-(((v*.62)%1)<.012?.05:0)},
 walnut:{name:'Walnut',col:[104,64,38],dark:[38,20,10],shine:.45,h:u=>.3*S(0,.2,u)-.18*B(.55,.3,u)+.1*B(.92,.08,u),t:(u,v)=>.76+.4*noise(u*26,v*1.3)+.1*noise(u*70,v*3)},
 cherry:{name:'Cherry',col:[134,48,30],dark:[50,12,8],shine:.7,h:u=>.36*B(.42,.44,u)+.1*B(.92,.08,u),t:(u,v)=>.8+.34*noise(u*20,v*1.1)},
 rope:{name:'Gold rope',col:[212,170,92],dark:[92,56,18],shine:.95,h:(u,v)=>.18*S(0,.15,u)+.17*B(.5,.2,u)*(.6+.4*Math.sin((v*4+u*2)*6.283))+.12*B(.9,.08,u),t:()=>1},
 oak:{name:'Light oak',col:[190,146,94],dark:[96,62,32],shine:.35,h:u=>.24*S(0,.1,u)*S(1.05,.9,u),t:(u,v)=>.8+.34*noise(u*30,v*1.2)},
 pewter:{name:'Pewter',col:[96,98,100],dark:[28,28,32],shine:1,h:(u,v)=>.3*S(0,.45,u)*S(1.1,.75,u)+.06*Math.sin(u*38)*S(.2,.3,u)*S(.72,.6,u),t:(u,v)=>.9+.16*noise(v*5,u*4)}};
const Lx=-.45,Ly=-.62,Lz=.64;
// map(x,y) gives [u,v,ax,ay,bx,by]: across direction and along direction on screen, or null outside
function shade(w,h,kind,map){const K=kinds[kind],c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),I=g.createImageData(w,h),d=I.data,E=.012;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const m=map(x+.5,y+.5);if(!m)continue;const [u,v,ax,ay,bx,by,al=1]=m;
  const H=K.h(u,v),du=(K.h(u+E,v)-H)/E,dv=(K.h(u,v+E)-H)/E,k=1.15;let nx=-k*(du*ax+dv*bx),ny=-k*(du*ay+dv*by),l=1/Math.hypot(nx,ny,1);nx*=l;ny*=l;
  const D=Math.max(0,nx*Lx+ny*Ly+l*Lz),r=2*D*l-Lz,R=Math.max(0,.25*(2*D*nx-Lx)+.1*(2*D*ny-Ly)+.97*r),sp=Math.pow(R,26)*K.shine*150+Math.pow(R,5)*K.shine*26,T=K.t(u,v),q=Math.min(1,.12+D*1.12);
  const col=K.edge&&u>.86?K.edge:K.col;for(let j=0;j<3;j++)d[i+j]=(K.dark[j]+(col[j]*T*1.18-K.dark[j])*q)+sp*(j==2?.8:1);d[i+3]=255*al}
 g.putImageData(I,0,0);return c}
const Q=Math.SQRT1_2;
const corner=(kind,W,len)=>{const L=W*len,s=Math.ceil(2*L*Q),h=Math.ceil(L*Q+W*Q)+1;return shade(s,h,kind,(x,y)=>{const X=x-s/2,a=(X+y)*Q,b=(y-X)*Q,u=Math.min(a,b)/W,v=Math.max(a,b)/W;if(u<0||u>1||v>len)return null;const al=Math.min(1,Math.min(a,b)+.5,W-Math.min(a,b)+.5);return a<b?[u,v,Q,Q,-Q,Q,al]:[u,v,-Q,Q,Q,Q,al]})};
const face=(kind,w,h,W)=>shade(w,h,kind,(x,y)=>{const t=y,b=h-y,l=x,r=w-x,m=Math.min(t,b,l,r);if(m>W)return null;const u=m/W;return m==t?[u,x/W,0,1,1,0]:m==b?[u,x/W,0,-1,1,0]:m==l?[u,y/W,1,0,0,1]:[u,y/W,-1,0,0,1]});
// wall: columns of corner samples on dark green, like behind their counter
function wall(cv,{col=74,order=Object.keys(kinds),dpr=Math.min(2,devicePixelRatio||1),pick}={}){const w=cv.clientWidth,h=cv.clientHeight,g=cv.getContext('2d');cv.width=w*dpr;cv.height=h*dpr;g.fillStyle='#12302a';g.fillRect(0,0,cv.width,cv.height);
 const n=Math.ceil(w/col)+1,x0=(w-n*col)/2,cache={};
 for(let i=0;i<n;i++){const k=order[i%order.length],W=col*(.3+.05*((i*7)%3)),len=(col*.95/2/Q)/W,key=k+W;const c=cache[key]||(cache[key]=corner(k,Math.round(W*dpr),len));const step=W*Q*2*.93,cx=x0+i*col+col/2,off=((i*37)%23)-40;
  for(let y=off;y<h+40;y+=step){g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=5*dpr;g.shadowOffsetY=3*dpr;g.drawImage(c,cx*dpr-c.width/2,y*dpr);g.restore()}}
 cv.onclick=e=>{const r=cv.getBoundingClientRect(),i=Math.floor((e.clientX-r.left-x0)/col);pick&&pick(order[((i%order.length)+order.length)%order.length])}}
// light board: words made of lamps
function lamps(cv,lines){const w=132,h=46,t=document.createElement('canvas');t.width=w;t.height=h;const q=t.getContext('2d',{willReadFrequently:true});q.fillStyle='#000';q.textAlign='center';q.textBaseline='middle';q.font='bold 21px "Times New Roman",serif';lines.forEach((s,i)=>q.fillText(s,w/2,12+i*22,w-6));
 const a=q.getImageData(0,0,w,h).data,z=6;cv.width=w*z;cv.height=h*z;const g=cv.getContext('2d');g.fillStyle='#fdfdf8';g.fillRect(0,0,cv.width,cv.height);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const on=a[(y*w+x)*4+3]>110;g.fillStyle=on?'#b23c00':'#f4f4ee';g.beginPath();g.arc(x*z+3,y*z+3,on?3:1.6,0,7);g.fill();if(on){g.fillStyle='#f08a1c';g.beginPath();g.arc(x*z+2.7,y*z+2.7,1.2,0,7);g.fill()}}}
const sun=`<svg viewBox="0 0 60 60"><g fill="#c4551b">${Array.from({length:16},(_,i)=>`<path d="M30 30 L27.6 14 L30 ${i%2?3:8} L32.4 14Z" transform="rotate(${i*22.5} 30 30)"/>`).join('')}</g><circle cx="30" cy="30" r="11" fill="#fbf3dc" stroke="#c4551b" stroke-width="1.5"/></svg>`;
function sign(el,{kind='gold'}={}){
 const W=360,H=420,F=46;el.classList.add('ks');el.innerHTML=`<div class="ks-in" style="width:${W}px;height:${H}px"><div class="ks-f"><div class="ks-sh"></div><i class="wl"></i><i class="wr"></i><i class="wt"></i><i class="wb"></i><div class="ks-mat"><div class="ks-sky"></div></div><i class="il"></i><i class="ir"></i><i class="it"></i><i class="ib"></i><div class="ks-face"></div></div>
 <div class="ks-s" role="img" aria-label="Sign: Sun Plaza. Welcome to Sun Plaza. Rainbow Art and Framing"><i class="post p1"></i><i class="post p2"></i>${[0,1,2,3,4,5].map(i=>`<div class="cap" style="transform:translateZ(${i*3-9}px)">${i==5?`<div class="cap2">${sun}<b>Sun Plaza</b></div>`:''}</div>`).join('')}
 <div class="box led"><canvas></canvas><i class="l"></i><i class="r"></i><i class="bt"></i></div><div class="box pan"><div><b>Rainbow</b><span>Art &amp; Framing</span></div><i class="l"></i><i class="r"></i><i class="bt"></i></div></div></div>`;
 lamps(el.querySelector('.led canvas'),['WELCOME TO','SUN PLAZA']);
 const fr=el.querySelector('.ks-f'),sg=el.querySelector('.ks-s'),inn=el.querySelector('.ks-in'),faceEl=el.querySelector('.ks-face');
 const api={kind,set(k){api.kind=k;const c=face(k,W*2,H*2,F*2);faceEl.replaceChildren(c);const m=kinds[k].col.map(v=>Math.round(v*.5));el.style.setProperty('--edge',`rgb(${m})`);el.dispatchEvent(new CustomEvent('frame',{detail:k,bubbles:true}))},stop:false};
 api.set(kind);const fit=()=>{const s=Math.min(el.clientWidth/(W*1.16),el.clientHeight/(H*1.1));inn.style.setProperty('--s',s)};fit();new ResizeObserver(fit).observe(el);
 let t0=performance.now(),drag=null,ex=0,ey=0,tx=0,ty=0,time=0,last=t0;const calm=matchMedia('(prefers-reduced-motion: reduce)').matches?.8:1;
 el.addEventListener('pointerdown',e=>{drag=[e.clientX-tx*150,e.clientY+ty*150]});addEventListener('pointermove',e=>{if(drag){tx=Math.max(-1.6,Math.min(1.6,(e.clientX-drag[0])/150));ty=Math.max(-.8,Math.min(.8,-(e.clientY-drag[1])/150))}});addEventListener('pointerup',()=>{drag=null});
 (function tick(n){const dt=Math.min(300,n-last);last=n;if(!api.stop&&!drag){time+=dt;tx*=.985;ty*=.985}ex+=(tx-ex)*.12;ey+=(ty-ey)*.12;
  const inA=S(900,3200,time),a=Math.sin((time-900)/9000*6.283)*inA*calm;
  fr.style.transform=`rotateY(${-13*a+ex*-10}deg) rotateX(${2*a*.6+ey*8}deg)`;sg.style.transform=`translateZ(${58*S(700,2600,time)+2}px) rotateY(${19*a+ex*16}deg) rotateX(${-1.5*a+ey*-8}deg)`;requestAnimationFrame(tick)})(t0);
 return api}
return{kinds,corner,face,wall,sign,shade}})();
