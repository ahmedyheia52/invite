(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const EVENT=Date.parse('2027-02-12T20:00:00+02:00');
const RSVP_ENDPOINT=''; // e.g. 'https://example.com/rsvp'

/* cover: one timeline; a second tap or Escape skips */
const cover=$('#cover'),main=$('main'),foot=$('footer');let start=0,done=false;
main.inert=foot.inert=true;document.body.style.overflow='hidden';
const step=(p,a,b)=>{const t=Math.min(1,Math.max(0,(p-a)/(b-a)));return t*t*(3-2*t)};
function finish(){if(done)return;done=true;cover.remove();main.inert=foot.inert=false;document.body.style.overflow='';measure()}
function play(now){if(done)return;const p=(now-start)/2000;if(p>=1)return finish();
 const f=step(p,0,.4),flap=$('.flap'),peek=$('.peek'),up=step(p,.35,.8);
 flap.style.transform=`rotateX(${180*f}deg)`;flap.style.zIndex=f>.5?0:3;
 $('.rib.r').style.transform=`translateX(${step(p,.05,.4)*120}%)`;$('.rib.l').style.transform=`translateX(${-step(p,.05,.4)*120}%)`;
 $('.bow').style.opacity=1-step(p,0,.25);
 peek.style.transform=`translateY(${-125*up}px)`;peek.style.boxShadow=`0 ${24-18*up}px ${34-24*up}px #46564255`;
 cover.style.opacity=1-step(p,.8,1);requestAnimationFrame(play)}
$('#open').onclick=()=>{if(calm||start)return finish();start=performance.now();requestAnimationFrame(play)};
addEventListener('keydown',e=>{if(e.key==='Escape')finish()});

/* countdown */
const cells=$$('#count b');
function roll(el,ch){const old=el.dataset.v;if(old===ch)return;el.dataset.v=ch;
 el.innerHTML=`<span>${old??ch}</span><span>${ch}</span>`;
 if(old===undefined||calm){el.innerHTML=`<span>${ch}</span>`;return}
 el.firstChild.animate([{marginTop:0},{marginTop:'-1.3em'}],{duration:450,easing:'cubic-bezier(.3,1.3,.5,1)',fill:'forwards'})}
function tick(){let s=Math.max(0,Math.floor((EVENT-Date.now())/1000));
 [s/86400,s/3600%24,s/60%60,s%60].forEach((v,i)=>{const t=String(Math.floor(v)).padStart(2,'0'),c=cells[i];
  while(c.children.length<t.length)c.append(Object.assign(document.createElement('span'),{className:'dg'}));
  while(c.children.length>t.length)c.lastChild.remove();
  [...t].forEach((d,j)=>roll(c.children[j],d))})}
tick();setInterval(tick,1000);

/* parallax and strip: positions cached, never read per frame */
const scenes=$$('.scene').map(el=>({el,items:[...el.querySelectorAll('[data-d]')]})),strip=$('.strip'),track=$('#track'),imgs=$$('#track img');
let vh,travel,sTop,sLen,last=-1;
function measure(){vh=innerHeight;for(const s of scenes){s.top=s.el.getBoundingClientRect().top+scrollY;s.h=s.el.offsetHeight}
 sTop=strip.getBoundingClientRect().top+scrollY;sLen=strip.offsetHeight-vh;travel=Math.max(0,track.scrollWidth-innerWidth);last=-1}
function frame(){const y=scrollY;if(y!==last){last=y;
 for(const s of scenes){const p=Math.max(-1,Math.min(1,(s.top+s.h/2-y-vh/2)/vh)),q=Math.max(0,p);
  for(const e of s.items)e.style.transform=`translate3d(0,${p*e.dataset.d}px,0) scale(${1-q*.08})`}
 const p=Math.max(0,Math.min(1,(y-sTop)/sLen));track.style.transform=`translate3d(${p*travel}px,0,0)`;
 imgs.forEach((im,i)=>im.style.transform=`translateY(${(p-.5)*(i%2?50:-30)}px)`)}
 requestAnimationFrame(frame)}
addEventListener('resize',measure);addEventListener('load',measure);new ResizeObserver(measure).observe(document.body);
if(!calm){measure();requestAnimationFrame(frame)}

const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)));$$('.rule').forEach(r=>io.observe(r));

/* petals */
if(!calm){const box=$('.petals');for(let i=0;i<9;i++){const p=box.appendChild(document.createElement('i'));p.style.left=i*11+'%';
 const x=i%2?40:-40;p.animate([{transform:'translate(0,-30px) rotate(0)'},{transform:`translate(${x}px,300px) rotate(200deg)`},{transform:'translate(0,640px) rotate(400deg)'}],{duration:9000+i*700,delay:-i*1300,iterations:Infinity})}}

