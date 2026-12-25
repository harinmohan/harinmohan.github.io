const DATA_BASE = "data/";
const header = `<header class="site-header"><a class="brand" href="index.html"><span class="brand-mark">HM</span><span><b>Harin M. Mohan</b><small>ACADEMIC PORTFOLIO</small></span></a><button class="menu-toggle" aria-label="Open navigation" aria-expanded="false">☰</button><nav class="main-nav" aria-label="Main navigation"><a href="index.html">Home</a><a href="about.html">About</a><a href="research.html">Research &amp; Publications</a><a href="teaching.html">Teaching &amp; Outreach</a><a href="activities.html">Activities</a><a href="calendar.html">Academic Calendar</a></nav><a class="header-contact" href="mailto:harinmm@tkmce.ac.in">Contact ↗</a></header>`;
const footer = `<footer class="site-footer"><span>© <span id="year"></span> Dr. Harin M. Mohan</span><span>Academic Portfolio · Electrical Engineering</span><a href="mailto:harinmm@tkmce.ac.in">Contact</a></footer>`;
if(document.getElementById("shared-header")) document.getElementById("shared-header").outerHTML=header;
if(document.getElementById("shared-footer")) document.getElementById("shared-footer").outerHTML=footer;
/* Set the active navigation item from the current page URL. */
function setActiveNavigation(){
  const currentPage = window.location.pathname.split("/").filter(Boolean).pop() || "index.html";

  document.querySelectorAll(".main-nav a").forEach(link=>{
    const target = new URL(link.getAttribute("href"), window.location.href);
    const targetPage = target.pathname.split("/").filter(Boolean).pop() || "index.html";
    const isActive = targetPage === currentPage;

    link.classList.toggle("active", isActive);
    if(isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}
setActiveNavigation();
const toggle=document.querySelector(".menu-toggle"); if(toggle) toggle.addEventListener("click",()=>{const nav=document.querySelector(".main-nav");const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open))});
document.querySelectorAll("main > section, .page-hero, .content-section").forEach(el=>el.classList.add("fade-in"));
const year=document.getElementById("year"); if(year)year.textContent=new Date().getFullYear();
async function loadData(){try{const r=await fetch(DATA_BASE+"site-content.json?v=courses-20261225-3");if(!r.ok)return;const d=await r.json();
  renderCards("rnd-list",d.researchProjects,"project");renderTable("grants-list",d.grants,["year","title","fundingAgency","role","status","amount","duration"]);renderTable("students-list",d.students,["degree","title","year","status","role"]);
  renderList("publication-list",d.publications,p=>`<b>${esc(p.title)}</b> (${esc(p.year)}). ${esc(p.venue||"")} ${p.doi?`<a target="_blank" rel="noopener" href="https://doi.org/${encodeURIComponent(p.doi)}">DOI ↗</a>`:""}`);
  renderList("patent-list",d.patents,p=>`<b>${esc(p.title)}</b> — ${esc(p.type||"Patent")} · ${esc(p.year)} ${p.number?`· ${esc(p.number)}`:""} ${p.status?`· ${esc(p.status)}`:""}`);
  renderTeachingCourses("courses-list",d.courses);
  renderCards("talks-list",d.talks,"talk");renderVideos("videos-list",d.videos);
  renderList("awards-list",d.awards,x=>`<b>${esc(x.title)}</b> · ${esc(x.year)} ${esc(x.description||"")}`);
  renderList("administrative-list",d.administrative,x=>`<b>${esc(x.role)}</b> · ${esc(x.organisation||"")} · ${esc(x.period||"")}<br>${esc(x.description||"")}`);
  renderList("memberships-list",d.memberships,x=>`<b>${esc(x.name)}</b> · ${esc(x.period||"")}`);
  renderList("committees-list",d.committees,x=>`<b>${esc(x.role)}</b> · ${esc(x.organisation||"")} · ${esc(x.period||"")}`);
  renderList("contributions-list",d.contributions,x=>`<b>${esc(x.title)}</b> · ${esc(x.description||"")}`);
  if(d.calendar){const desc=document.getElementById("calendar-description");if(desc&&d.calendar.description)desc.textContent=d.calendar.description;const b=document.getElementById("booking-link");if(b&&d.calendar.bookingUrl)b.href=d.calendar.bookingUrl;const wrap=document.getElementById("calendar-frame-wrap");if(wrap&&d.calendar.embedUrl){const f=document.createElement("iframe");f.src=d.calendar.embedUrl;f.title="Academic calendar";f.loading="lazy";f.referrerPolicy="no-referrer-when-downgrade";wrap.replaceChildren(f)}}
}catch(e){console.warn("Portfolio content could not be loaded",e)}}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderList(id,arr,fn){const el=document.getElementById(id);if(!el||!arr)return;el.innerHTML=arr.map(x=>`<li>${fn(x)}</li>`).join("")}
function renderTable(id,arr,keys){const el=document.getElementById(id);if(!el||!arr)return;if(!arr.length){el.innerHTML='<p class="note">Records will be added through the private admin dashboard.</p>';return}el.innerHTML=`<div class="table-wrap"><table><thead><tr>${keys.map(k=>`<th>${esc(k.replace(/[A-Z]/g,m=>" "+m).replace(/^./,m=>m.toUpperCase()))}</th>`).join("")}</tr></thead><tbody>${arr.map(x=>`<tr>${keys.map(k=>`<td>${esc(x[k]||"—")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}

function renderTeachingCourses(id,arr){
  const root=document.getElementById(id);
  if(!root)return;
  const courses=Array.isArray(arr)?arr:[];
  const stats=document.getElementById("course-stats");
  const search=document.getElementById("course-search");
  const yearFilter=document.getElementById("course-year-filter");
  const programmeFilter=document.getElementById("course-programme-filter");
  const typeFilter=document.getElementById("course-type-filter");
  const count=document.getElementById("course-results-count");
  const reset=document.getElementById("course-reset-filters");
  if(!courses.length){
    root.innerHTML='<p class="note">Course records will be added here.</p>';
    return;
  }

  const batchSizes=new Map();
  courses.forEach(c=>batchSizes.set(c.batch,Number(c.students)||0));
  const totalBatchStrength=[...batchSizes.values()].reduce((sum,n)=>sum+n,0);
  const uniqueCodes=new Set(courses.map(c=>c.code)).size;
  if(stats){
    stats.innerHTML=
      '<article class="course-stat"><span class="course-stat-value">'+batchSizes.size+'</span><span class="course-stat-label">Batches taught</span></article>'+
      '<article class="course-stat"><span class="course-stat-value">'+uniqueCodes+'</span><span class="course-stat-label">Distinct course codes</span></article>'+
      '<article class="course-stat course-stat--wide"><span class="course-stat-value">'+totalBatchStrength.toLocaleString()+'</span><span class="course-stat-label">Students across listed batches</span></article>';
  }

  function semesterNumber(label){
    const text=String(label||"").trim().toLowerCase();
    if(text.startsWith("ist"))return 1;
    const match=text.match(/^([ivxlcdm]+)/i);
    if(!match)return 0;
    const values={i:1,v:5,x:10,l:50,c:100,d:500,m:1000};
    let total=0,previous=0;
    for(let i=match[1].length-1;i>=0;i--){
      const value=values[match[1][i].toLowerCase()]||0;
      total+=value<previous?-value:value;
      previous=Math.max(previous,value);
    }
    return total;
  }

  function compareCoursesNewestFirst(a,b){
    const aSem=semesterNumber(a.semester);
    const bSem=semesterNumber(b.semester);
    const aEven=aSem%2===0;
    const bEven=bSem%2===0;
    if(aEven!==bEven)return aEven?-1:1;
    return bSem-aSem;
  }

  function applyFilters(){
    const query=(search?.value||"").trim().toLowerCase();
    const year=yearFilter?.value||"";
    const programme=programmeFilter?.value||"";
    const type=typeFilter?.value||"";

    const filtered=courses.filter(c=>{
      const searchable=[c.code,c.subject,c.batch,c.programme,c.semester,c.academicYear,c.type].join(" ").toLowerCase();
      return (!query||searchable.includes(query)) &&
        (!year||c.academicYear===year) &&
        (!programme||c.programme===programme) &&
        (!type||c.type===type);
    });

    const courseMap=new Map();
    filtered.forEach(c=>{
      const key=[c.academicYear,c.semester,c.subject,c.type].join("|");
      if(!courseMap.has(key)){
        courseMap.set(key,{...c,codes:[],offerings:[]});
      }
      const grouped=courseMap.get(key);
      if(!grouped.codes.includes(c.code))grouped.codes.push(c.code);
      grouped.offerings.push(c);
    });

    const groupedCourses=[...courseMap.values()];
    if(count)count.textContent='Showing '+groupedCourses.length+' subject cards across '+filtered.length+' batch assignments';

    const yearGroups=new Map();
    groupedCourses.forEach(c=>{
      const key=c.academicYear||"Academic year not specified";
      if(!yearGroups.has(key))yearGroups.set(key,[]);
      yearGroups.get(key).push(c);
    });

    const sortedYears=[...yearGroups.entries()].sort((a,b)=>b[0].localeCompare(a[0]));
    root.innerHTML=sortedYears.map(([academicYear,items])=>{
      const displayYear=academicYear.replace("-", "–");
      const sortedItems=[...items].sort(compareCoursesNewestFirst);
      const cards=sortedItems.map(c=>{
        const typeClass=(c.type||"Theory").toLowerCase();
        const semesterTone=semesterNumber(c.semester)%2===1?"course-card--odd":"course-card--even";
        const offeringsMarkup=c.offerings.map(offering=>
          '<div class="course-offering">'+
            '<span class="course-programme">'+esc(offering.programme)+' programme</span>'+
            '<span><b>Batch</b> '+esc(offering.batch)+'</span>'+
            '<span><b>Batch strength</b> '+esc(offering.students)+'</span>'+
          '</div>'
        ).join("");
        const offeringHeading=c.offerings.length>1
          ?'<div class="course-offerings-heading">'+c.offerings.length+' batch offerings</div>'
          :"";

        return '<article class="course-card '+semesterTone+'">'+
          '<div class="course-card-top"><span class="course-code">'+c.codes.map(code=>esc(code)).join(' · ')+'</span><span class="course-type course-type--'+esc(typeClass)+'">'+esc(c.type)+'</span></div>'+
          '<h3>'+esc(c.subject)+'</h3>'+
          '<span class="course-semester-label">'+esc(c.semester)+'</span>'+
          '<div class="course-offerings">'+offeringHeading+offeringsMarkup+'</div>'+
          '</article>';
      }).join("");

      return '<section class="course-semester-group" aria-label="Academic year '+esc(displayYear)+'">'+
        '<div class="course-group-heading"><h3>'+esc(displayYear)+'</h3><span class="course-group-count">'+items.length+' '+(items.length===1?"subject card":"subject cards")+'</span></div>'+
        '<div class="course-card-grid">'+cards+'</div>'+
        '</section>';
    }).join("");
  }

  [search,yearFilter,programmeFilter,typeFilter].forEach(control=>{
    if(!control||control.dataset.courseFilterReady==="true")return;
    control.dataset.courseFilterReady="true";
    control.addEventListener(control===search?"input":"change",applyFilters);
  });
  if(reset&&!reset.dataset.courseResetReady){
    reset.dataset.courseResetReady="true";
    reset.addEventListener("click",()=>{
      if(search)search.value="";
      if(yearFilter)yearFilter.value="";
      if(programmeFilter)programmeFilter.value="";
      if(typeFilter)typeFilter.value="";
      applyFilters();
    });
  }
  applyFilters();
}

function renderCards(id,arr,type){const el=document.getElementById(id);if(!el||!arr)return;if(!arr.length){el.innerHTML='<p class="note">Records will be added through the private admin dashboard.</p>';return}el.innerHTML=arr.map(x=>`<article class="record-card"><h3>${esc(x.title||x.name||"")}</h3>${x.image?`<img src="${esc(x.image)}" alt="${esc(x.title||"Project image")}" loading="lazy">`:""}<p>${esc(x.description||"")}</p>${x.links?x.links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label||"Related link")} ↗</a> `).join(""):""}</article>`).join("")}
function renderVideos(id,arr){const el=document.getElementById(id);if(!el||!arr)return;if(!arr.length){el.innerHTML='<p class="note">Video links will be added through the private admin dashboard.</p>';return}el.innerHTML=arr.map(v=>`<article class="video-card"><a href="${esc(v.url)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(v.thumbnail||"")}" alt=""><div><b>${esc(v.title)}</b></div></a></article>`).join("")}
loadData();
async function loadMetrics(){try{const r=await fetch(DATA_BASE+"openalex-metrics.json");if(!r.ok)return;const m=await r.json();if(m.cited_by_count!=null)document.getElementById("metric-citations").textContent=Number(m.cited_by_count).toLocaleString();if(m.h_index!=null)document.getElementById("metric-hindex").textContent=m.h_index;if(m.i10_index!=null)document.getElementById("metric-i10").textContent=m.i10_index;if(m.updated_at)document.getElementById("metric-updated").textContent="Source: OpenAlex · Updated "+m.updated_at}catch(e){}}loadMetrics();

/* Code 009: accessible click-to-shuffle photo cube */
(function initPhotoCubeShuffle(){
  const cube = document.getElementById("photoCube") || document.querySelector(".cube-stage .photo-cube");
  if (!cube) return;

  cube.setAttribute("role", "button");
  cube.setAttribute("tabindex", "0");
  cube.setAttribute("aria-label", "Click to shuffle the six-photo cube");
  cube.setAttribute("title", "Click to shuffle the photo cube");

  let busy = false;
  let unlockTimer;

  function shuffleCube() {
    if (busy) return;
    busy = true;
    window.clearTimeout(unlockTimer);

    // Remove any previous shuffle class, force a layout refresh, then restart it.
    cube.classList.remove("is-shuffling");
    void cube.offsetWidth;
    cube.classList.add("is-shuffling");

    // Safety unlock in case the browser suppresses animationend.
    unlockTimer = window.setTimeout(() => {
      cube.classList.remove("is-shuffling");
      busy = false;
    }, 1900);
  }

  cube.addEventListener("click", shuffleCube);
  cube.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      shuffleCube();
    }
  });

  cube.addEventListener("animationend", event => {
    if (event.animationName === "code009-cube-click-shuffle") {
      window.clearTimeout(unlockTimer);
      cube.classList.remove("is-shuffling");
      busy = false;
    }
  });
})();


