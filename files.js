/* ==========================================================================
   FILES — the filing-cabinet layer.
   Sits on top of the original site script: reuses its project data (P, byId),
   its case-study renderer (casePage, block, wire) and its router (go, route),
   and replaces the home page, the page chrome and the page transitions.

   Grounding rules (see files.css for the matching tokens):
   1. Two typefaces. EB Garamond is the voice: titles, folder tabs, statements.
      IBM Plex Mono does the work: body, labels, navigation, captions, forms.
   2. One grid. Every page sits in the same container, divided into thirds.
      Text starts on a third: column 1, 2 or 3. Nothing floats in between.
   3. Folders bleed past the container by one tab shoulder, so the words on a
      tab and the words inside its folder start on the same edge as the page text.
   ========================================================================== */
(()=>{
"use strict";

/* ---------- EDIT ME: freelance details ------------------------------------ */
const CFG={
  name:"Vivek Vikram Singh",
  email:"projects.vivekvikramsingh@gmail.com",
  linkedin:"https://www.linkedin.com/in/vivek-vikram-singhh-448014167",
  resume:"resume.pdf?v=20261120",
  available:"Booking from Feb 2027",        // availability line in the header and home page
  location:"Remote · IST (UTC+5:30)",
  /* PLACEHOLDER RATES — replace with your real numbers before publishing */
  dayRate:"$450 / day",
  services:[
    {k:"AI product & agent UX", d:"Agent flows, copilots, review and approval states, the moments where people and AI hand work to each other.", t:"4–8 weeks", r:"from $6,000"},
    {k:"Product design sprint", d:"Zero to one: discovery, flows, high-fidelity UI and a clickable prototype you can put in front of users.", t:"2–4 weeks", r:"from $3,500"},
    {k:"UX audit & redesign", d:"A hard look at an existing product: what breaks, why, and redesigned screens for the worst offenders.", t:"1–2 weeks", r:"from $1,500"},
    {k:"Design system", d:"Tokens, components and documentation in Figma, built so engineers can actually ship from it.", t:"3–6 weeks", r:"from $4,000"},
    {k:"Brand identity", d:"Logo, type, colour and a guidelines file. Print and packaging if you need it.", t:"2–4 weeks", r:"from $2,500"},
    {k:"Design partner retainer", d:"Ongoing product and brand design, about two days a week, with a standing weekly review.", t:"Monthly", r:"from $3,000 / mo"},
  ],
};

/* ---------- guards: only run on top of the original script ---------------- */
if(typeof P==="undefined"||typeof casePage!=="function"||typeof go!=="function") return;
const D=document, H=D.documentElement;
H.dataset.theme="light";               /* sheet content always uses the light inks */
H.classList.add("fz");
const reduceM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch=matchMedia("(hover: none)").matches;
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const href=id=>id==="top"?(VAR?"/":"#top"):(VAR?"/"+id+"/":"#"+id);

/* ---------- the drawers --------------------------------------------------- */
const PAL={
  blue:"#2245E0", orange:"#F0631E", teal:"#0F8A68", red:"#E02A22", purple:"#6B1F8C", plum:"#7E1552",
  pink:"#C9477C", yellow:"#F3D320", black:"#2A2A2A", indigo:"#3B2FC4", coral:"#F2533F", green:"#2E9E4F",
  ink:"#1F3FCF", rust:"#B8401C", sky:"#1E8FD8", olive:"#7E8A1C", magenta:"#B0168C", sand:"#E7D9B8"
};
const LIGHT=new Set([PAL.yellow,PAL.sand]);
const COLOR={
  "zbrain":PAL.blue, "xplr":PAL.orange, "ce-agent":PAL.teal, "mdm-copilot":PAL.red, "advanced-hunting":PAL.purple,
  "crestos":PAL.plum, "cipherstar":PAL.pink, "watchtower-onboarding":PAL.yellow, "loom":PAL.black, "squirrel":PAL.indigo,
  "remindful":PAL.coral, "chaperone":PAL.green,
  "ranbhoomi":PAL.red, "spectrum":PAL.sky, "vidhi":PAL.black, "uvvis":PAL.purple, "pop-the-bubble":PAL.pink,
  "apocalyptica":PAL.rust, "pepsi":PAL.ink, "clubhouse":PAL.yellow, "deerupt":PAL.olive, "aciar":PAL.teal,
  "subtleties-of-crime":PAL.plum,
  "services":PAL.yellow, "start":PAL.red, "about":PAL.sand, "not-ai":PAL.magenta,
  "strata":PAL.ink, "acorn":PAL.green, "ruins":PAL.orange, "tempo":PAL.sky
};
const thumbOf=id=>{ try{ const p=byId[id]; return p?IMG(COVER(id)||p.thumb):null; }catch(e){ return null; } };

const studio=[
  {id:"services", name:"Services & rates", short:"What you can hire me for, how long it takes and what it costs.", role:"Freelance · "+CFG.location, year:"2027", thumb:null, page:true},
  {id:"start", name:"Start a project", short:"Open a new file: tell me what you’re making, your budget and your timeline.", role:"Reply within 48 hours", year:"Now", thumb:null, page:true},
  {id:"about", name:"About", short:"Who I am, how I work, and what I do when I’m not designing.", role:"Product & brand designer", year:"Since 2019", thumb:"about/paris.webp", page:true},
  {id:"not-ai", name:"Not AI", short:"Drawings, posters and paintings, made by hand.", role:"Illustration · painting", year:"Ongoing", thumb:"art/t/dude.webp", page:true},
  {id:"strata", name:"Strata DS", short:"A design system for dense enterprise products, built in Figma and code.", role:"Design system", year:"2026", thumb:"ds/strata-cover.webp", ext:"https://vivekvikramsingh97-commits.github.io/strata-design-system/"},
  {id:"acorn", name:"Acorn DS", short:"A friendlier, rounder system for consumer apps.", role:"Design system", year:"2026", thumb:"ds/acorn-cover.webp", ext:"https://vivekvikramsingh97-commits.github.io/acorn-design-system/"},
  {id:"ruins", name:"Ruins Run", short:"An endless runner I designed and built. Playable in the browser.", role:"Game · design & build", year:"2026", thumb:"apps/ruins-1.webp", ext:"https://vivekvikramsingh97-commits.github.io/ruins-run/"},
  {id:"tempo", name:"Tempo", short:"A workout timer for Android, designed and built end to end.", role:"App · design & build", year:"2026", thumb:"apps/tempo-1.webp", ext:"https://github.com/vivekvikramsingh97-commits/tempo-fitness"},
];
const fromP=p=>({id:p.id, name:p.name.replace(/ · .*/,""), short:p.short||p.lede||"", role:p.cat||"", year:p.year||"—", thumb:thumbOf(p.id), page:true});
/* visual work leads: a game on the top tab, then identities and print;
   the last file is the open folder at the front, so Ranbhoomi goes there */
const BRAND_ORDER=["apocalyptica","spectrum","uvvis","pepsi","pop-the-bubble","clubhouse","deerupt","vidhi","aciar","subtleties-of-crime","ranbhoomi"];
const brandRank=p=>{ const i=BRAND_ORDER.indexOf(p.id); return i<0?99:i; };
const DRAWERS=[
  {key:"A", id:"work", title:"Games, brand & print", files:P.filter(p=>p.tier===3).sort((a,b)=>brandRank(a)-brandRank(b)).map(fromP)},
  {key:"B", id:"drawer-b", title:"AI & product work", files:P.filter(p=>p.tier<=2).map(fromP)},
  {key:"C", id:"drawer-c", title:"Studio & side projects", files:studio},
];
const ALL=[]; DRAWERS.forEach(d=>d.files.forEach((f,i)=>{ f.code=d.key+String(i+1).padStart(2,"0"); f.drawer=d; f.c=COLOR[f.id]||PAL.blue; f.ink=LIGHT.has(f.c)?"#161616":"#fff"; ALL.push(f); }));
const FILE=Object.fromEntries(ALL.map(f=>[f.id,f]));
const PAGE_FILES=ALL.filter(f=>f.page);
const total=ALL.filter(f=>f.drawer.key!=="C").length;
["services","start"].forEach(x=>PAGES.add(x));

/* every folder is its own layer; tabs cascade across the three columns */
const shoulder=`<svg viewBox="0 0 28 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40C10 40 11.5 35 14.2 25L17.2 11.8C19.2 4.4 22 0 28 0V40Z"/></svg>`;
function rowHTML(f,i,n){
  const ext=!!f.ext, col=i%3;
  return `<div class="dr-row${i===n-1?" last":""}" style="--fz-z:${i+1};--fz-c:${f.c};--fz-ci:${f.ink};--fz-col:${col}" data-f="${f.id}">
    <a class="dr-tab" href="${ext?f.ext:href(f.id)}" ${ext?'target="_blank" rel="noopener"':""} data-f="${f.id}">
      <i class="sh l">${shoulder}</i><span>${E(f.name)}${ext?'<em aria-hidden="true">↗</em>':""}</span><i class="sh r">${shoulder}</i></a>
    <div class="dr-band">
      <div class="dr-meta">
        <div class="m-c"><small>File ${f.code}</small><p>${E(f.short)}</p></div>
        <div class="m-c"><small>Role</small><p>${E(f.role)}</p></div>
        <div class="m-c m-last"><small>Year</small><p>${E(f.year)}</p><span class="m-go">${ext?"Open link ↗":"Open file →"}</span></div>
        ${f.thumb?`<span class="m-t"><img src="${E(f.thumb)}" alt="" loading="lazy" decoding="async"></span>`:""}
      </div>
    </div>
  </div>`;
}
function drawersHTML(){
  return DRAWERS.map(d=>`<section class="dr" id="${d.id}" aria-label="Drawer ${d.key}: ${E(d.title)}">
     <header class="dr-h g3"><h2><small>Drawer ${d.key}</small>${E(d.title)}</h2><p class="dr-n">${d.files.length} files</p><p class="dr-hint">${touch?"Tap to peek, tap again to open":"Hover to peek, click to open"}</p></header>
     <div class="dr-stack">${d.files.map((f,i)=>rowHTML(f,i,d.files.length)).join("")}</div>
   </section>`).join("");
}

/* ---------- small pieces of paper ----------------------------------------- */
const ink=(t,cls="")=>`<span class="ink ${cls}">${t}</span>`;
const clip=`<svg class="pclip" viewBox="0 0 40 90" aria-hidden="true"><path d="M27 8v58a11 11 0 0 1-22 0V16a7 7 0 0 1 14 0v46" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;
const sign=`<svg viewBox="0 0 120 34" aria-hidden="true"><path d="M4 24c8-14 14-18 16-12s-6 14-2 14 10-20 14-18-4 16 0 16 8-12 12-12 2 10 6 10 6-8 10-8 4 6 8 6 10-4 14-6 10-1 30-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const serial=id=>{ let h=0; for(const c of id) h=(h*31+c.charCodeAt(0))>>>0; return ("LK"+h.toString().padEnd(10,"7")+"93"+(h%9973)).slice(0,20); };

function receiptHTML(f,p){
  const meta=(p&&p.meta)||[];
  const get=k=>{ const m=meta.find(([a])=>new RegExp(k,"i").test(a)); return m?m[1]:""; };
  const role=get("role")||f.role, when=get("time|year|date")||f.year, plat=get("platform|deliver|scope|users")||"";
  return `<div class="rcpt" data-drag>
    ${clip}
    <div class="rc-h">Receipt</div>
    <div class="rc-g"><div><small>Filed by</small><b>V. V. Singh</b></div><div><small>Date</small><b>${E(when)}</b></div></div>
    <div class="rc-g one"><div><small>Role</small><b>${E(role)}</b></div></div>
    ${plat?`<div class="rc-g one"><div><small>Scope</small><b>${E(plat)}</b></div></div>`:""}
    <div class="rc-sg"><small>${E(f.code)} · ${serial(f.id).slice(0,12)}</small>${sign}</div>
  </div>`;
}
function excerptHTML(f,p){
  let pairs=[];
  if(typeof BRIEF!=="undefined"&&BRIEF[f.id]) pairs=BRIEF[f.id].slice(0,3);
  const lede=p?p.lede:f.short;
  const body=pairs.length?pairs.map(([k,v])=>`<p><b>${E(k)}</b>${E(v)}</p>`).join(""):`<p>${E(lede)}</p>`;
  return `<aside class="xcp" data-drag aria-label="Brief for ${E(f.name)}">
    <div class="xcp-top"><small>Brief · ${E(f.code)}</small><small class="xcp-grip" aria-hidden="true">Drag</small></div>
    <h3 class="xcp-h">The brief</h3>
    <div class="xcp-b">${body}</div>
    <div class="xcp-f"><small>Last known revision · ${E(f.year)}</small>${ink("Filed")}</div>
  </aside>`;
}

/* ---------- the file shell around every page ------------------------------ */
function shellHTML(f){
  const i=PAGE_FILES.indexOf(f), prev=PAGE_FILES[(i-1+PAGE_FILES.length)%PAGE_FILES.length], next=PAGE_FILES[(i+1)%PAGE_FILES.length];
  const p=byId[f.id];
  const mins=p?Math.max(1,Math.round((JSON.stringify(p.secs||[])+(p.lede||"")).split(/\s+/).length/230)):0;
  const status=p&&STATUS[f.id]&&STATUS[f.id]!==f.year?STATUS[f.id]:"";
  const side=(g,cls)=>`<a class="sd-tab ${cls}" href="${href(g.id)}" data-f="${g.id}" style="--fz-c:${g.c};--fz-ci:${g.ink}" ${cls==="cur"?'aria-current="page"':""}><span>${E(g.name)}</span></a>`;
  return `<div class="fl${p?" is-case":""}" style="--fz-c:${f.c};--fz-ci:${f.ink}" data-file="${f.id}">
    <header class="fl-top">
      <nav class="fl-crumb" aria-label="Breadcrumb"><a href="${href("top")}" data-f="top">Files</a><i>/</i><a href="${href("top")}" data-f="top" data-to="${f.drawer.id}">Drawer ${f.drawer.key}</a><i>/</i><span>File ${f.code}</span></nav>
      <h1 class="fl-title" data-text="${E(f.name)}">${E(f.name)}</h1>
      <dl class="fl-note">
        <div><dt>Brief</dt><dd>${E(f.short)}</dd></div>
        <div><dt>Year</dt><dd>${E(f.year)}${status?" · "+E(status):""}</dd></div>
      </dl>
    </header>
    <div class="fl-folder">
      <div class="fl-sides">${side(prev,"prev")}${side(f,"cur")}${side(next,"next")}</div>
      ${p||f.id==="about"?excerptHTML(f,p):""}
      ${p?receiptHTML(f,p):""}
      <div class="fl-sheet">
        <div class="fl-holes" aria-hidden="true"></div>
        <div class="fl-serial" aria-hidden="true">${serial(f.id)}</div>
        ${ink("File "+f.code,"fl-stamp")}
        <div class="fl-margin"><small>Drawer ${f.drawer.key}</small><p>${p?E(p.cat):E(f.role)}</p>${mins?`<small>Reading</small><p>${mins} min</p>`:""}</div>
        <div class="fl-body"></div>
        <footer class="fl-end">
          <div>${ink("End of file "+f.code)}</div>
          <a href="${href(next.id)}" data-f="${next.id}"><small>Next file · ${next.code}</small><span>${E(next.name)} →</span></a>
        </footer>
      </div>
    </div>
  </div>`;
}

/* ---------- the pages I add: services and the intake form ----------------- */
function servicesHTML(){
  return `<article class="fz-doc">
    <div class="g3 fz-intro2"><div class="span2"><small class="kick">Freelance · ${E(CFG.location)}</small>
      <h2 class="fz-it">Hire me for a sprint, a launch, or the long haul</h2>
      <p class="fz-lede">I work with founders, product teams and studios who need a designer who can go from a messy problem to shipped screens, and who is at ease when AI is part of the product.</p></div>
      <dl class="fz-aside"><div><dt>Pricing</dt><dd>Fixed quotes by default. Day rate for open-ended work.</dd></div><div><dt>Status</dt><dd>${E(CFG.available)}</dd></div></dl></div>
    <div class="svc" role="table" aria-label="Services and rates">
      <div class="svc-r svc-hd" role="row"><span role="columnheader">Service</span><span role="columnheader">What you get</span><span role="columnheader"><span>Usually</span><span>Rate</span></span></div>
      ${CFG.services.map((s,i)=>`<div class="svc-r" role="row"><span role="cell" class="svc-k"><small>${String(i+1).padStart(2,"0")}</small>${E(s.k)}</span><span role="cell">${E(s.d)}</span><span role="cell" class="svc-n"><span>${E(s.t)}</span><b>${E(s.r)}</b></span></div>`).join("")}
      <div class="svc-r svc-ft" role="row"><span role="cell" class="svc-k"><small>—</small>Day rate</span><span role="cell">For audits, workshops and anything hard to scope.</span><span role="cell" class="svc-n"><span>Any length</span><b>${E(CFG.dayRate)}</b></span></div>
    </div>
    <h3 class="fz-h3">How a file moves</h3>
    <ol class="steps">
      <li class="g3"><span class="st-k"><small>01</small>Intake call</span><span>Thirty minutes, free. You talk, I ask questions until the problem is clear.</span></li>
      <li class="g3"><span class="st-k"><small>02</small>Proposal</span><span>Scope, timeline and a fixed quote within 48 hours.</span></li>
      <li class="g3"><span class="st-k"><small>03</small>Working</span><span>Weekly reviews. The Figma file is always open to you.</span></li>
      <li class="g3"><span class="st-k"><small>04</small>Handover</span><span>Specs, assets and a week of developer support after launch.</span></li>
    </ol>
    <div class="fz-cta g3"><div class="span2"><a class="fz-btn" href="${href("start")}" data-f="start">Start a project →</a></div><div>${ink(E(CFG.available),"red")}</div></div>
  </article>`;
}
function startHTML(){
  const chips=(name,opts)=>`<div class="chips" role="group">${opts.map((o,i)=>`<label><input type="radio" name="${name}" value="${E(o)}"><span>${E(o)}</span></label>`).join("")}</div>`;
  return `<article class="fz-doc">
    <div class="g3 fz-intro2"><div class="span2"><small class="kick">New file · intake sheet</small>
      <h2 class="fz-it">Tell me what you’re making</h2>
      <p class="fz-lede">Fill this in and it opens an email to me with everything attached. I reply to every file within 48 hours, even when the answer is no.</p></div>
      <dl class="fz-aside"><div><dt>Reply</dt><dd>Within 48 hours</dd></div><div><dt>Or write</dt><dd><a href="mailto:${CFG.email}">${CFG.email}</a></dd></div></dl></div>
    <form class="intake" id="intake" novalidate>
      <div class="g3 in-row"><label class="fld"><small>Your name</small><input name="name" autocomplete="name" required></label>
      <label class="fld"><small>Email</small><input name="email" type="email" autocomplete="email" required></label>
      <label class="fld"><small>Company or project</small><input name="company" autocomplete="organization"></label></div>
      <fieldset class="fld g3 in-row"><legend class="lg"><small>What are we making?</small></legend><div class="span2">${chips("type",["AI product or agent","App or web product","Design system","Brand identity","Audit","Not sure yet"])}</div></fieldset>
      <fieldset class="fld g3 in-row"><legend class="lg"><small>Budget</small></legend><div class="span2">${chips("budget",["Under $2k","$2k–5k","$5k–10k","$10k+","Let’s talk"])}</div></fieldset>
      <fieldset class="fld g3 in-row"><legend class="lg"><small>Timeline</small></legend><div class="span2">${chips("when",["As soon as possible","In 1–3 months","Later this year"])}</div></fieldset>
      <label class="fld g3 in-row"><small class="lg">Tell me about it</small><textarea class="span2" name="msg" rows="5" placeholder="What is it, who is it for, and what does done look like?"></textarea></label>
      <div class="g3 in-row"><span></span><div class="span2 in-f"><button class="fz-btn" type="submit">File it →</button><span class="in-s" role="status"></span></div></div>
      <div class="filed" aria-hidden="true">Filed</div>
    </form>
  </article>`;
}

/* ---------- chrome: header and footer -------------------------------------- */
function chrome(){
  const hd=D.createElement("header"); hd.className="fz-nav"; hd.id="fz-nav";
  hd.innerHTML=`<div class="fz-w g3">
    <a class="fz-mark" href="${href("top")}" data-f="top" aria-label="${E(CFG.name)}, all files">${E(CFG.name)}</a>
    <nav class="fz-l" aria-label="Main">
      <a href="${href("top")}" data-f="top" data-to="work">Work</a>
      <a href="${href("services")}" data-f="services">Services</a>
      <a href="${href("about")}" data-f="about">About</a>
      <a href="${href("not-ai")}" data-f="not-ai">Not AI</a></nav>
    <div class="fz-r"><span class="fz-av"><i></i>${E(CFG.available)}</span><a class="fz-start" href="${href("start")}" data-f="start">Start a project</a></div>
  </div>`;
  D.body.prepend(hd);
  const ft=D.createElement("footer"); ft.className="fz-foot"; ft.id="fz-contact";
  ft.innerHTML=`<div class="fz-w">
    <div class="g3"><h2 class="span2">Got a project? <em>Let’s open a file.</em></h2></div>
    <div class="g3 ff-row">
      <div class="span2"><small>Email</small><p><a class="ff-mail" href="mailto:${CFG.email}">${CFG.email}</a> <button type="button" class="ff-copy">Copy</button></p></div>
      <div><small>Elsewhere</small><p class="ff-links"><a href="${href("start")}" data-f="start">Start a project →</a><a href="${href("services")}" data-f="services">Services &amp; rates</a><a href="${CFG.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a><a href="${CFG.resume}" target="_blank" rel="noopener">Resume ↗</a></p></div>
    </div>
    <div class="g3 ff-b"><span>© 2026 ${E(CFG.name)}</span><span>Independent product &amp; brand designer</span><span>${E(CFG.location)}</span></div>
  </div>`;
  app.after(ft);
  ft.querySelector(".ff-copy").onclick=e=>{ const b=e.currentTarget; navigator.clipboard&&navigator.clipboard.writeText(CFG.email).then(()=>{ b.textContent="Copied"; setTimeout(()=>b.textContent="Copy",1500); }).catch(()=>{}); };
}

/* ---------- home ---------------------------------------------------------- */
function homeHTML(){
  return `<div class="fz-home">
    <div class="fz-w">
      <header class="fz-hero">
        <nav class="fz-crumb" aria-label="Breadcrumb"><span>${E(CFG.name)}</span><i>/</i><span>Independent product &amp; brand designer</span></nav>
        <h1 class="fz-h1" data-text="Files 01–${String(total).padStart(2,"0")}">Files 01–${String(total).padStart(2,"0")}</h1>
        <div class="g3 fz-intro">
          <p class="span2">I design brands, games, apps and AI tools for teams who need them to work for real people. Every project I’ve shipped is filed below. Pick one, or <a href="${href("start")}" data-f="start">start a new file</a>.</p>
          <dl class="fz-facts"><div><dt>Status</dt><dd><i></i>${E(CFG.available)}</dd></div><div><dt>Based</dt><dd>${E(CFG.location)}</dd></div><div><dt>Clients</dt><dd>Microsoft (contract), The Hackett Group, startups and studios</dd></div><div><dt>Awards</dt><dd>DNA Paris Design Awards, winner 2024</dd></div></dl>
        </div>
      </header>
      ${drawersHTML()}
    </div>
  </div>`;
}

/* ---------- motion helpers ------------------------------------------------ */
const GL="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function scramble(el,dur=600){ if(!el) return; const text=el.dataset.text||el.textContent; el.textContent=text;
  if(reduceM||!el.animate) return;
  el.animate([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"none"}],{duration:dur,easing:"cubic-bezier(.2,.7,.2,1)",fill:"backwards"}); }