/* RSVP: replace nothing but send() */
async function send(data){if(!RSVP_ENDPOINT)return;const r=await fetch(RSVP_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw Error(r.status)}
const form=$('#form'),thanks=$('#thanks'),name=$('#name'),err=$('#err');
form.onsubmit=async e=>{e.preventDefault();const n=name.value.trim();name.setAttribute('aria-invalid',!n);
 if(!n){err.textContent='اكتب اسمك علشان نقدر نأكد حضورك.';name.focus();return}
 err.textContent='';try{await send({name:n,guests:$('#guests').value})}catch{err.textContent='التأكيد ما وصلش. جرّب تاني.';return}
 $('#who').textContent=n;$('#num').textContent=$('#guests').value;form.hidden=true;thanks.hidden=false;thanks.focus()};
$('#edit').onclick=e=>{e.preventDefault();thanks.hidden=true;form.hidden=false;name.focus()};
})();

/* ================= v5 additions ================= */
(()=>{
const $=s=>document.querySelector(s);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* strip counter + progress hairline */
const strip=$('.strip'), track=$('#track'), ctr=$('#ctr'), pline=$('#pline');
let sTop=0, sLen=1;
function measureStrip(){
  if(!strip) return;
  sTop=strip.getBoundingClientRect().top+scrollY;
  sLen=Math.max(1,strip.offsetHeight-innerHeight);
}
measureStrip(); addEventListener('resize',measureStrip); addEventListener('load',measureStrip);
let lastP=-1;
function stripUI(){
  if(!strip) return;
  const p=Math.max(0,Math.min(1,(scrollY-sTop)/sLen));
  if(Math.abs(p-lastP)>0.001){
    lastP=p;
    pline.style.width=(p*100).toFixed(1)+'%';
    const n=Math.min(4,Math.max(1,Math.round(p*3)+1));
    ctr.textContent='0'+n;
  }
  requestAnimationFrame(stripUI);
}
if(!calm) requestAnimationFrame(stripUI);

/* petals: real physics on a canvas clipped to the RSVP box */
const box=$('.box'), canvas=$('#pc');
const ctx=canvas&&canvas.getContext?canvas.getContext('2d'):null;
let P=[],run=false,raf=0,W=0,H=0;
function fit(){
  if(!canvas||!ctx) return null;
  const r=box.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(r.width*dpr); canvas.height=Math.round(r.height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0); W=r.width; H=r.height; return r;
}
function seed(top){
  return {x:(Math.random()<.62?Math.random()*W*.42:Math.random()*W), y:top?-14-Math.random()*50:Math.random()*H*.5,
    vx:(Math.random()-.5)*.45, vy:.3+Math.random()*.5,
    r:4.5+Math.random()*4, a:Math.random()*6.28, va:(Math.random()-.5)*.045,
    sw:.012+Math.random()*.018, ph:Math.random()*6.28,
    tone:Math.random()>.42};
}
function draw(p){
  ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a);
  ctx.beginPath(); ctx.moveTo(0,-p.r);
  ctx.bezierCurveTo(p.r*.95,-p.r*.55,p.r*.8,p.r*.75,0,p.r);
  ctx.bezierCurveTo(-p.r*.8,p.r*.75,-p.r*.95,-p.r*.55,0,-p.r);
  ctx.closePath();
  ctx.fillStyle=p.tone?'rgba(168,143,85,.55)':'rgba(251,248,239,.96)';
  ctx.fill();
  ctx.strokeStyle=p.tone?'rgba(70,86,66,.35)':'rgba(168,143,85,.45)';
  ctx.lineWidth=.6; ctx.stroke(); ctx.restore();
}
function zones(){
  const b=box.getBoundingClientRect(); const out=[];
  const els=[box.querySelector('h2'),box.querySelector('.rule'),box.querySelector('form'),box.querySelector('#thanks')];
  els.forEach(e=>{if(!e||e.hasAttribute('hidden')||getComputedStyle(e).display==='none')return;
    const r=e.getBoundingClientRect(); if(!r.width)return;
    out.push({x:r.left-b.left-8,y:r.top-b.top-8,w:r.width+16,h:r.height+16});});
  return out;
}
function loop(){
  if(!run) return;
  ctx.clearRect(0,0,W,H);
  const Z=zones();
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H);
  for(const z of Z) ctx.rect(z.x,z.y,z.w,z.h);
  ctx.clip('evenodd');
  for(let i=0;i<P.length;i++){
    const p=P[i]; p.ph+=p.sw; p.x+=p.vx+Math.sin(p.ph)*.55; p.y+=p.vy; p.a+=p.va;
    if(p.y>H+16){P[i]=seed(true);continue}
    draw(p);
  }
  ctx.restore();
  raf=requestAnimationFrame(loop);
}
function start(){
  if(calm||!ctx) return;
  if(!fit()) return;
  if(!P.length){P=[];for(let i=0;i<22;i++)P.push(seed(false))}
  if(!run){run=true;loop()}
}
function stop(){run=false;cancelAnimationFrame(raf);if(ctx)ctx.clearRect(0,0,W,H);P=[]}
addEventListener('resize',()=>{if(run)fit()});

/* hook the thank-you state */
const form=$('#form'), thanks=$('#thanks');
if(form&&thanks){
  new MutationObserver(()=>{
    if(!thanks.hidden){ fit(); setTimeout(start,120); } else stop();
  }).observe(thanks,{attributes:true,attributeFilter:['hidden']});
}
})();
