/* 입안의 구조 그림 — 턱을 벌리고, 삼킬 때 숨길 덮개를 덮는다 (2차시 먹는 장면 · 4차시 숨 쉬는 장면) */
(()=>{
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)), ss=(a,b,x)=>{ x=cl((x-a)/(b-a),0,1); return x*x*(3-2*x); }, lp=(a,b,t)=>a+(b-a)*t;
const gx=[]; for(let x=0;x<=2170;){ gx.push(x); x+=x>=280&&x<470?10:35; } if(gx[gx.length-1]<2170) gx.push(2170);
const gy=[]; for(let y=0;y<=1654;){ gy.push(y); y+=y>=626&&y<664?1.5:y>=664&&y<840?14:30; } if(gy[gy.length-1]<1654) gy.push(1654);
const HX=1424,HY=633;
const split=x=>x<=285?634:x<300?lp(634,640,(x-285)/15):x<335?640:x<352?lp(640,655,(x-335)/17):x<375?lp(655,646,(x-352)/23):x<440?646:x<470?lp(646,653,(x-440)/30):x<1110?653:x<1210?lp(653,650,(x-1110)/100):x<1300?lp(650,705,(x-1210)/90):lp(705,820,cl((x-1300)/110,0,1));
class MouthPic extends window.PicStage{
  constructor(o={}){ super({img:'mouth',W:2170,H:1654,cover:true,gx,gy,fit:{x:110,y:190,w:1640,h:1260},...o}); this.jaw=0; this.sw=0;
    this.T={}; const t=(k,p,at,mv)=>{ this.T[k]=this.addLabel({html:k,pos:()=>mv?this.at(...p):p,at}); };
    t('이',[763,612],[845,336]); t('식도',[1605,800],[1640,330]); t('혀',[729,838],[190,1290],1); t('숨길',[1350,1330],[1010,1330]); }
  warp(x,y,o){ const j=this.jaw; o[0]=x; o[1]=y;
    if(j>.001&&y>600){ const s=split(x); let w=ss(s-2,s+3+(x>1110?(x-1110)*.12:0),y); if(w>0){ w*=1-ss(1040,1420,x+Math.max(0,y-800)*.5); w*=1-ss(1190,1640,y); const th=j*.135,dx=x-HX,dy=y-HY,c=Math.cos(th),n=Math.sin(th); o[0]=x+(dx*c+dy*n-dx)*w; o[1]=y+(-dx*n+dy*c-dy)*w; } }
    const k=this.sw; if(k>.001&&x>1180&&x<1720&&y>780&&y<1230){ const ax=1318,ay=1105,vx=137,vy=-210,L=vx*vx+vy*vy,t=cl(((x-ax)*vx+(y-ay)*vy)/L,0,1.05),d=Math.hypot(x-ax-vx*t,y-ay-vy*t); const w=(1-ss(26,105,d))*ss(0,.3,t); if(w>0){ const a=k*.82*w,c=Math.cos(a),n=Math.sin(a),dx=x-ax,dy=y-ay; o[0]=ax+dx*c-dy*n; o[1]=ay+dx*n+dy*c; } } }
  blob(g,x,y,r,col,seed,sy=1){ const h=i=>{ const v=Math.sin((seed*7+i)*127.1)*43758.5453; return v-Math.floor(v); }; g.save(); g.translate(x,y); g.scale(1,sy); g.beginPath(); const n=9,P=[]; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2,q=r*(.84+.3*h(i)); P.push([Math.cos(a)*q,Math.sin(a)*q]); }
    g.moveTo((P[0][0]+P[n-1][0])/2,(P[0][1]+P[n-1][1])/2); for(let i=0;i<n;i++){ const q=P[(i+1)%n]; g.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+q[0])/2,(P[i][1]+q[1])/2); } g.closePath(); g.fillStyle=col; g.fill(); g.lineWidth=Math.max(2,r*.09); g.strokeStyle='rgba(70,25,15,.55)'; g.stroke(); g.fillStyle='rgba(255,255,255,.42)'; g.beginPath(); g.ellipse(-r*.3,-r*.36,r*.26,r*.15,-.5,0,7); g.fill(); g.restore(); }
  emoji(g,t,x,y,s,a=1,bite=0){ g.save(); g.globalAlpha=a; if(bite){ g.beginPath(); g.rect(x-s,y-s,s*2,s*2); g.arc(x+s*.52,y-s*.02,s*.27,0,7,true); g.arc(x+s*.42,y+s*.2,s*.18,0,7,true); g.clip('evenodd'); } g.font=`${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,x,y+s*.05); g.restore(); }
  /* 삼킨 음식물이 지나가는 길 */
  get gulp(){ return this._gulp||(this._gulp=new window.PicWay([[770,640],[1000,648],[1190,690],[1340,775],[1440,880],[1550,1000],[1592,1180],[1600,1700]])); }
}
window.MouthPic=MouthPic;
})();
