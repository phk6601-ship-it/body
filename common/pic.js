/* ==================================================================
   그림 무대 — 그림 한 장을 살짝 휘어 움직이고, 그 위에 알갱이와 이름표를 얹는다
   (3D 무대와 같은 이름의 함수를 쓰므로 패널·퀴즈 코드는 그대로 쓴다)
================================================================== */
(()=>{
const NS='http://www.w3.org/2000/svg';
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)), ez=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const base=(document.currentScript&&document.currentScript.src||'').replace(/pic\.js.*$/,'');
const IMG={};
function loadImg(n){ if(IMG[n]) return IMG[n]; const i=new Image(); i.decoding='async'; i.src=base+'img/'+n+'.webp'; return IMG[n]=i; }

/* 휘는 그림 한 장 (WebGL). 쓸 수 없으면 그냥 그림을 그린다 */
class Warp{
  constructor(cv,img,o){ this.cv=cv; this.img=img; this.o=o; const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true}); this.gl=gl; if(!gl){ this.g=cv.getContext('2d'); return; }
    const sh=(t,s)=>{ const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); return x; }; const p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 a;in vec2 u;uniform vec4 v;uniform vec2 r;out vec2 t;void main(){vec2 s=a*v.x+v.yz;gl_Position=vec4(s.x/r.x*2.-1.,1.-s.y/r.y*2.,0.,1.);t=u;}'));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;in vec2 t;uniform sampler2D m;out vec4 c;void main(){c=texture(m,t,-.35);}')); gl.linkProgram(p); gl.useProgram(p); this.p=p;
    const {gx,gy}=o; this.nx=gx.length; this.ny=gy.length; const n=this.nx*this.ny; this.src=new Float32Array(n*2); const uv=new Float32Array(n*2); let k=0; for(const y of gy) for(const x of gx){ this.src[k]=x; uv[k++]=x/o.W; this.src[k]=y; uv[k++]=y/o.H; }
    this.pos=new Float32Array(this.src); const idx=[]; for(let j=0;j<this.ny-1;j++) for(let i=0;i<this.nx-1;i++){ const a=j*this.nx+i,b=a+1,c=a+this.nx,d=c+1; idx.push(a,b,c,b,d,c); } this.cnt=idx.length;
    this.vb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,this.vb); gl.bufferData(gl.ARRAY_BUFFER,this.pos,gl.DYNAMIC_DRAW); const la=gl.getAttribLocation(p,'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
    const ub=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,ub); gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW); const lu=gl.getAttribLocation(p,'u'); gl.enableVertexAttribArray(lu); gl.vertexAttribPointer(lu,2,gl.FLOAT,false,0,0);
    const ib=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
    this.uv=gl.getUniformLocation(p,'v'); this.ur=gl.getUniformLocation(p,'r'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); this.tex=null; }
  upload(){ const gl=this.gl; if(this.tex||!this.img.complete||!this.img.naturalWidth) return !!this.tex; const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    try{ gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.img); }catch(_){ this.flat(); return false; }
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); this.tex=t; return true; }
  flat(){ const c=document.createElement('canvas'); c.className=this.cv.className; this.cv.replaceWith(c); this.cv=c; this.gl=null; this.g=c.getContext('2d'); }
  draw(w,h,r,v,fn){ const cv=this.cv,W=Math.round(w*r),H=Math.round(h*r); if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
    if(!this.gl){ const g=this.g; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,W,H); if(!this.img.complete||!this.img.naturalWidth) return; g.setTransform(v.s*r,0,0,v.s*r,v.x*r,v.y*r); g.imageSmoothingQuality='high'; g.drawImage(this.img,0,0,this.o.W,this.o.H); return; }
    const gl=this.gl; gl.viewport(0,0,W,H); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); if(!this.upload()) return;
    if(fn){ const s=this.src,p=this.pos,o=[0,0]; for(let k=0;k<s.length;k+=2){ fn(s[k],s[k+1],o); p[k]=o[0]; p[k+1]=o[1]; } gl.bindBuffer(gl.ARRAY_BUFFER,this.vb); gl.bufferSubData(gl.ARRAY_BUFFER,0,p); }
    gl.uniform4f(this.uv,v.s*r,v.x*r,v.y*r,0); gl.uniform2f(this.ur,W,H); gl.drawElements(gl.TRIANGLES,this.cnt,gl.UNSIGNED_SHORT,0); }
}
const lin=(n,m)=>Array.from({length:n+1},(_,i)=>i/n*m);

