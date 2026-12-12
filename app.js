(()=>{
const AUTHORS=["Muhammad Dzaky Rafif Ramadhan","Fatih Absyar Al-Mukhlisin","Ahmad Falih Abdillah","Muhammad Rasfan Asyiro Gunawan","Alvin Cahaya Al Ghifari","Faiz Hannan Athaillah"];
const INST="KMI Pondok Modern Tazakka",PAGES=["home","article","team","inst","gallery","testi","dash"];
const root=document.documentElement,main=document.getElementById("main"),still=matchMedia("(prefers-reduced-motion: reduce)");
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let lang=store.get("lang")||"id";if(!["id","en","ar"].includes(lang))lang="id";
const u=k=>UI[k][["id","en","ar"].indexOf(lang)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const head=(t,s)=>`<header class="ph"><h1>${t}</h1>${s?`<p>${s}</p>`:""}</header>`;
const card=(t,b,c="")=>`<div class="card reveal ${c}"><h3>${t}</h3>${b}</div>`;
const caution=()=>`<aside class="caution reveal"><h3>${u("caut_t")}</h3><ul>${u("caut").split("|").map(x=>`<li>${x}</li>`).join("")}</ul></aside>`;
const stat=(v,d,l,suf="",pre="")=>`<div class="stat card reveal"><b dir="ltr" data-count="${v}" data-dec="${d}" data-pre="${pre}" data-suf="${suf}">${pre}${v.toFixed(d).replace(/^0\./,pre==="r = "?".":"0.")}${suf}</b><span>${l}</span></div>`;

function hero(){
  const X=v=>40+(v-53)/43*320,Y=v=>250-(v-40)/38*108;
  const star=(r,c)=>`<g class="${c}"><rect x="${-r}" y="${-r}" width="${2*r}" height="${2*r}"/><rect x="${-r}" y="${-r}" width="${2*r}" height="${2*r}" transform="rotate(45)"/></g>`;
  return `<figure class="art"><svg viewBox="0 0 400 300" direction="ltr" aria-hidden="true">
  <g transform="translate(110 56)"><g class="spin">${star(34,"st1")}</g><circle r="14" class="core"/></g>
  <g transform="translate(290 56)"><g class="spin rev">${star(34,"st2")}</g><circle r="14" class="core2"/></g>
  <path class="gap" d="M158 56H180M220 56H242"/><text x="200" y="63" text-anchor="middle" class="q">?</text>
  ${[...DATA.hi.map(p=>[p,"c1"]),...DATA.md.map(p=>[p,"c2"])].map(([p,c],i)=>`<circle class="float ${c}" cx="${X(p[0])}" cy="${Y(p[1])}" r="4" style="--d:${(i%12)*-.5}s"/>`).join("")}
  <path class="axis" d="M30 262H372"/>
  <text x="110" y="123" text-anchor="middle">${u("il_a")}</text><text x="290" y="123" text-anchor="middle">${u("il_b")}</text>
  </svg><figcaption>${u("il_src")}<br><span class="hk a">●</span> ${u("disc_hi")} <span class="hk b">●</span> ${u("disc_mod")}</figcaption></figure>`;
}
const views={
home:()=>`<section class="hero"><div class="wrap two"><div><p class="eyebrow">${INST} · 2026</p><h1>${u("hero")}</h1><p class="lead">${u("hero_sub")}</p><p class="full" lang="${lang}">${TX[lang].title}</p><div class="btns"><a class="btn gold" href="#dash">${u("open_dash")}</a><a class="btn ghost" href="#article">${u("read")}</a></div></div>${hero()}</div>
  <svg class="waves" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true"><path class="w1" d="M0 40Q150 0 300 40T600 40T900 40T1200 40T1500 40V80H0Z"/><path class="w2" d="M0 52Q150 20 300 52T600 52T900 52T1200 52T1500 52V80H0Z"/></svg></section>
  <div class="wrap"><div class="stats">${stat(50,0,u("k1"))}${stat(58,0,u("k2"),"%")}${stat(76,0,u("k3"),"%")}${stat(1.1,1,u("k4"),"%")}</div>
  <div class="answer reveal"><h2>${u("answer_t")}</h2><p>${u("answer")}</p></div>${caution()}
  <h2 class="sh">${u("flow")}</h2><ol class="steps">${[1,2,3,4].map(i=>`<li class="card reveal"><i>${i}</i><h3>${u("s"+i)}</h3><p>${u("s"+i+"d")}</p></li>`).join("")}</ol>
  <div class="cta reveal"><h2>${u("d_title")}</h2><a class="btn gold" href="#dash">${u("open_dash")}</a></div></div>`,
article:()=>{const T=TX[lang],a=renderArticle(T,u);
  return `<div class="progress"><i></i></div><div class="wrap art-layout"><nav class="toc" aria-label="${u("toc")}"><details ${innerWidth>880?"open":""}><summary>${u("toc")}</summary>${a.toc.map(([id,t])=>`<button data-go="sec-${id}">${t}</button>`).join("")}</details></nav>
  <article><h1>${T.title}</h1><p class="by" dir="ltr">${AUTHORS.join(" · ")}</p><p class="by">${INST} · 2026</p><p class="note">${u("orig")} ${u("trans")}</p>${a.html}</article></div>`},
team:()=>`<div class="wrap">${head(u("nav_team"),u("team_sub"))}<div class="grid three">${AUTHORS.map((n,i)=>`<div class="card person reveal"><span class="avatar g${i}" aria-hidden="true">${n.split(/[ -]/).filter(x=>x!=="Muhammad").slice(0,2).map(x=>x[0]).join("")}</span><h3 dir="ltr">${n}</h3><p>${u("author")}</p></div>`).join("")}</div>
  <div class="card reveal info"><h2>${u("info")}</h2><dl><dt>${u("i_title")}</dt><dd>${TX[lang].title}</dd><dt>${u("i_inst")}</dt><dd><bdi>${INST}</bdi></dd><dt>${u("i_year")}</dt><dd>2026</dd><dt>${u("i_loc")}</dt><dd>${u("loc")}</dd><dt>${u("keywords")}</dt><dd class="chips">${TX[lang].keywords.map(k=>`<span>${k}</span>`).join("")}</dd></dl></div></div>`,
inst:()=>`<div class="wrap">${head(u("nav_inst"),u("inst_sub"))}<div class="crest reveal"><img src="img/logo.jpg" alt="${u("logo")}" width="180" height="180"><h2><bdi>${INST}</bdi></h2></div><div class="grid two-c">
  ${card(u("f_inst"),`<p><bdi>${INST}</bdi> · 2026</p>`)}${card(u("f_hist"),`<p class="empty">${u("empty")}</p>`)}${card(u("f_site"),`<p>${u("loc")}.</p><p class="note">${u("f_siteN")}</p>`)}${card(u("f_cls"),`<p>${u("f_cls2")}</p>`)}${card(u("f_resp"),`<p>${u("f_resp2")}</p>`)}${card(u("f_eth"),`<p>${u("f_eth2")}</p>`)}</div></div>`,
gallery:()=>`<div class="wrap">${head(u("nav_gallery"),u("g_note"))}<div class="filters">${["all","id","res"].map((f,i)=>`<button data-filter="${f}" aria-pressed="${!i}">${u("g_"+f)}</button>`).join("")}</div><div class="grid two-c">${gallery().map((g,i)=>`<button class="card shot reveal" data-cat="${g.cat}" data-shot="${i}"><img src="${g.src}" alt="${g.cap}"><span>${g.cap}</span></button>`).join("")}</div></div>`,
testi:()=>Testi.view(u,lang),
dash:()=>{const T=TX[lang];return `<div class="wrap">${head(u("d_title"),u("answer_t")+" "+u("answer"))}<div class="stats">${stat(78.86,2,u("d1"))}${stat(67.46,2,u("d2"))}${stat(81.4,2,u("d3"))}${stat(.1,2,u("d4"),"","r = ")}</div>${caution()}
  <div class="grid two-c">${card(u("ch_sc"),Charts.scatter(u)+`<p class="note">${u("ch_sc_n")}</p>`)}${card(u("ch_cat"),Charts.cats(u)+`<p class="note">${T.t.t4.note}</p>`)}${card(u("ch_dim"),Charts.dims(u,T.t.t2.names))}${card(u("ch_r"),Charts.corr(u)+`<p class="note">${u("ch_r_n")}</p>`)}</div>
  <div class="card calc reveal"><h2>${u("calc")}</h2><label>${u("calc_s")} <output id="o1"></output><input id="r1" type="range" min="26" max="104" value="79" dir="ltr"></label><label>${u("calc_c")} <output id="o2"></output><input id="r2" type="range" min="20" max="80" value="67" dir="ltr"></label><div class="res" aria-live="polite"><p>${u("cat_s")}: <b id="c1o"></b></p><p>${u("cat_c")}: <b id="c2o"></b></p><p id="obs"></p></div><p class="note">${u("calc_n")}</p></div>
  <h2 class="sh">${u("tables")}</h2><div class="card">${["t1","t2","t3","t4"].map(k=>tableHTML(k,T)).join("")}</div></div>`}
};
const gallery=()=>[{src:"img/logo.jpg",cat:"id",cap:u("logo")+" — "+INST},{src:"img/fig1.jpg",cat:"res",cap:TX[lang].t.f1.cap}];

function calc(){
  const s=+r1.value,c=+r2.value;o1.textContent=s;o2.textContent=c;
  const cs=s>=78?"high":s>=52?"mod":"low";
  c1o.textContent=u(cs);c2o.textContent=u(c>=61?"high":c>=41?"mod":"low");
  obs.textContent=cs==="low"?u("calc_none"):u("calc_obs").replace("{p}",cs==="high"?"82.8":"66.7").replace("{n}",cs==="high"?"24/29":"14/21");
}
function animate(){
  if(still.matches||!("IntersectionObserver" in window))return;
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);
    if(el.matches(".reveal"))el.animate([{opacity:.25,transform:"translateY(22px)"},{opacity:1,transform:"none"}],{duration:550,easing:"ease-out"});
    if(el.matches(".chart"))el.classList.add("draw");
    const n=el.querySelector&&el.querySelector("[data-count]");
    if(n){const end=+n.dataset.count,d=+n.dataset.dec,final=n.textContent,t0=performance.now();
      const step=t=>{const p=Math.min((t-t0)/1100,1);n.textContent=p<1?n.dataset.pre+(end*(1-(1-p)**3)).toFixed(d)+n.dataset.suf:final;if(p<1&&n.isConnected)requestAnimationFrame(step)};requestAnimationFrame(step)}
  }),{threshold:.15});
  main.querySelectorAll(".reveal,.chart").forEach(el=>io.observe(el));
}
const page=()=>{const h=location.hash.slice(1);return PAGES.includes(h)?h:"home"};
function render(keep){
  const p=page(),y=scrollY;
  root.lang=lang;root.dir=lang==="ar"?"rtl":"ltr";
  document.getElementById("links").innerHTML=PAGES.map(k=>`<a href="#${k}" ${k===p?'aria-current="page"':""}>${u("nav_"+k)}</a>`).join("");
  document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===lang));
  theme.setAttribute("aria-label",u("theme"));burger.setAttribute("aria-label",u("menu"));skip.textContent=u("skip");
  document.getElementById("foot").textContent=INST+" · 2026";
  main.innerHTML=views[p]();main.className="";void main.offsetWidth;main.className="enter";
  scrollTo({top:keep?y:0,behavior:"instant"});
  if(p==="testi")Testi.init(u);
  if(p==="dash"){calc();r1.oninput=r2.oninput=calc}
  animate();spy();
}
function spy(){
  const bar=main.querySelector(".progress i");if(!bar)return;
  const a=main.querySelector("article"),r=a.getBoundingClientRect();
  bar.style.width=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-innerHeight)))*100+"%";
  let cur;a.querySelectorAll(".sec").forEach(s=>{if(s.getBoundingClientRect().top<150||!cur)cur=s.id});
  if(innerHeight+scrollY>=document.body.scrollHeight-4)cur="sec-refs";
  main.querySelectorAll(".toc button").forEach(b=>b.classList.toggle("on",b.dataset.go===cur));
}
let idx=0,opener;
const lb=document.getElementById("lightbox");
function show(i){const g=gallery().filter((x,k)=>!main.querySelector(`[data-shot="${k}"]`).hidden);idx=(i+g.length)%g.length;
  lbimg.src=g[idx].src;lbimg.alt=g[idx].cap;lbcap.textContent=g[idx].cap}