/* Code 009 — looping, no-blank typewriter for the Home hero */
(function initHeroTypewriter(){
  const heading=document.querySelector(".hero-typewriter");
  const output=heading?.querySelector(".typewriter-text");
  if(!heading||!output||heading.dataset.typewriterReady==="true") return;
  heading.dataset.typewriterReady="true";

  const phrases=[
    "Assistant Professor",
    "Electrical Engineering",
    "Researcher",
    "TKM College of Engineering",
    "Kollam, Kerala"
  ];

  const cursor=heading.querySelector(".typewriter-cursor");
  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reducedMotion){
    output.textContent=phrases[0];
    if(cursor) cursor.hidden=true;
    return;
  }

  let phraseIndex=0;
  let characterIndex=0;
  let deleting=false;

  function step(){
    const phrase=phrases[phraseIndex];

    if(!deleting){
      heading.classList.remove("is-between-phrases");
      characterIndex+=1;
      output.textContent=phrase.slice(0,characterIndex);

      if(characterIndex>=phrase.length){
        deleting=true;
        window.setTimeout(step,1450);
      }else{
        window.setTimeout(step,76);
      }
      return;
    }

    characterIndex-=1;
    output.textContent=phrase.slice(0,characterIndex);

    if(characterIndex<=0){
      deleting=false;
      phraseIndex=(phraseIndex+1)%phrases.length;
      heading.classList.add("is-between-phrases");
      window.setTimeout(step,150);
      return;
    }

    window.setTimeout(step,34);
  }

  // Start with the first phrase as a fallback, then begin the typing cycle.
  output.textContent="";
  step();
})();