class PicStage{
  constructor(o){ this.o=o; this.W=o.W; this.H=o.H; const D=(c,t='div')=>{ const e=document.createElement(t); e.className=c; return e; };
    const R=this.root=D('stage-root pic'); R.style.background=o.bg||'#fbf9f1';
    this.base=D('pic-base','canvas'); this.canvas=D('pic-ov','canvas'); R.append(this.base,this.canvas); this.g=this.canvas.getContext('2d');
    if(o.img) this.img=loadImg(o.img); (o.pre||[]).forEach(loadImg);
    if(o.img&&!o.parts) this.wp_=new Warp(this.base,this.img,{W:o.W,H:o.H,gx:o.gx||lin(56,o.W),gy:o.gy||lin(64,o.H)});
    this.lab=D('labels'); this.svg=document.createElementNS(NS,'svg'); this.lab.appendChild(this.svg); R.appendChild(this.lab);
    this.hud=D('hud'); this.toastEl=D('toast'); this.tools=D('stage-tools'); R.append(this.hud,this.toastEl,this.tools);
    this.labels=[]; this.controls={enabled:true}; this.fit=o.fit||{x:0,y:0,w:o.W,h:o.H}; this.v={s:1,x:0,y:0}; this.zoom=1; this.px=0; this.py=0; this.active=false; this.P=new Map(); this.shapes=(window.SHAPES||{})[o.shapes||o.img]||{}; this.path={}; for(const k in this.shapes){ const p=new Path2D(); for(const q of this.shapes[k]){ p.moveTo(q[0][0],q[0][1]); for(let i=1;i<q.length;i++) p.lineTo(q[i][0],q[i][1]); p.closePath(); } this.path[k]=p; } this.glow={};
    const c=this.canvas; c.addEventListener('pointerdown',e=>this._pd(e)); c.addEventListener('pointermove',e=>this._pm(e)); for(const n of ['pointerup','pointercancel']) window.addEventListener(n,e=>this._pu(e));
    c.addEventListener('wheel',e=>{ if(!this.controls.enabled||this.follow&&this.following) return; e.preventDefault(); this.zoomAt(Math.exp(-e.deltaY*.0014),...this._xy(e)); },{passive:false});
    new ResizeObserver(()=>this.resize()).observe(R); }
  _xy(e){ const b=this.canvas.getBoundingClientRect(); return [e.clientX-b.left,e.clientY-b.top]; }
  zoomAt(k,x,y){ const z=cl(this.zoom*k,1,5); k=z/this.zoom; this.zoom=z; const v=this.goal(this.fit); const cx=v.x0,cy=v.y0; this.px=(this.px+cx-x)*k+x-cx; this.py=(this.py+cy-y)*k+y-cy; this._lim(); this._z=null; }
  _lim(){ const m=(this.zoom-1)/2; this.px=cl(this.px,-this._w*m,this._w*m); this.py=cl(this.py,-this._h*m,this._h*m); }
  resetView(){ this._z={z:this.zoom,x:this.px,y:this.py,k:0}; }
  addTool(h,fn){ const b=document.createElement('button'); b.innerHTML=h; b.onclick=fn; this.tools.appendChild(b); return b; }
  mount(el){ const b=el.querySelector('.boot'); if(b) b.remove(); if(this.root.parentNode!==el) el.appendChild(this.root); requestAnimationFrame(()=>this.resize()); this.start(); }
  start(){ if(this.active) return; this.active=true; this.last=performance.now(); const loop=t=>{ if(!this.active) return; const dt=Math.min(.05,Math.max(0,(t-this.last)/1000)); this.last=t; this.frame(dt,t/1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  stop(){ this.active=false; }
  resize(){ this._w=this.root.clientWidth; this._h=this.root.clientHeight; if(this._w>2&&!this.cam) this.cam={...this.fit}; }
  tweenFit(f){ this.fit=f; if(this.cam) this._t={k:0,a:{...this.cam}}; else this.cam={...f}; this.resetView(); }
  goal(f){ const w=this._w,h=this._h,rp=this.rightPad||0; let s=Math.min((w-rp)/f.w,h/f.h); if(this.o.cover) s=Math.max(s,w/this.W,h/this.H); return {s,x0:(w-rp)/2,y0:h/2,cx:f.x+f.w/2,cy:f.y+f.h/2}; }
  frame(dt,T){ if(!(this._w>2)) return this.resize(); if(!this.cam) this.cam={...this.fit};
    this.update&&this.update(dt,T);
    if(this._t){ const t=this._t; t.k=Math.min(1,t.k+dt/.9); const e=ez(t.k); for(const q of ['x','y','w','h']) this.cam[q]=t.a[q]+(this.fit[q]-t.a[q])*e; if(t.k>=1) this._t=null; }
    if(this._z){ const z=this._z; z.k=Math.min(1,z.k+dt/.5); const e=1-ez(z.k); this.zoom=1+(z.z-1)*e; this.px=z.x*e; this.py=z.y*e; if(z.k>=1) this._z=null; }
    const g0=this.goal(this.cam), s=g0.s*this.zoom; let x=g0.x0+this.px-g0.cx*s, y=g0.y0+this.py-g0.cy*s;
    if(this.o.cover){ x=Math.min(0,Math.max(this._w-this.W*s,x)); y=Math.min(0,Math.max(this._h-this.H*s,y)); } this.v={s,x,y};
    const r=Math.min(window.devicePixelRatio||1,2); if(this.wp_) this.wp_.draw(this._w,this._h,r,this.v,this.warp?(a,b,o)=>this.warp(a,b,o):null);
    const c=this.canvas,W=Math.round(this._w*r),H=Math.round(this._h*r); if(c.width!==W||c.height!==H){ c.width=W; c.height=H; } const g=this.g; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,W,H); g.setTransform(s*r,0,0,s*r,x*r,y*r); g.lineCap='round'; g.lineJoin='round'; g.globalAlpha=1; this.draw&&this.draw(g,T,dt); this.updateLabels(); }
  /* 그림 좌표 → 휘어진 뒤의 그림 좌표 / 화면 좌표 */
  at(x,y){ if(!this.warp||(this.wp_&&!this.wp_.gl)) return [x,y]; const o=[0,0]; this.warp(x,y,o); return o; }
  scr(p){ return [p[0]*this.v.s+this.v.x,p[1]*this.v.s+this.v.y]; }
  toImg(e){ const [x,y]=this._xy(e); return [(x-this.v.x)/this.v.s,(y-this.v.y)/this.v.s]; }
  pickShape(e,pad=16){ const [x,y]=this.toImg(e), g=this.g; g.save(); g.setTransform(1,0,0,1,0,0); let hit=null; for(const k in this.path) if(k[0]!=='_'&&g.isPointInPath(this.path[k],x,y,'evenodd')) hit=k; if(!hit){ g.lineWidth=pad/this.v.s*2; for(const k in this.path) if(k[0]!=='_'&&g.isPointInStroke(this.path[k],x,y)) hit=k; } g.restore(); return hit; }
  /* 기관 빛내기: 테두리에 노란 빛을 두른 그림을 한 번 만들어 두고 투명도만 바꾼다 */
  shine(g,k,a,col='#ffc21a'){ const p=this.path[k]; if(!p||a<=0) return; const key=k+col; let c=this.glow[key]; if(!c){ const q=.5; c=document.createElement('canvas'); c.width=this.W*q; c.height=this.H*q; const x=c.getContext('2d'); x.scale(q,q); x.shadowColor=col; x.shadowBlur=26*q*2; x.fillStyle=col; for(let i=0;i<3;i++) x.fill(p,'evenodd'); x.shadowBlur=0; x.globalCompositeOperation='destination-out'; x.globalAlpha=.66; x.fill(p,'evenodd'); x.globalCompositeOperation='source-over'; x.globalAlpha=1; x.lineJoin='round'; x.lineWidth=7; x.strokeStyle='#fff6cf'; x.stroke(p); this.glow[key]=c; }
    const o=g.globalAlpha; g.globalAlpha=o*a; g.drawImage(c,0,0,this.W,this.H); g.globalAlpha=o; }
  /* 고른 기관만 남기고 나머지 그림을 연하게 덮는다 */
  veil(g,names,a){ if(a<=0) return; const key='v'+names.join(); let c=this.glow[key]; if(!c){ const q=.5; c=document.createElement('canvas'); c.width=this.W*q; c.height=this.H*q; const x=c.getContext('2d'); x.scale(q,q); x.fillStyle=this.o.bg||'#fbf9f1'; x.fillRect(0,0,this.W,this.H); x.globalCompositeOperation='destination-out'; for(const n of names) if(this.path[n]) x.fill(this.path[n],'evenodd'); this.glow[key]=c; }
    g.globalAlpha=a; g.drawImage(c,0,0,this.W,this.H); g.globalAlpha=1; }
  _pd(e){ window.PIC_DOWN&&window.PIC_DOWN(); this.P.set(e.pointerId,this._xy(e)); this._down={x:e.clientX,y:e.clientY,t:performance.now()}; if(this.P.size===2){ this._down=null; const [a,b]=[...this.P.values()]; this._pinch=Math.hypot(a[0]-b[0],a[1]-b[1]); } try{ this.canvas.setPointerCapture(e.pointerId); }catch(_){} }
  _pm(e){ if(e.pointerType==='mouse'&&e.buttons===0){ this.hover&&this.hover(e); return; } const p=this.P.get(e.pointerId); if(!p) return; const n=this._xy(e); this.P.set(e.pointerId,n); if(!this.controls.enabled) return;
    if(this.P.size===2){ const [a,b]=[...this.P.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(this._pinch>10) this.zoomAt(d/this._pinch,(a[0]+b[0])/2,(a[1]+b[1])/2); this._pinch=d; }
    else if(this.zoom>1.01){ this.px+=n[0]-p[0]; this.py+=n[1]-p[1]; this._lim(); } }
  _pu(e){ this.P.delete(e.pointerId); const d=this._down; if(d&&this.active&&e.type==='pointerup'&&e.target===this.canvas&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<9&&this.click) this.click(e); this._down=null; }
  addLabel(o){ const el=document.createElement('div'); el.className='lbl '+(o.cls||''); el.innerHTML=o.html; const dot=document.createElement('div'); dot.className='ldot '+(o.cls||''); const ln=document.createElementNS(NS,'line'); this.svg.appendChild(ln); this.lab.append(dot,el);
    const L={el,dot,ln,pos:o.pos,at:o.at,dx:o.dx||0,dy:o.dy||0,show:o.show!==false,noLine:!!o.noLine,html:o.html,set(h){ if(h!==this.html){ this.html=h; el.innerHTML=h; } },remove:()=>{ el.remove(); dot.remove(); ln.remove(); this.labels=this.labels.filter(x=>x!==L); }}; this.labels.push(L); return L; }
  updateLabels(){ const w=this._w,h=this._h, z=Math.min(1.7,Math.pow(this.zoom,.6)); if(z!==this._lz){ this._lz=z; this.lab.style.setProperty('--z',z.toFixed(3)); } const q=Math.max(1,cl(Math.min(h*.042,w*.046),17,40)*z/19); for(const L of this.labels){ const d=L.show?'':'none', p=L.show?this.scr(L.pos()):null; const off=p&&(p[0]<-20||p[1]<-20||p[0]>w+20||p[1]>h+20); const on=L.show&&!(off&&!L.noLine);
      L.el.style.display=on?'':'none'; L.dot.style.display=L.ln.style.display=on&&!L.noLine?'':'none'; if(!on) continue; const bw=L.el.offsetWidth/2+6,bh=L.el.offsetHeight/2+6; let tx,ty=p[1]+L.dy*q; if(L.at) [tx,ty]=this.scr(L.at);
      else { const R=w-(this.rightPad||0), fits=d=>p[0]+d-bw>=0&&p[0]+d+bw<=R; L.sd=L.sd||1; if(L._dx!==L.dx){ L._dx=L.dx; L.sd=1; } if(!fits(L.dx*q*L.sd)&&fits(-L.dx*q*L.sd)) L.sd=-L.sd; tx=p[0]+L.dx*q*L.sd; }
      const lx=cl(tx,bw,Math.max(bw,w-bw-(this.rightPad||0))),ly=cl(ty,bh+4,h-bh-4); L.el.style.left=lx+'px'; L.el.style.top=ly+'px'; L.dot.style.left=p[0]+'px'; L.dot.style.top=p[1]+'px'; L.ln.setAttribute('x1',p[0]); L.ln.setAttribute('y1',p[1]); L.ln.setAttribute('x2',lx); L.ln.setAttribute('y2',ly); } }
  toast(m,ms=2200){ this.toastEl.innerHTML=m; this.toastEl.classList.add('show'); clearTimeout(this._tt); this._tt=setTimeout(()=>this.toastEl.classList.remove('show'),ms); }
  setHud(h){ this.hud.innerHTML=h; }
}
/* 부드러운 길: 점을 잇는 곡선 위에서 u(0~1) 자리의 점과 방향 */
class Way{
  constructor(pts,n=400){ const P=pts,m=P.length-1,q=[]; for(let i=0;i<=n;i++){ const f=i/n*m,k=Math.min(m-1,Math.floor(f)),t=f-k,a=P[Math.max(0,k-1)],b=P[k],c=P[k+1],d=P[Math.min(m,k+2)]; const h=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t); q.push([h(0),h(1)]); }
    const D=[0]; for(let i=1;i<=n;i++) D.push(D[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1])); this.q=q; this.D=D; this.len=D[n]; this.n=n; }
  at(u){ const d=cl(u,0,1)*this.len; let a=0,b=this.n; while(b-a>1){ const m=(a+b)>>1; if(this.D[m]<=d) a=m; else b=m; } const t=(d-this.D[a])/Math.max(1e-6,this.D[b]-this.D[a]),p=this.q[a],q=this.q[b],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1; return {x:p[0]+dx*t,y:p[1]+dy*t,tx:dx/l,ty:dy/l,nx:-dy/l,ny:dx/l}; }
  trace(g,a=0,b=1){ const n=Math.max(2,Math.ceil((b-a)*this.n)); for(let i=0;i<=n;i++){ const p=this.at(a+(b-a)*i/n); i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y); } }
}
window.PicStage=PicStage; window.PicWay=Way; window.picImg=loadImg; window.PicWarp=Warp;
const st=document.createElement('style'); st.textContent=`
.stage-root.pic>canvas{position:absolute;inset:0}
.pic-base{pointer-events:none}
.pic .labels line{stroke:#8a4b2a;stroke-width:2}
.pic .lbl{background:#fcf0d3;border:2px solid #d6a878;color:#5b2f17;font-family:'Jua','Noto Sans KR',sans-serif;font-weight:400;font-size:var(--fs);padding:.26em .8em .2em;box-shadow:0 2px 5px rgba(120,80,40,.16)}
/* 화면 끝에 가까워져도 글자가 한 자씩 꺾이지 않게 글 길이만큼 폭을 잡는다 */
.labels .lbl{width:max-content;word-break:keep-all}
.pic .lbl.cur{max-width:max(170px,min(46%,13.4em))}.pic .lbl.say{font-size:calc(var(--fs)*.95);max-width:min(20em,70%)}
.pic .lbl small{font-family:'Noto Sans KR',sans-serif}
.pic .lbl.sel{background:#ffd34d;border-color:#b57d0c;color:#4a2a00}
.pic .lbl.cur{font-size:calc(var(--fs)*1.14);border-width:2px;padding:.42em .74em}
.pic .lbl.cur small{margin-top:.2em;font-size:.65em;font-weight:500;line-height:1.45}
.pic .lbl.zone{background:rgba(255,252,243,.95);border:2px dashed #a98a6c;color:#a08467;min-width:4.1em}
.pic .lbl.zone.hot{border-color:var(--lab,#0b8f80);background:#e0f5f1;color:#0b6b60}
.pic .lbl.zone.ok{border:2px solid #18a058;color:#0f6b3b;background:#eafaf0}
.pic .lbl.zone.fixed{border:2px solid #dcc7ac;color:#8b7057;background:#fcf4e2}
.pic .ldot{background:#8a4b2a;width:12px;height:12px;margin:-6px 0 0 -6px;border:2px solid #fff}
.pic .ldot.zone{background:#8a4b2a}
`; document.head.appendChild(st);
})();

