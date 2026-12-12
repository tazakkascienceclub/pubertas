// Menu Testimoni (versi GitHub Pages + Supabase): pengunjung menulis teks atau mengunggah video.
// Data di tabel "testimoni", video di bucket Storage "testimoni-video". Pengunjung masuk sebagai anonim (tanpa akun).
window.Testi=(()=>{
const MAXV=25*1024*1024,MAXT=600,BUCKET="testimoni-video";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let st={sb:null,uid:null,rows:[],mode:"text",loading:true,err:"",timer:null};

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

function videoUrl(path){
  if(!st.sb||!/^[\w-]+\/[\w.-]+$/.test(path||""))return "";
  return st.sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

function card(r,u){
  const mine=!!st.uid&&r.user_id===st.uid,date=r.created_at?new Date(r.created_at).toLocaleDateString(document.documentElement.lang,{year:"numeric",month:"short",day:"numeric"}):"";
  const initial=(r.name||"?").trim().charAt(0).toUpperCase()||"?";
  let body="";const src=r.kind==="video"?videoUrl(r.vid_path):"";
  if(src)body=`<video controls playsinline preload="metadata" src="${esc(src)}"></video>${r.cap?`<p class="tcap">${esc(r.cap)}</p>`:""}`;
  else body=`<blockquote>${esc(r.text||"")}</blockquote>`;
  return `<article class="card tcard reveal"><div class="th"><span class="avatar sm g${(r.name||"").length%6}" aria-hidden="true">${esc(initial)}</span><div><b>${esc(r.name||u("t_anon"))}</b><small>${esc(r.role||"")}${r.role&&date?" · ":""}${date}</small></div></div>${body}${mine?`<button class="btn small" data-tdel="${esc(r.user_id)}">${u("t_del")}</button>`:""}</article>`;
}

function renderList(u){
  const box=document.getElementById("tlist");if(!box)return;
  document.getElementById("tcnt").textContent=st.rows.length?`(${st.rows.length})`:"";
  if(st.err){box.innerHTML=`<p class="empty">${esc(st.err)}</p>`;return}
  if(st.loading){box.innerHTML=`<p class="note">${u("t_loading")}</p>`;return}
  box.innerHTML=st.rows.length?st.rows.map(r=>card(r,u)).join(""):`<p class="note">${u("t_empty")}</p>`;
  const mine=st.uid&&st.rows.find(r=>r.user_id===st.uid);
  const d=document.getElementById("tdel");if(d)d.hidden=!mine;
  const s=document.getElementById("tsend");if(s)s.textContent=mine?u("t_update"):u("t_send");
}

async function load(u){
  const {data,error}=await st.sb.from("testimoni").select("*").order("created_at",{ascending:false}).limit(200);
  if(error)throw error;
  clearTimeout(st.timer);st.loading=false;st.err="";st.rows=data||[];
  if(document.getElementById("tlist"))renderList(u);
}

function validate(u){
  const ok=document.getElementById("tok"),btn=document.getElementById("tsend");if(!btn)return;
  const ready=st.mode==="text"?document.getElementById("tmsg").value.trim().length>=10:!!(document.getElementById("tfile").files[0]);
  btn.disabled=!(ok.checked&&ready&&st.sb);
}

async function ensureUser(){
  if(st.uid)return st.uid;
  const {data,error}=await st.sb.auth.signInAnonymously();
  if(error)throw error;
  st.uid=data.user.id;return st.uid;
}

async function submit(u){
  const btn=document.getElementById("tsend");btn.disabled=true;setStatus(u("t_saving"));
  try{
    const uid=await ensureUser();
    const old=st.rows.find(r=>r.user_id===uid);
    const doc={user_id:uid,name:document.getElementById("tname").value.trim().slice(0,60),role:document.getElementById("trole").value.trim().slice(0,60),consent:true,created_at:new Date().toISOString()};
    if(st.mode==="text")Object.assign(doc,{kind:"text",text:document.getElementById("tmsg").value.trim().slice(0,MAXT),vid_path:null,cap:null});
    else{
      const f=document.getElementById("tfile").files[0];
      if(f.size>MAXV)throw new Error(u("t_big"));
      if(!/^video\//.test(f.type))throw new Error(u("t_notvid"));
      setStatus(u("t_uploading"));
      const ext=(f.name.split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,5)||"mp4";
      const path=`${uid}/${Date.now()}.${ext}`;
      const up=await st.sb.storage.from(BUCKET).upload(path,f,{contentType:f.type,upsert:false});
      if(up.error)throw up.error;
      Object.assign(doc,{kind:"video",text:null,vid_path:path,cap:document.getElementById("tcap").value.trim().slice(0,140)});
    }
    const {error}=await st.sb.from("testimoni").upsert(doc,{onConflict:"user_id"});
    if(error){if(doc.vid_path)st.sb.storage.from(BUCKET).remove([doc.vid_path]);throw error}
    if(old&&old.vid_path&&old.vid_path!==doc.vid_path)st.sb.storage.from(BUCKET).remove([old.vid_path]);
    setStatus(u("t_thanks"));
    document.getElementById("tform").reset();document.getElementById("tprev").hidden=true;document.getElementById("tcount").textContent="0";
    await load(u);
  }catch(e){setStatus((e&&e.message)||u("t_fail"),true)}
  validate(u);
}

async function init(u){
  st.loading=true;st.err="";st.rows=[];st.mode="text";
  clearTimeout(st.timer);
  const form=document.getElementById("tform");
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
  const fail=()=>{clearTimeout(st.timer);st.loading=false;st.err=u("t_unavail");renderList(u)};
  const cfg=window.SB_CONFIG||{};
  if(!cfg.url||!cfg.key||!window.supabase){fail();return}
  st.timer=setTimeout(()=>{if(st.loading)fail()},10000);
  try{
    if(!st.sb)st.sb=window.supabase.createClient(cfg.url,cfg.key);
    const s=await st.sb.auth.getSession();
    st.uid=(s&&s.data&&s.data.session&&s.data.session.user.id)||null;
    if(!document.getElementById("tform"))return;
    await load(u);
  }catch(e){if(document.getElementById("tform"))fail()}
  validate(u);
}

async function remove(id,u){
  if(!id||id!==st.uid||!confirmTwice(id,u))return;
  try{
    const old=st.rows.find(r=>r.user_id===id);
    const {error}=await st.sb.from("testimoni").delete().eq("user_id",id);
    if(error)throw error;
    if(old&&old.vid_path)st.sb.storage.from(BUCKET).remove([old.vid_path]);
    setStatus(u("t_deleted"));await load(u);
  }catch(e){setStatus((e&&e.message)||u("t_fail"),true)}
}
// Tombol kedua: klik hapus dua kali dalam 4 detik
let pend=null;
function confirmTwice(id,u){
  if(pend&&pend.id===id&&Date.now()-pend.t<4000){pend=null;return true}
  pend={id,t:Date.now()};setStatus(u("t_confirm"),true);return false;
}
return {view,init};
})();
