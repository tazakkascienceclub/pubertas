// Menu Testimoni: pengunjung menulis teks atau mengunggah video.
// Data disimpan di db artifact (koleksi "testimoni", satu dokumen per pengunjung); video di assets.
window.Testi=(()=>{
const MAXV=25*1024*1024,MAXT=600;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let st={db:null,user:null,assets:null,uid:null,admin:false,rows:[],unsub:null,mode:"text",loading:true,err:"",timer:null};

function view(u,lang){
  return `<div class="wrap">
  <header class="ph"><h1>${u("nav_testi")}</h1><p>${u("t_sub")}</p></header>
  <div class="grid two-c testi-top">
    <form class="card tform" id="tform" novalidate>
      <h2>${u("t_form")}</h2>
      <div class="tabs" role="tablist"><button type="button" role="tab" data-tmode="text" aria-selected="true">✎ ${u("t_text")}</button><button type="button" role="tab" data-tmode="video" aria-selected="false">▶ ${u("t_video")}</button></div>
      <label>${u("t_name")}<input id="tname" maxlength="60" autocomplete="off" placeholder="${u("t_name_ph")}"></label>
      <label>${u("t_role")}<input id="trole" maxlength="60" autocomplete="off" placeholder="${u("t_role_ph")}"></label>
      <div id="pane-text"><label>${u("t_msg")}<textarea id="tmsg" rows="5" maxlength="${MAXT}" placeholder="${u("t_msg_ph")}"></textarea></label><p class="note"><span id="tcount">0</span>/${MAXT}</p></div>
      <div id="pane-video" hidden><label>${u("t_file")}<input id="tfile" type="file" accept="video/mp4,video/webm,video/quicktime,video/*"></label><p class="note">${u("t_file_n")}</p><video id="tprev" controls playsinline hidden></video><label>${u("t_cap")}<input id="tcap" maxlength="140"></label></div>
      <label class="check"><input id="tok" type="checkbox"> <span>${u("t_consent")}</span></label>
      <p class="note">${u("t_priv")}</p>
      <p id="tmsgout" class="status" role="status" aria-live="polite"></p>
      <div class="btns"><button class="btn gold" id="tsend" type="submit" disabled>${u("t_send")}</button><button class="btn" id="tdel" type="button" hidden>${u("t_del_mine")}</button></div>
    </form>
    <div class="card tinfo"><h2>${u("t_why")}</h2><p>${u("t_why_d")}</p><ul><li>${u("t_r1")}</li><li>${u("t_r2")}</li><li>${u("t_r3")}</li></ul><div id="tstat" class="note"></div></div>
  </div>
  <h2 class="sh">${u("t_list")} <small id="tcnt"></small></h2>
  <div id="tlist" class="grid three" aria-live="polite"><p class="note">${u("t_loading")}</p></div></div>`;
}

function setStatus(msg,bad){const o=document.getElementById("tmsgout");if(!o)return;o.textContent=msg||"";o.className="status"+(bad?" bad":"")}

function card(r,u){
  const mine=r.id===st.uid,date=r.at?new Date(r.at).toLocaleDateString(document.documentElement.lang,{year:"numeric",month:"short",day:"numeric"}):"";
  const initial=(r.name||"?").trim().charAt(0).toUpperCase()||"?";
  let body="";
  if(r.kind==="video"&&r.vid&&/^[\w.-]+$/.test(r.vid))body=`<video controls playsinline preload="metadata" src="/_blob/${r.vid}"></video>${r.cap?`<p class="tcap">${esc(r.cap)}</p>`:""}`;
  else body=`<blockquote>${esc(r.text||"")}</blockquote>`;
  return `<article class="card tcard reveal"><div class="th"><span class="avatar sm g${(r.name||"").length%6}" aria-hidden="true">${esc(initial)}</span><div><b>${esc(r.name||u("t_anon"))}</b><small>${esc(r.role||"")}${r.role&&date?" · ":""}${date}</small></div></div>${body}${(mine||st.admin)?`<button class="btn small" data-tdel="${esc(r.id)}">${u("t_del")}${mine?"":" ("+u("t_mod")+")"}</button>`:""}</article>`;
}

function renderList(u){
  const box=document.getElementById("tlist");if(!box)return;
  document.getElementById("tcnt").textContent=st.rows.length?`(${st.rows.length})`:"";
  if(st.err){box.innerHTML=`<p class="empty">${esc(st.err)}</p>`;return}
  if(st.loading){box.innerHTML=`<p class="note">${u("t_loading")}</p>`;return}
  box.innerHTML=st.rows.length?st.rows.map(r=>card(r,u)).join(""):`<p class="note">${u("t_empty")}</p>`;
  const mine=st.rows.find(r=>r.id===st.uid);
  const d=document.getElementById("tdel");if(d)d.hidden=!mine;
  const s=document.getElementById("tsend");if(s)s.textContent=mine?u("t_update"):u("t_send");
}

function validate(u){
  const ok=document.getElementById("tok"),btn=document.getElementById("tsend");if(!btn)return;
  const ready=st.mode==="text"?document.getElementById("tmsg").value.trim().length>=10:!!(document.getElementById("tfile").files[0]);
  btn.disabled=!(ok.checked&&ready&&st.db&&st.uid);
}

async function submit(u){
  const btn=document.getElementById("tsend");btn.disabled=true;setStatus(u("t_saving"));
  const base={name:document.getElementById("tname").value.trim().slice(0,60),role:document.getElementById("trole").value.trim().slice(0,60),at:Date.now(),consent:true};
  try{
    let doc;
    if(st.mode==="text")doc={...base,kind:"text",text:document.getElementById("tmsg").value.trim().slice(0,MAXT)};
    else{
      const f=document.getElementById("tfile").files[0];
      if(!st.assets)throw new Error(u("t_noup"));
      if(f.size>MAXV)throw new Error(u("t_big"));
      if(!/^video\//.test(f.type))throw new Error(u("t_notvid"));
      setStatus(u("t_uploading"));
      const a=await st.assets.upload(f);
      doc={...base,kind:"video",vid:a.id,cap:document.getElementById("tcap").value.trim().slice(0,140)};
    }
    await st.db.collection("testimoni").doc(st.uid).set(doc);
    setStatus(u("t_thanks"));
    document.getElementById("tform").reset();document.getElementById("tprev").hidden=true;document.getElementById("tcount").textContent="0";
  }catch(e){setStatus((e&&e.message)||u("t_fail"),true)}
  validate(u);
}

async function init(u){
  st.loading=true;st.err="";st.rows=[];
  if(st.unsub){try{st.unsub()}catch(e){}st.unsub=null}
  clearTimeout(st.timer);
  const form=document.getElementById("tform");
  st.mode="text";
  form.oninput=form.onchange=()=>validate(u);
  document.getElementById("tmsg").addEventListener("input",e=>document.getElementById("tcount").textContent=e.target.value.length);
  form.onsubmit=e=>{e.preventDefault();submit(u)};
  form.querySelectorAll("[data-tmode]").forEach(b=>b.onclick=()=>{
    st.mode=b.dataset.tmode;form.querySelectorAll("[data-tmode]").forEach(x=>x.setAttribute("aria-selected",x===b));
    document.getElementById("pane-text").hidden=st.mode!=="text";document.getElementById("pane-video").hidden=st.mode!=="video";validate(u)});
  document.getElementById("tfile").onchange=e=>{const f=e.target.files[0],p=document.getElementById("tprev");
    if(p.dataset.url)URL.revokeObjectURL(p.dataset.url);
    if(f&&f.size>MAXV){setStatus(u("t_big"),true);e.target.value="";p.hidden=true;validate(u);return}
    setStatus("");if(f){p.dataset.url=URL.createObjectURL(f);p.src=p.dataset.url;p.hidden=false}else p.hidden=true;validate(u)};
  document.getElementById("tdel").onclick=()=>remove(st.uid,u);
  document.getElementById("tlist").onclick=e=>{const b=e.target.closest("[data-tdel]");if(b)remove(b.dataset.tdel,u)};
  st.timer=setTimeout(()=>{if(st.loading){st.loading=false;st.err=u("t_unavail");renderList(u)}},10000);
  try{
    const claude=window.claude;
    st.db=claude?await claude.use("db"):null;
    st.user=claude?await claude.use("user"):null;
    st.assets=claude?await claude.use("assets"):null;
  }catch(e){st.db=null}
  if(!document.getElementById("tform"))return;
  if(!st.db){st.loading=false;st.err=u("t_unavail");renderList(u);setStatus(u("t_signin"),true);return}
  try{st.uid=st.user?await st.user.id():null;st.admin=st.user?await st.user.canEdit():false}catch(e){}
  if(!st.uid)setStatus(u("t_signin"),true);
  st.unsub=st.db.collection("testimoni").orderBy("at","desc").limit(200).onSnapshot(s=>{
    clearTimeout(st.timer);st.loading=false;st.err="";
    st.rows=s.docs.map(d=>({id:d.id,...d.data()}));
    if(document.getElementById("tlist"))renderList(u)
  },e=>{clearTimeout(st.timer);st.loading=false;st.err=u("t_unavail");renderList(u)});
  validate(u);
}

async function remove(id,u){
  if(!confirmTwice(id,u))return;
  try{await st.db.collection("testimoni").doc(id).delete();setStatus(u("t_deleted"))}catch(e){setStatus((e&&e.message)||u("t_fail"),true)}
}
// Tombol kedua: klik hapus dua kali dalam 4 detik (confirm() diblokir di sandbox)
let pend=null;
function confirmTwice(id,u){
  if(pend&&pend.id===id&&Date.now()-pend.t<4000){pend=null;return true}
  pend={id,t:Date.now()};setStatus(u("t_confirm"),true);return false;
}
return {view,init};
})();
