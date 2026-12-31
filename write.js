// writes the thank-you notes stroke by stroke. Needs notes-data.js
const Write=(()=>{const rnd=n=>{const f=Math.sin(n*91.7)*43758.5;return f-Math.floor(f)};
// how each person writes: size, pen width, extra width on the way down, ink, seconds
const HOW=[{size:38,base:1.7,press:.4,ink:'#1c3d94',sec:8,jit:1,lh:44},{size:37,base:1.15,press:2.1,ink:'#17233f',sec:9,jit:.25,lh:62},{size:47,base:2.15,press:1.15,ink:'#2a2a2c',sec:5.5,jit:1.6,lh:52,hard:1},{size:36,base:1.25,press:.7,ink:'#20242b',sec:12,jit:1,lh:50},{size:50,base:.9,press:2.9,ink:'#7a1c30',sec:10,jit:.3,lh:62}];
function build(i,w){const n=NOTES[i],h=HOW[i],F=HANDS[n.font],k=w<430?.74:w<560?.88:1,size=h.size*k,s=size/1000,lh=(i==0||i==2)?h.lh:h.lh*k,wd=t=>[...t].reduce((a,c)=>a+F[c][0]*s,0),sp=F[' '][0]*s*(n.font=='EMSBrush'?1:.85);
 let x=0,y=(i==0?33:i==2?44:size*1.05),P=[],T=0,id=0;const words=n.text.split(' ');
 words.forEach(word=>{const W=wd(word);if(x&&x+W>w-4){x=(rnd(y)*8*h.jit)*k;y+=lh}
  for(const ch of word){id++;const [adv,st]=F[ch],r=(rnd(id)-.5)*.045*h.jit,q=1+(rnd(id+500)-.5)*.07*h.jit,dy=(rnd(id+900)-.5)*3*h.jit*k,ph=rnd(id+77)*6.3;
   st.forEach(a=>{const pts=[];for(let j=0;j<a.length;j+=2){let u=a[j]*s*q,v=-a[j+1]*s*q;u+=Math.sin(v*.12+ph)*.7*h.jit*k;v+=Math.sin(u*.14+ph*2)*.6*h.jit*k;pts.push([x+u-v*r*.6,y+v+u*r+dy])}
    const out=[];for(let j=0;j<pts.length-1;j++){const a0=pts[Math.max(0,j-1)],a1=pts[j],a2=pts[j+1],a3=pts[Math.min(pts.length-1,j+2)],L=Math.hypot(a2[0]-a1[0],a2[1]-a1[1]),m=Math.max(1,Math.ceil(L/1.3));for(let e=0;e<m;e++){const t=e/m,c=d=>.5*(2*a1[d]+(a2[d]-a0[d])*t+(2*a0[d]-5*a1[d]+4*a2[d]-a3[d])*t*t+(3*a1[d]-a0[d]-3*a2[d]+a3[d])*t*t*t);out.push([c(0),c(1)])}}out.push(pts[pts.length-1]);
    let len=[0];for(let j=1;j<out.length;j++)len[j]=len[j-1]+Math.hypot(out[j][0]-out[j-1][0],out[j][1]-out[j-1][1]);const tot=len[len.length-1]||1;T+=9;let pw=0;
    out.forEach((o,j)=>{const b=out[Math.max(0,j-1)],f=out[Math.min(out.length-1,j+1)],dn=Math.max(0,(f[1]-b[1])/(Math.hypot(f[0]-b[0],f[1]-b[1])||1)),en=Math.min(1,.42+Math.min(len[j],tot-len[j]+(i==2?9:0))/(.14*size));let wi=(h.base+h.press*dn)*en*size/34;if(tot<3)wi=h.base*size/27;pw=j?pw*.7+wi*.3:wi;const z=out[Math.max(0,j-3)],tn=j>3?Math.abs(Math.atan2((o[0]-b[0])*(b[1]-z[1])-(o[1]-b[1])*(b[0]-z[0]),(o[0]-b[0])*(b[0]-z[0])+(o[1]-b[1])*(b[1]-z[1])))||0:0;T+=(j?len[j]-len[j-1]:1)*(1+Math.min(2,tn*2.2));P.push([o[0],o[1],pw,T,j?1:0])})});
   x+=adv*s;if('.!'.includes(ch))T+=90;if(ch==',')T+=40}
  x+=sp;T+=16});
 return{P,T,h:y+size*.55}}
function ink(s,to){const i=s.i,h=HOW[i],g=s.g,P=s.P;let a=s.at;for(;a<P.length&&P[a][3]<=to;a++){const p=P[a],b=p[4]?P[a-1]:p;
  if(h.hard){g.strokeStyle='#fffbe038';g.lineWidth=p[2]+1.2;g.beginPath();g.moveTo(b[0]+1.3,b[1]+1.5);g.lineTo(p[0]+1.31,p[1]+1.5);g.stroke();g.strokeStyle='#3a383499';g.lineWidth=p[2]*.8;g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(p[0]+.01,p[1]);g.stroke();for(let q=0;q<9;q++){const r1=rnd(a*13+q),r2=rnd(a*17+q*3);g.fillStyle=`rgba(28,28,32,${.25+.5*rnd(a+q*7)})`;g.fillRect(p[0]+(r1-.5)*p[2]*1.25,p[1]+(r2-.5)*p[2]*1.25,1,1)}}
  else{g.strokeStyle=h.ink;g.lineWidth=p[2];g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(p[0]+.01,p[1]);g.stroke()}}
 s.at=a;return a?P[a-1]:P[0]}

function note(i,c){ // c: the canvas; its parent is the paper
 const p=c.parentElement,h=HOW[i];
 const s={i,c,done:0,run:0};
 s.prep=()=>{const q=getComputedStyle(p),w=p.clientWidth-parseFloat(q.paddingLeft)-parseFloat(q.paddingRight),D=Math.min(2,devicePixelRatio||1),b=build(i,w),pad=30;Object.assign(s,b,{D,at:0,pad,done:0});c.width=(w+pad*2)*D;c.height=(b.h+pad*2)*D;c.style.cssText=`width:${w+pad*2}px;height:${b.h+pad*2}px;margin:-${pad}px`;const g=c.getContext('2d');g.setTransform(D,0,0,D,pad*D,pad*D);g.lineCap=g.lineJoin='round';s.g=g;p.classList.remove('done')};
 s.finish=()=>{s.all=1;if(!s.run){ink(s,1e9);s.done=1;p.classList.add('done')}};
 s.write=()=>{if(s.run||s.done)return;s.run=1;s.all=0;const rate=s.T/(h.sec*1000);let t=0,l=performance.now();
  (function f(n){t+=Math.min(500,n-l);l=n;ink(s,s.all?1e9:Math.max(0,t-250)*rate);
   if(s.at<s.P.length)requestAnimationFrame(f);else{s.run=0;s.done=1;p.classList.add('done');}})(l)};
 s.again=()=>{if(!s.run){s.prep();s.write()}};
 let lw=innerWidth,rt;addEventListener('resize',()=>{if(innerWidth==lw)return;lw=innerWidth;clearTimeout(rt);rt=setTimeout(()=>{if(s.run)s.all=1;setTimeout(()=>{const d=s.done;s.prep();if(d)s.finish()},60)},250)});
 s.prep();return s}
// one short line in a given handwriting, for the wedding mat
function line(g,font,text,x,y,size,rot,col,w){const F=HANDS[font],s=size/1000;g.save();g.translate(x,y);g.rotate(rot);g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';let X=-[...text].reduce((a,c)=>a+F[c][0]*s,0)/2;for(const ch of text){const[a,st]=F[ch];st.forEach(p=>{g.beginPath();for(let j=0;j<p.length;j+=2)g[j?'lineTo':'moveTo'](X+p[j]*s,-p[j+1]*s);if(p.length<=4)g.lineTo(X+p[p.length-2]*s+.1,-p[p.length-1]*s);g.stroke()});X+=a*s}g.restore()}
return{note,line}})();
