(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const EVENT=Date.parse('2027-02-12T20:00:00+02:00');
const RSVP_ENDPOINT=''; // e.g. 'https://example.com/rsvp'

/* ---------- v6: sealed opening ---------- */
const cover=$('#cover'),main=$('main'),foot=$('footer'),hero=$('#hero'),flying=$('#flying'),
      env=$('#env'),flap=$('#flap'),seal=$('#seal'),bits=$('#bits'),snd=$('#snd'),unmuteBtn=$('#unmute');
let started=false,done=false,t0=0,parts=[],G={};
main.inert=foot.inert=true;document.body.style.overflow='hidden';
const ease=t=>t*t*(3-2*t),outC=t=>1-Math.pow(1-t,3),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

/* three fracture pieces of the same seal artwork */
(function fracture(){
  const svg=document.querySelector('#seal > svg');
  const polys=['polygon(0 0,58% 0,46% 34%,62% 62%,40% 100%,0 100%)',
               'polygon(58% 0,100% 0,100% 46%,62% 62%,46% 34%)',
               'polygon(100% 46%,100% 100%,40% 100%,62% 62%)'];
  $$('.sp').forEach((sp,i)=>{sp.appendChild(svg.cloneNode(true));sp.style.clipPath=polys[i]});
})();

function geo(){
  const e=env.getBoundingClientRect(),f=flying.getBoundingClientRect(),h=hero.getBoundingClientRect();
  const vw=innerWidth,vh=innerHeight,fw=flying.offsetWidth,fh=flying.offsetHeight;
  const s0=Math.min(e.width*.70/fw,e.height*.52/fh);
  G={vw,vh,fw,fh,s0,ex:e.left+e.width/2,ey:e.top+e.height/2,
     x0:e.left+e.width/2-vw/2,y0:e.top+e.height/2-vh/2,
     x1:h.left+h.width/2-vw/2,y1:h.top+h.height/2-vh/2,
     groundY:e.height*.46};
  place(G.x0,G.y0,s0,0);
}
function place(x,y,s,r){flying.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`}

function seedParts(){
  parts=[];
  $$('.sp').forEach((el,i)=>{
    const dir=i===0?-1:1;
    parts.push({el,x:0,y:0,vx:dir*(.10+Math.random()*.10),vy:-.12-Math.random()*.06,gy:G.groundY*(.82+Math.random()*.3),
      a:0,va:dir*(.0016+Math.random()*.0016),rest:false,kind:'piece'});
  });
  for(let i=0;i<7;i++){
    const b=document.createElement('span');
    b.style.left='50%';b.style.top='50%';bits.appendChild(b);
    parts.push({el:b,x:0,y:0,vx:(Math.random()-.5)*.16,vy:-.10-Math.random()*.10,
      a:0,va:0,rest:false,kind:'bit'});
  }
}
function stepParts(dt){
  for(const p of parts){
    if(p.rest) continue;
    p.vy+=.0016*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.a+=p.va*dt;
    const gy=p.gy||G.groundY;
    if(p.y>gy){ p.y=gy; p.vy*=-.26; p.vx*=.55; p.va*=.35;
      if(Math.abs(p.vy)<.02){p.rest=true;p.vy=0;p.vx=0;p.va=0} }
    const op=p.kind==='bit'?clamp(1-(p.y/G.groundY)*.7,0,1):1;
    p.el.style.transform=(p.kind==='bit'?'translate(-50%,-50%) ':'')+`translate(${p.x}px,${p.y}px) rotate(${p.a*57.3}deg)`;
    p.el.style.opacity=op;
  }
}

function play(now){
  if(done) return;
  const T=now-t0, p=clamp(T/3000,0,1);
  const crack=clamp(T/700,0,1);
  if(crack>0&&!parts.length) seedParts();
  if(parts.length) stepParts(Math.min(40,now-(play.last||now))); play.last=now;

  /* 1. seal cracks */
  document.querySelector('#seal > svg').style.opacity=crack>.02?0:1;
  const pfo=clamp((T-1250)/520,0,1);
  $$('.sp').forEach(sp=>{ if(crack>.02) sp.style.opacity=String(1-pfo) });
  bits.style.opacity=String(1-pfo);

  /* 2. cord unties, 3. ribbon unfastens with overshoot */
  const cordP=clamp((T-260)/620,0,1),ribP=clamp((T-520)/680,0,1);
  const cl=$('.cord .cl'),cr=$('.cord .cr'),kn=$('.knot'),rib=$('.ribbon');
  cl.style.transform=`rotate(${-34*outC(cordP)}deg) translateY(${18*cordP*cordP}px)`;
  cr.style.transform=`rotate(${34*outC(cordP)}deg) translateY(${18*cordP*cordP}px)`;
  cl.style.opacity=cr.style.opacity=String(1-clamp((cordP-.55)/.45,0,1));
  kn.style.transform=`scale(${1-.85*outC(cordP)})`; kn.style.opacity=String(1-cordP);
  rib.style.transform=`translateX(${-118*overshootJS(ribP)}%) rotate(${-7*ribP}deg)`;
  rib.style.opacity=1-clamp((ribP-.7)/.3,0,1);

  /* 4. flap opens */
  const fl=clamp((T-880)/620,0,1);
  flap.style.transform=`rotateX(${178*ease(fl)}deg)`;
  flap.style.zIndex=fl>.5?0:4;

  /* 5. card rises out of the envelope to full width, 6. then settles into the hero */
  const rise=clamp((T-1180)/770,0,1),set=clamp((T-1950)/900,0,1);
  flying.style.zIndex=rise>0.4?'6':'1';
  const cap=document.querySelector('.cap'); if(cap) cap.style.opacity=String(1-clamp(T/320,0,1));
  const sRise=G.s0+(1-G.s0)*outC(rise);
  if(set<=0){
    place(G.x0,G.y0-46*outC(rise),sRise,-2.5*outC(rise));
  } else {
    const e=outC(set),y0=G.y0-46;
    place(G.x0+(G.x1-G.x0)*e, y0+(G.y1-y0)*e, 1, 0);
  }
  /* 7. the envelope clears as the card covers it, the hero takes over under the same card */
  const fade=clamp((T-1500)/480,0,1);
  env.style.opacity=String(1-fade);
  const hit=document.getElementById('sealhit'); if(hit) hit.style.opacity=String(1-clamp(T/320,0,1));
  flying.style.setProperty('--po',String(set<.82?1:1-(set-.82)/.18));
  if(set>.8&&!hero.classList.contains('on')) hero.classList.add('on');

  if(p>=1) return finish();
  requestAnimationFrame(play);
}
function overshootJS(t){const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}

function finish(){
  if(done) return; done=true;
  hero.classList.add('on');
  cover.classList.add('gone');
  main.inert=foot.inert=false;document.body.style.overflow='';
  measure();
}
function start(){
  if(started||done) return;
  if(calm) return finish();
  started=true; geo();
  if(snd&&!snd.muted){try{snd.currentTime=0;snd.play()}catch(e){}}
  t0=performance.now(); requestAnimationFrame(play);
}
geo(); addEventListener('resize',()=>{if(!started)geo()});
$('#sealhit').onclick=()=>started?finish():start();
$('#skip').onclick=e=>{e.stopPropagation();finish()};
addEventListener('keydown',e=>{if(e.key==='Escape')finish()});
cover.addEventListener('wheel',()=>{if(started)finish()},{passive:true});
cover.addEventListener('touchmove',()=>{if(started)finish()},{passive:true});

/* sound: muted until the guest taps */
if(snd){ snd.muted=true;
  unmuteBtn.onclick=e=>{e.stopPropagation();
    const on=snd.muted===false?false:true; snd.muted=!on;
    unmuteBtn.setAttribute('aria-pressed',String(on));
    unmuteBtn.querySelector('span').textContent=on?'إيقاف الموسيقى':'موسيقى';
    if(on){ if(!started){try{snd.play().then(()=>snd.pause())}catch(e){}} else {try{snd.play()}catch(e){}} }
    else snd.pause();
  };
}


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