function draggable(el){
  let on=false,sx=0,sy=0,x=0,y=0;
  el.addEventListener("pointerdown",e=>{ if(e.button!==0||e.target.closest("a,button,input,textarea")||innerWidth<1100) return;
    on=true; sx=e.clientX-x; sy=e.clientY-y; el.setPointerCapture(e.pointerId); el.classList.add("dragging");
    D.querySelectorAll("[data-drag]").forEach(o=>o.style.zIndex=""); el.style.zIndex=30; e.preventDefault(); });
  el.addEventListener("pointermove",e=>{ if(!on) return; x=e.clientX-sx; y=e.clientY-sy; el.style.translate=`${x}px ${y}px`; });
  const up=()=>{ if(!on) return; on=false; el.classList.remove("dragging"); el.classList.add("moved"); };
  el.addEventListener("pointerup",up); el.addEventListener("pointercancel",up);
}

/* ---------- render override ------------------------------------------------ */
const baseRender=window.render;
let leaving=false;

function afterPage(){ try{ lenis&&lenis.resize(); }catch(e){} }
function enterFile(fl){
  scramble(fl.querySelector(".fl-title"),800);
  if(reduceM){ fl.classList.add("in","done"); return; }
  requestAnimationFrame(()=>requestAnimationFrame(()=>fl.classList.add("in")));
  setTimeout(()=>{ fl.classList.add("done"); afterPage(); },1600);
}
function wrapFile(id){
  const f=FILE[id]; if(!f) return;
  const tmp=D.createElement("div"); tmp.innerHTML=shellHTML(f); const fl=tmp.firstElementChild;
  fl.querySelector(".fl-body").append(...app.childNodes);
  app.replaceChildren(fl);
  fl.querySelectorAll("[data-drag]").forEach(draggable);
  normalizeType(fl.querySelector(".fl-body"));
  requestAnimationFrame(()=>prints(fl.querySelector(".fl-body")));
  enterFile(fl); afterPage();
}
/* The old content was set in a narrow sans at 15–19px. Mono runs wider, so bring
   every running-text element onto the two body sizes of the system: 14px and 12px. */