function openLB(shot){opener=shot;const vis=[...main.querySelectorAll("[data-shot]:not([hidden])")];lb.hidden=false;
  [["lbx","close"],["lbp","prev"],["lbn","next"]].forEach(([id,k])=>document.getElementById(id).setAttribute("aria-label",u(k)));show(vis.indexOf(shot));lbx.focus()}
function closeLB(){lb.hidden=true;opener&&opener.focus()}
const go=el=>el.scrollIntoView({behavior:still.matches?"auto":"smooth",block:"start"});

document.addEventListener("click",e=>{
  const t=e.target.closest("button,a");
  if(e.target===lb)return closeLB();
  if(!t)return;
  const d=t.dataset;
  if(d.lang){lang=d.lang;store.set("lang",lang);render(true)}
  else if(t.id==="theme"){const dark=root.dataset.theme?root.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;root.dataset.theme=dark?"light":"dark";store.set("theme",root.dataset.theme)}
  else if(t.id==="burger"){const o=nav.classList.toggle("open");t.setAttribute("aria-expanded",o)}
  else if(t.id==="skip"){main.focus()}
  else if(d.go){go(document.getElementById(d.go));if(innerWidth<=880)t.parentElement.open=false}
  else if(d.ref){const li=document.getElementById("ref-"+d.ref);go(li);li.classList.add("hit");setTimeout(()=>li.classList.remove("hit"),2500)}
  else if(d.filter){main.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",b===t));main.querySelectorAll("[data-cat]").forEach(c=>c.hidden=d.filter!=="all"&&c.dataset.cat!==d.filter)}
  else if(d.shot!==undefined)openLB(t);
  else if(d.copy!==undefined){const ok=()=>{t.textContent=u("copied")},no=()=>{t.textContent=u("cfail")};try{navigator.clipboard.writeText(d.copy).then(ok,no)}catch(x){no()}}
  else if(t.id==="lbx")closeLB();else if(t.id==="lbp")show(idx-1);else if(t.id==="lbn")show(idx+1);
  if(t.closest("#links"))nav.classList.remove("open");
});
document.addEventListener("keydown",e=>{
  if(lb.hidden){if(e.key==="Escape")nav.classList.remove("open");return}
  const rtl=root.dir==="rtl";
  if(e.key==="Escape")closeLB();
  if(e.key==="ArrowRight")show(idx+(rtl?-1:1));
  if(e.key==="ArrowLeft")show(idx+(rtl?1:-1));
  if(e.key==="Tab"){const f=[lbx,lbp,lbn],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?2:1))%3].focus()}
});
const tip=document.getElementById("tip");
const tipAt=e=>{const el=e.target.closest&&e.target.closest("[data-tip]");if(!el){tip.hidden=true;return}
  tip.hidden=false;tip.textContent=el.dataset.tip;const r=el.getBoundingClientRect();
  tip.style.left=Math.max(8,Math.min(r.left+r.width/2-tip.offsetWidth/2,root.clientWidth-tip.offsetWidth-8))+"px";tip.style.top=Math.max(8,r.top-tip.offsetHeight-8)+"px"};
document.addEventListener("pointerover",tipAt);document.addEventListener("focusin",tipAt);
addEventListener("scroll",()=>{tip.hidden=true;spy()},{passive:true});
addEventListener("hashchange",()=>{nav.classList.remove("open");lb.hidden=true;render()});
const th=store.get("theme");if(th)root.dataset.theme=th;
render();
})();
