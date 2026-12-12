// Grafik SVG murni. SVG selalu kiri-ke-kanan.
window.Charts=(()=>{
const S=(w,h,body,label)=>`<svg class="chart" viewBox="0 0 ${w} ${h}" direction="ltr" role="img" aria-label="${label}">${body}</svg>`;
const T=(x,y,s,a="middle",c="")=>`<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;
const L=(x1,y1,x2,y2,c)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;
function scatter(u){
  const W=360,H=290,X=v=>40+(v-50)/50*308,Y=v=>14+(80-v)/45*230;
  let g="";
  [40,50,60,70,80].forEach(v=>g+=L(40,Y(v),348,Y(v),"grid")+T(34,Y(v)+4,v,"end"));
  [50,60,70,80,90,100].forEach(v=>g+=T(X(v),260,v));
  g+=L(X(78),14,X(78),244,"cut")+L(40,Y(61),348,Y(61),"cut")+T(44,Y(61)-4,"≥61","start")+T(X(78)+4,22,"≥78","start");
  const dot=(p,c,n)=>{const tip=`${u("il_a")}: ${p[0]} · ${u("dc")}: ${p[1]}`,x=X(p[0]),y=Y(p[1]),d=`style="--d:${(p[0]-50)*18}ms"`;
    return c==="c1"?`<circle class="pt c1" cx="${x}" cy="${y}" r="4.5" data-tip="${tip}" tabindex="0" ${d}/>`:`<path class="pt c2" d="M${x} ${y-5}l5 9h-10z" data-tip="${tip}" tabindex="0" ${d}/>`};
  g+=DATA.md.map(p=>dot(p,"c2")).join("")+DATA.hi.map(p=>dot(p,"c1")).join("");
  g+=T(194,280,u("il_a")+" (26–104)")+`<text transform="translate(11 130) rotate(-90)" text-anchor="middle">${u("dc")} (20–80)</text>`;
  return S(W,H,g,u("ch_sc"))+`<div class="legend"><span><i class="k c1"></i>${u("disc_hi")}</span><span><i class="k tri c2"></i>${u("disc_mod")}</span></div>`;
}
function dims(u,names){
  const v=[76.8,77.2,73.0,76.3,76.2];let g="";
  v.forEach((p,i)=>{const y=i*44;
    g+=T(0,y+13,names[i].replace(/&/g,"&amp;"),"start")+`<rect class="track" x="0" y="${y+19}" width="310" height="14" rx="4"/><rect class="bar c1" x="0" y="${y+19}" width="${p*3.1}" height="14" rx="4" data-tip="${names[i].replace(/&/g,"&amp;")}: ${p.toFixed(1)}%" tabindex="0" style="--d:${i*90}ms"/>`+T(360,y+30,p.toFixed(1)+"%","end","val")});
  return S(360,220,g,u("ch_dim"));
}
function cats(u){
  const rows=[["disc_hi",[82.8,13.8,3.4],[24,4,1]],["disc_mod",[66.7,33.3,0],[14,7,0]]],lab=["high","mod","low"];let g="";
  rows.forEach((r,i)=>{const y=i*64;let x=0;g+=T(0,y+14,u(r[0]),"start");
    r[1].forEach((p,j)=>{if(!p)return;const w=p*3.6;
      g+=`<rect class="bar s${j}" x="${x}" y="${y+22}" width="${Math.max(w-2,3)}" height="26" rx="3" data-tip="${u(r[0])} · ${u(lab[j])}: ${p}% (n=${r[2][j]})" tabindex="0" style="--d:${j*160}ms"/>`;
      if(p>12)g+=T(x+w/2,y+40,p+"%","middle","on"+j);x+=w})});
  return S(360,122,g,u("ch_cat"))+`<div class="legend">${lab.map((l,j)=>`<span><i class="k s${j}"></i>${u(l)}</span>`).join("")}</div>`;
}
function corr(u){
  const a=[-.03,.14,.13,.05,.10,.10],b=[-.31,-.21,-.15,-.20,-.20,-.26],lab=["D1","D2","D3","D4","D5","Σ"],X=v=>200+v*420;let g="";
  [-.3,-.2,-.1,0,.1,.2].forEach(v=>g+=L(X(v),0,X(v),264,v?"grid":"zero")+T(X(v),280,v.toFixed(1)));
  lab.forEach((l,i)=>{const y=i*44+4;g+=T(4,y+22,l,"start","val");
    [[a[i],"c1",u("dc")],[b[i],"c2","SKAPPS"]].forEach((d,j)=>{g+=`<rect class="bar ${d[1]}${d[0]<0?" neg":""}" x="${Math.min(X(0),X(d[0]))}" y="${y+j*16+3}" width="${Math.abs(d[0])*420}" height="13" rx="3" data-tip="${l} · ${d[2]}: r = ${d[0].toFixed(2)}" tabindex="0" style="--d:${i*70}ms"/>`})});
  return S(360,286,g,u("ch_r"))+`<div class="legend"><span><i class="k c1"></i>${u("dc")}</span><span><i class="k c2"></i>SKAPPS</span></div>`;
}
return {scatter,dims,cats,corr};
})();