/* Pictures are prints dropped into the file: square corners, a slight alternating tilt.
   The tilt goes on the picture's own frame (the tightest wrapper around it), using the
   independent `rotate` property so it never fights the original reveal animations. */
const TILTS=[-0.9,0.7,-0.5,1.1,-0.7,0.5,-1.1,0.8];
function prints(root){
  if(!root) return;
  let k=0;
  root.querySelectorAll("img,video").forEach(m=>{
    if(m.closest(".print")) return;
    const r=m.getBoundingClientRect(); if(r.width&&r.width<140) return;      /* icons, avatars, logos */
    /* walk out through the wrappers that hug this one picture, squaring any rounded ones */
    let el=m; const chain=[];
    for(let i=0;i<7&&el.parentElement&&!el.parentElement.classList.contains("fl-body");i++){
      const pa=el.parentElement, pr=pa.getBoundingClientRect();
      const tight=pr.width<=Math.max(r.width,1)+160&&pa.querySelectorAll("img,video").length===1&&!/^(SECTION|ARTICLE|MAIN)$/.test(pa.tagName)&&!pa.matches(".flow,.cmain,.csec,.cbody,.cs");
      if(!tight) break;
      if(parseFloat(getComputedStyle(pa).borderTopLeftRadius)>0) pa.classList.add("sq");
      chain.push(pa); el=pa;
    }
    /* the print is the outermost hugging wrapper that is visibly a surface (fill, gradient or shadow),
       so a designed backdrop tilts together with its screenshot; otherwise the picture itself */
    const surf=e=>{ const c=getComputedStyle(e); return !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor)||c.backgroundImage!=="none"||c.boxShadow!=="none"; };
    let frame=m; for(const c of chain){ if(surf(c)) frame=c; }
    m.classList.add("sq");
    frame.classList.add("print");
    frame.style.setProperty("--tilt",TILTS[k++%TILTS.length]+"deg");
  });
}
function normalizeType(root){
  if(!root) return;
  /* rule: anything set above 20px is display type (Garamond); below that it is mono at 14px or 12px */
  const L=[];
  root.querySelectorAll("p,li,dd,dt,td,th,span,a,div,figcaption,blockquote,label,h2,h3,h4,h5,h6,strong,b,em").forEach(el=>{
    if(el.closest(".btn,svg")) return;
    let own=false; for(const n of el.childNodes){ if(n.nodeType===3&&n.textContent.trim()){ own=true; break; } }
    if(!own) return;
    const cs=getComputedStyle(el); L.push([el,parseFloat(cs.fontSize),/Plex/i.test(cs.fontFamily)]);
  });
  L.forEach(([el,s,mono])=>{
    if(s>20.5) el.classList.add("dg");
    else if(mono&&s>=14.5) el.classList.add("mb");
    else if(mono&&s>12.5&&s<14.5) el.classList.add("ms");
  });
}
function ownPage(id,html,title){
  current=id; app.removeAttribute("data-pre");
  app.innerHTML=`<article class="cs fz-own">${html}</article>`;
  document.title=title+" · "+CFG.name;
  window.scrollTo(0,0); try{ lenis&&lenis.scrollTo(0,{immediate:true,force:true}); }catch(e){}
  wrapFile(id);
  if(id==="start") wireIntake();
}
function wireHome(){
  const home=app.querySelector(".fz-home"); if(!home) return;
  scramble(home.querySelector(".fz-h1"),850);
  home.querySelectorAll(".dr-stack").forEach(st=>st.querySelectorAll(".dr-row").forEach((r,i)=>r.style.setProperty("--fz-d",(Math.min(i,12)*40)+"ms")));
  if(reduceM) home.classList.add("in"); else requestAnimationFrame(()=>requestAnimationFrame(()=>home.classList.add("in")));
  let timer=0;
  const openRow=row=>{ clearTimeout(timer); home.querySelectorAll(".dr-row.open").forEach(r=>r!==row&&r.classList.remove("open")); row.classList.add("open"); };
  const closeRow=row=>{ timer=setTimeout(()=>row.classList.remove("open"),60); };
  home.querySelectorAll(".dr-row").forEach(row=>{
    const tab=row.querySelector(".dr-tab"), band=row.querySelector(".dr-band");
    if(!touch){
      tab.addEventListener("mouseenter",()=>openRow(row));
      band.addEventListener("mouseenter",()=>openRow(row));
      row.addEventListener("mouseleave",()=>closeRow(row));
    }
    tab.addEventListener("focus",()=>openRow(row));
    row.addEventListener("focusout",e=>{ if(!row.contains(e.relatedTarget)) row.classList.remove("open"); });
    band.addEventListener("click",()=>tab.click());
  });
}
window.render=function(h){
  leaving=false;
  if(h==="services") return ownPage("services",servicesHTML(),"Services & rates");
  if(h==="start") return ownPage("start",startHTML(),"Start a project");
  if(byId[h]||h==="about"||h==="not-ai"){ baseRender(h); wrapFile(h); return; }
  /* home */
  const was=current; current=null; app.removeAttribute("data-pre");
  app.innerHTML=homeHTML(); document.title=CFG.name+" · Independent product & brand designer";
  wireHome(); afterPage();
  const t=h&&h!=="top"&&D.getElementById(h);
  if(t){ setTimeout(()=>{ const y=t.getBoundingClientRect().top+scrollY-88; try{ lenis?lenis.scrollTo(y,{immediate:!was}):scrollTo(0,y); }catch(e){ scrollTo(0,y); } },was?60:0); }
  else { scrollTo(0,0); try{ lenis&&lenis.scrollTo(0,{immediate:true,force:true}); }catch(e){} }
};