/* Code 009 — accessible arrow controls for the Education timeline */
(function initEducationTimelineControls(){
  const timeline=document.getElementById("educationTimeline");
  const left=document.getElementById("educationTimelineLeft");
  const right=document.getElementById("educationTimelineRight");
  if(!timeline||!left||!right||timeline.dataset.arrowControlsReady==="true") return;
  timeline.dataset.arrowControlsReady="true";

  function updateButtons(){
    const maxScroll=timeline.scrollWidth-timeline.clientWidth;
    left.disabled=timeline.scrollLeft<=2;
    right.disabled=maxScroll<=2||timeline.scrollLeft>=maxScroll-2;
  }
  function scrollTimeline(direction){
    const amount=Math.max(260,Math.round(timeline.clientWidth*.78));
    timeline.scrollBy({left:direction*amount,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  }
  left.addEventListener("click",()=>scrollTimeline(-1));
  right.addEventListener("click",()=>scrollTimeline(1));
  timeline.addEventListener("scroll",updateButtons,{passive:true});
  window.addEventListener("resize",updateButtons,{passive:true});
  updateButtons();
})();

 
/* Code 009 — reusable back-to-top button on all portfolio pages */
(function initBackToTop(){
  if(!document.body || document.getElementById("backToTop")) return;
  const button=document.createElement("button");
  button.id="backToTop";
  button.className="back-to-top";
  button.type="button";
  button.setAttribute("aria-label","Back to top");
  button.setAttribute("title","Back to top");
  button.innerHTML='<span aria-hidden="true">↑</span>';
  document.body.appendChild(button);

  function updateVisibility(){
    button.classList.toggle("is-visible",window.scrollY>260);
  }
  button.addEventListener("click",()=>{
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({top:0,behavior:reduced?"auto":"smooth"});
  });
  window.addEventListener("scroll",updateVisibility,{passive:true});
  window.addEventListener("pageshow",updateVisibility);
  updateVisibility();
})();