/* 오른쪽 설명: 스크롤이 생기지 않는 가장 큰 글자 크기를 찾는다. 내용이 늘어나면 줄이기만 한다 */
(()=>{
  const wide=()=>innerWidth>640, set=(p,z)=>{ p._z=z; p.style.setProperty('--pz',z); }, over=(p,room)=>{ const t=p.getBoundingClientRect().top-p.scrollTop; let b=0; for(const c of p.children) if(c.offsetParent!==null) b=Math.max(b,c.getBoundingClientRect().bottom-t); return b>p.clientHeight-room||p.scrollWidth>p.clientWidth+1; };
  const floor=p=>Math.min(1.15,Math.max(1,Math.floor(p.clientWidth/390*20)/20)); /* 어차피 안에서 넘겨 보는 긴 설명은 이만큼은 크게 */
  const fit=p=>{ if(!p.clientHeight) return; if(!wide()) return set(p,1); let z=Math.min(1.4,Math.max(1,Math.floor(p.clientWidth/300*20)/20)); for(;z>1;z=+(z-.05).toFixed(2)){ set(p,z); if(!over(p,46)) return; } set(p,1); if(over(p,0)) set(p,floor(p)); };
  const shrink=p=>{ while(p._z>floor(p)&&over(p,0)) set(p,+(p._z-.05).toFixed(2)); };
  const run=()=>document.querySelectorAll('.page.on .panel').forEach(fit);
  addEventListener('DOMContentLoaded',()=>{ const ps=[...document.querySelectorAll('.panel')];
    const ro=new ResizeObserver(es=>es.forEach(e=>{ const p=e.target, k=p.clientWidth+'x'+p.clientHeight; if(k!==p._k){ p._k=k; fit(p); } }));
    ps.forEach(p=>{ ro.observe(p); let t=0; new MutationObserver(()=>{ if(t) return; t=setTimeout(()=>{ t=0; if(p.clientHeight) shrink(p); },120); }).observe(p,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','class']}); });
    document.fonts&&document.fonts.ready.then(run); });
})();