/* ---------- leaving a page ------------------------------------------------- */
function leave(id,to,srcTab){
  if(leaving) return; leaving=true;
  const nav=()=>{ if(id==="top"&&to){ history.pushState(null,"",VAR?"/#"+to:"#"+to); dispatchEvent(new HashChangeEvent("hashchange")); } else go(id); };
  if(reduceM){ nav(); return; }
  const home=app.querySelector(".fz-home"), fl=app.querySelector(".fl");
  if(home&&srcTab){
    const row=srcTab.closest(".dr-row"), y0=row.getBoundingClientRect().top;
    home.querySelectorAll(".dr-row").forEach(r=>{ const d=Math.abs(r.getBoundingClientRect().top-y0); r.style.setProperty("--fz-od",Math.min(d/6,180)+"ms"); });
    row.classList.add("picked","open"); home.classList.add("out"); setTimeout(nav,460);
  }
  else if(fl){ fl.classList.add("out"); setTimeout(nav,360); }
  else nav();
}
D.addEventListener("click",e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
  const a=e.target.closest("a[data-f]"); if(!a) return;
  const id=a.dataset.f, f=FILE[id];
  if(f&&f.ext) return;                                    /* external links open normally */
  if(touch&&a.classList.contains("dr-tab")){ const row=a.closest(".dr-row"); if(row&&!row.classList.contains("open")&&!row.classList.contains("last")){ e.preventDefault(); D.querySelectorAll(".dr-row.open").forEach(r=>r.classList.remove("open")); row.classList.add("open"); return; } }
  e.preventDefault();
  if(id==="top"&&a.dataset.to&&!current){ const t=D.getElementById(a.dataset.to); if(t){ const y=t.getBoundingClientRect().top+scrollY-88; try{ lenis?lenis.scrollTo(y):scrollTo({top:y,behavior:"smooth"}); }catch(_){ scrollTo(0,y); } return; } }
  if(id===current||(id==="top"&&!current&&!a.dataset.to)){ try{ lenis?lenis.scrollTo(0):scrollTo({top:0,behavior:"smooth"}); }catch(_){} return; }
  leave(id,a.dataset.to,a.classList.contains("dr-tab")?a:null);
},true);

/* ---------- intake form → email ------------------------------------------- */
function wireIntake(){
  const f=D.getElementById("intake"); if(!f) return;
  f.addEventListener("submit",e=>{ e.preventDefault();
    const d=new FormData(f), st=f.querySelector(".in-s");
    if(!d.get("name")||!d.get("email")||!/.+@.+\..+/.test(d.get("email"))){ st.textContent="Add your name and a valid email first."; f.classList.remove("is-filed"); return; }
    const body=`Name: ${d.get("name")}\nEmail: ${d.get("email")}\nCompany: ${d.get("company")||"-"}\nMaking: ${d.get("type")||"-"}\nBudget: ${d.get("budget")||"-"}\nTimeline: ${d.get("when")||"-"}\n\n${d.get("msg")||""}`;
    location.href=`mailto:${CFG.email}?subject=${encodeURIComponent("New project file: "+(d.get("company")||d.get("name")))}&body=${encodeURIComponent(body)}`;
    f.classList.add("is-filed"); st.textContent="Your email app should open with the file attached.";
  });
}

/* a picture missing from the archive hides quietly instead of showing a broken icon */
D.addEventListener("error",e=>{ const t=e.target; if(t&&t.tagName==="IMG"){ t.classList.add("miss"); const th=t.closest(".m-t"); if(th) th.remove(); } },true);

/* ---------- boot ------------------------------------------------------------ */
chrome();
render(routeKey());
})();
