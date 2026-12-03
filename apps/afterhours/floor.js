/* Source adaptation of the Afterhours Agents night shift board and provider directory. */
(() => {
  'use strict';
  const KANBAN_KEY = 'public_studio_afterhours_alter_kanban_v1';
  const PROVIDERS_KEY = 'public_studio_afterhours_alter_providers_v1';
  const root = document.querySelector('#ahApp');
  const cfg = () => window.SITE_CONFIG;
  const columns = cfg().afterhours.kanbanColumns;
  const volatileState = new Map();
  let kanbanSearch = '', kanbanAgentFilter = 'ALL', kanbanPrioFilter = 'ALL', draggedId = null;
  let handFilter = 'crew', handSearch = '', frame = 0, noticeTimer;
  const safePhoto = /^(?:\.\.\/\.\.\/art\/[\w/-]+\.webp|data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/=]+)$/;
  function announce(text) {
    const note = document.querySelector('#notice');
    note.textContent = text;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { note.textContent = ''; }, 4800);
  }
  function getState(key) {
    if (volatileState.has(key)) return volatileState.get(key);
    try { return localStorage.getItem(location.pathname + ':' + key); } catch { return null; }
  }
  function writeState(key, data) {
    const value = JSON.stringify(data);
    try { localStorage.setItem(location.pathname + ':' + key, value); volatileState.delete(key); }
    catch { volatileState.set(key, value); announce('This browser cannot save. Changes last until this tab closes.'); }
  }
  function readRecords(key, oldKey, normalize) {
    let serialized = getState(key);
    const migration = serialized === null;
    if (migration) serialized = getState(oldKey);
    try {
      const decoded = JSON.parse(serialized);
      if (!Array.isArray(decoded)) return null;
      const clean = decoded.filter(r => r && typeof r.id === 'string' && typeof r.name === 'string').map(normalize);
      if (migration) writeState(key, clean);
      return clean;
    } catch { return null; }
  }
  function normalizeCard(row) {
    const found = cfg().apps.find(a => a.name === row.name);
    const src = String(row.file || '');
    return {...row, category:String(row.category || 'APP'), tools:Array.isArray(row.tools) ? row.tools : [],
      file:found?.file || (/^#\/hands\/app-\d\d$/.test(src) ? src : ''),
      priority:/^P[0-3]$/.test(row.priority) ? row.priority : 'P1',
      column:columns.some(c => c.id === row.column) ? row.column : 'queued'};
  }
  function normalizeProvider(row) {
    const seed = cfg().afterhours.coreProviders.find(p => p.id === row.id);
    return {id:row.id,name:row.name,role:String(row.role || ''),tools:Array.isArray(row.tools) ? row.tools : [],
      portrait:safePhoto.test(row.portrait) ? row.portrait : (seed?.portrait || '../../art/subzero.webp')};
  }
  function getCoreProviders() {
    return readRecords(PROVIDERS_KEY,'public_studio_afterhours_providers_v1',normalizeProvider) || cfg().afterhours.coreProviders;
  }
  const saveCoreProviders = list => writeState(PROVIDERS_KEY, list);
  const saveKanbanItems = list => writeState(KANBAN_KEY, list);
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function inferTools(app) {
    const c = String(app.category || "").toUpperCase();
    if (c.includes("GAMING")) return ["Nano Banana Pro", "Chrome CDP QA", "GitHub CI"];
    if (c.includes("FITNESS")) return ["Three.js r160", "Blender 3D", "Framer Integration"];
    if (c.includes("CREATOR") || c.includes("BRAND")) return ["Spline", "Nano Banana Pro", "Blender 3D"];
    return ["Obsidian Vault", "CodeRabbit /code-review", "Chrome CDP QA"];
  }

  function getKanbanItems() {
    const saved = readRecords(KANBAN_KEY, "public_studio_afterhours_kanban_v1", normalizeCard);
    if (saved) return saved;
    const providers = getCoreProviders();
    const cols = ["in_shift", "assigned", "qa_review", "queued", "complete"];
    const seeded = (cfg().apps || []).map((app, i) => ({
      id: `KB-${String(i + 1).padStart(2, "0")}`,
      name: app.name,
      category: app.category || "APP",
      source: app.source || "html",
      file: app.file,
      column: cols[i % cols.length],
      priority: i < 4 ? "P0" : (i < 12 ? "P1" : (i < 24 ? "P2" : "P3")),
      primaryAgent: (providers[i % Math.max(1, providers.length)] || {}).id || "antigravity",
      helperAgent: (providers[(i + 1) % Math.max(1, providers.length)] || {}).id || "freebuff",
      tools: inferTools(app),
      note: "",
      custom: false
    }));
    saveKanbanItems(seeded);
    return seeded;
  }
  const option = (value, label, current) => `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(label)}</option>`;
  function providerOptions(list, selected){ return list.map(p => option(p.id,p.name,selected)).join(''); }
  const priorities = ['P0','P1','P2','P3'];
  const priorityOptions = selected => priorities.map((p,i) => option(p,p+' · '+['Urgent','High','Normal','Later'][i],selected)).join('');
  function getHands() {
    const apps=cfg().apps.map((a,i)=>({slug:'app-'+String(i+1).padStart(2,'0'),name:a.name,role:a.category,art:a.art,tools:inferTools(a),app:true}));
    return [...cfg().crew,...apps];
  }
  function home() {
    const items=getKanbanItems(), active=items.filter(r=>r.column==='in_shift').length;
    return `<section class="suit-scroll" aria-labelledby="suit-title"><div class="stage"><div class="frame"></div>
    <div class="stage-tag"><i></i> <span id="identity">01 / DEV PENGUIN</span></div><span class="stage-coord">ASTRAL CORE <em>/</em> NIGHT OPERATIONS</span>
    <div class="portraits" aria-hidden="true"><img class="base" src="../../art/coder-portrait.webp" alt=""><img class="suited" src="../../art/goku-portrait.webp" alt=""></div>
    <div class="headlines" aria-hidden="true"><div class="original"><span>AFTER</span><b>HOURS</b></div><div class="shifted"><span>NIGHT</span><b>SHIFT</b></div></div>
    <h1 class="sr" id="suit-title">Afterhours Agents</h1>
    <div class="stage-copy"><p>One board for the night shift.</p><a class="action" href="#/board">Open shift board <span>↗</span></a></div>
    <button id="suitToggle" class="suit-toggle" type="button">Suit up ↓</button>
    <div class="meter"><span>SUIT INTEGRITY <b id="percent">000%</b></span><div class="track"><i></i></div><span>STATUS <b id="suitStatus">ON STANDBY</b></span></div>
    </div></section>
    <section class="landing"><div class="kicker">NIGHT DESK / OVERVIEW</div><h2>On the floor.</h2><div class="portals">
    <a href="#/board"><small>Shift board</small><strong>${items.length}</strong><span>cards · ${active} in shift ↗</span></a>
    <a href="#/hands"><small>Hands directory</small><strong>${getHands().length}</strong><span>night hands and app desks ↗</span></a>
    <a href="#/bench"><small>Agent bench</small><strong>${getCoreProviders().length}</strong><span>editable agent profiles ↗</span></a>
    </div></section>`;
  }
  function pageHead(label,title,desc) { return `<div class="page-head"><span class="kicker">${label}</span><h1>${title}</h1><p>${desc}</p></div>`; }
  function cardView(c,ci,providers) {
    const lead=providers.find(p=>p.id===c.primaryAgent), cardId=esc(c.id);
    return `<article class="ah-kanban-card" draggable="true" data-kb-id="${cardId}">
      <div class="card-id"><small>${cardId}</small><strong>${esc(c.priority)}</strong></div><h3>${esc(c.name)}</h3><p class="category">${esc(c.category)}</p>
      <div class="card-base"><span class="assigned">${lead ? `<img src="${esc(lead.portrait)}" alt="">${esc(lead.name)}` : 'Unassigned'}</span>
      <span class="steps"><button type="button" class="ah-kb-step" data-kb-id="${cardId}" data-dir="-1" aria-label="Move ${esc(c.name)} back" ${ci===0?'disabled':''}>‹</button>
      <button type="button" class="ah-kb-step" data-kb-id="${cardId}" data-dir="1" aria-label="Move ${esc(c.name)} forward" ${ci===columns.length-1?'disabled':''}>›</button></span></div>
      <details class="card-options" data-id="${cardId}"><summary>Card details</summary>
        <label>Lead agent<select class="ah-kb-field" data-kb-id="${cardId}" data-field="primaryAgent">${providerOptions(providers,c.primaryAgent)}</select></label>
        <label>Helper<select class="ah-kb-field" data-kb-id="${cardId}" data-field="helperAgent">${providerOptions(providers,c.helperAgent)}</select></label>
        <label>Priority<select class="ah-kb-field" data-kb-id="${cardId}" data-field="priority">${priorityOptions(c.priority)}</select></label>
        <div class="tool-list">${cfg().afterhours.connectorTools.map(t=>`<button type="button" data-kb-id="${cardId}" data-kb-tool="${esc(t)}" aria-pressed="${c.tools.includes(t)}" class="tool ${c.tools.includes(t)?'active':''}">${esc(t)}</button>`).join('')}</div>
        <label>Shift note<textarea rows="2" class="ah-kb-field" data-kb-id="${cardId}" data-field="note">${esc(c.note)}</textarea></label>
        ${c.file ? `<a class="sub-link" href="${esc(c.file)}">Open app hand ↗</a>` : ''}
      </details></article>`;
  }
  function renderKanbanSectionHtml() {
    const providers=getCoreProviders(),items=getKanbanItems(),q=kanbanSearch.toLowerCase().trim();
    const filtered=items.filter(c=>(kanbanAgentFilter==='ALL'||[c.primaryAgent,c.helperAgent].includes(kanbanAgentFilter))&&(kanbanPrioFilter==='ALL'||c.priority===kanbanPrioFilter)&&(!q||[c.name,c.category].some(s=>s.toLowerCase().includes(q))));
    return `<div class="board-controls"><label>Find a card<input type="search" id="ahKbSearch" placeholder="Title or category" value="${esc(kanbanSearch)}"></label>
    <label>Agent<select id="ahKbAgentFilter">${option('ALL','All agents',kanbanAgentFilter)}${providerOptions(providers,kanbanAgentFilter)}</select></label>
    <label>Priority<select id="ahKbPrioFilter">${option('ALL','All priorities',kanbanPrioFilter)}${priorityOptions(kanbanPrioFilter)}</select></label><button id="compose" class="action">+ Add card</button></div>
    <form id="ahKbAddForm" class="composer" hidden><label>Card title<input id="ahKbNewName" maxlength="160" required placeholder="What needs doing?"></label>
    <label>Category<input id="ahKbNewCat" value="App task" maxlength="50"></label><label>Lead agent<select id="ahKbNewAgent">${providerOptions(providers,'')}</select></label>
    <label>Priority<select id="ahKbNewPrio">${priorityOptions('P1')}</select></label><button class="action" type="submit">Add to board</button></form>
    <div class="board-meta"><span>${filtered.length} of ${items.length} cards</span><span>Drag a card or use its arrows</span></div>
    <div class="board-track" id="ahExactKanbanBoard">${columns.map((col,i)=>{const records=filtered.filter(c=>c.column===col.id);return `<section class="ah-kanban-col" data-kb-col="${col.id}" style="--col:${col.accent}"><h2><i></i><span>${esc(col.label)}</span><small>${records.length}</small></h2><div class="stack">${records.map(c=>cardView(c,i,providers)).join('')||'<span class="empty">No cards here</span>'}</div></section>`}).join('')}</div>
    <details class="board-settings"><summary>Board settings</summary><button type="button" id="ahKbResetBtn">Restore starter cards</button></details>`;
  }
  function refreshKanbanOnly(focusId) {
    const host=document.getElementById('ahExactKanbanHost');
    if(!host) return;
    const open=new Set([...host.querySelectorAll('details[open][data-id]')].map(d=>d.dataset.id));
    const drafts=[...host.querySelectorAll('#ahKbAddForm input,#ahKbAddForm select')].map(el=>[el.id,el.value]);
    const wasComposing=host.querySelector('#ahKbAddForm')?.hidden===false;
    const position=host.querySelector('.board-track')?.scrollLeft||0;
    host.innerHTML=renderKanbanSectionHtml();
    host.querySelectorAll('details[data-id]').forEach(d=>{d.open=open.has(d.dataset.id);});
    const form=document.getElementById('ahKbAddForm');
    if(wasComposing&&focusId!=='added'){form.hidden=false;for(const [id,val] of drafts)document.getElementById(id).value=val;}
    host.querySelector('.board-track').scrollLeft=position;
    document.getElementById('compose').onclick=()=>{form.hidden=!form.hidden;if(!form.hidden)document.getElementById('ahKbNewName').focus();};
    bindKanbanEvents();
    if(typeof focusId==='string'&&focusId!=='added'){const f=document.getElementById(focusId);if(f){f.focus({preventScroll:true});if(f.type==='search')f.setSelectionRange(f.value.length,f.value.length);}}
  }
  function bindKanbanEvents() {
    const sInp = document.getElementById("ahKbSearch");
    if (sInp) sInp.oninput = () => { kanbanSearch = sInp.value; refreshKanbanOnly("ahKbSearch"); };
    const aSel = document.getElementById("ahKbAgentFilter");
    if (aSel) aSel.onchange = () => { kanbanAgentFilter = aSel.value; refreshKanbanOnly(); };
    const pSel = document.getElementById("ahKbPrioFilter");
    if (pSel) pSel.onchange = () => { kanbanPrioFilter = pSel.value; refreshKanbanOnly(); };

    const addForm = document.getElementById("ahKbAddForm");
    if (addForm) {
      addForm.onsubmit = e => {
        e.preventDefault();
        const items = getKanbanItems();
        const title = document.getElementById("ahKbNewName").value.trim();
        if (!title) return;
        items.unshift({
          id: ("KB-C" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)).toUpperCase(),
          name: title,
          category: (document.getElementById("ahKbNewCat").value.trim() || "CUSTOM").toUpperCase(),
          column: "queued",
          priority: document.getElementById("ahKbNewPrio").value,
          primaryAgent: document.getElementById("ahKbNewAgent").value,
          helperAgent: "freebuff",
          tools: ["Chrome CDP QA"],
          file: "",
          custom: true
        });
        saveKanbanItems(items);
        kanbanSearch = ""; kanbanAgentFilter = "ALL"; kanbanPrioFilter = "ALL";
        refreshKanbanOnly("added");
        announce("Added " + title + " to Queued.");
      };
    }

    const resetBtn = document.getElementById("ahKbResetBtn");
    if (resetBtn) {
      resetBtn.onclick = () => {
        if (!confirm("Restore the 33 starter cards? This replaces the cards in this edition.")) return;
        writeState(KANBAN_KEY, null);
        refreshKanbanOnly();
      };
    }

    document.querySelectorAll(".ah-kb-field").forEach(sel => {
      sel.onchange = () => {
        const items = getKanbanItems();
        const hit = items.find(x => x.id === sel.dataset.kbId);
        if (hit) {
          hit[sel.dataset.field] = sel.value;
          saveKanbanItems(items);
          refreshKanbanOnly();
        }
      };
    });

    document.querySelectorAll("[data-kb-tool]").forEach(btn => {
      btn.onclick = () => {
        const items = getKanbanItems();
        const hit = items.find(x => x.id === btn.dataset.kbId);
        const tl = btn.dataset.kbTool;
        if (hit) {
          hit.tools = hit.tools || [];
          const i = hit.tools.indexOf(tl);
          if (i >= 0) hit.tools.splice(i, 1);
          else hit.tools.push(tl);
          saveKanbanItems(items);
          btn.classList.toggle("active", i < 0);
          btn.setAttribute("aria-pressed", String(i < 0));
        }
      };
    });

    document.querySelectorAll(".ah-kb-step").forEach(btn => {
      btn.onclick = () => {
        const cols = (cfg().afterhours && cfg().afterhours.kanbanColumns) || [];
        const items = getKanbanItems();
        const hit = items.find(x => x.id === btn.dataset.kbId);
        if (!hit) return;
        const ci = cols.findIndex(c => c.id === hit.column);
        const ni = ci + Number(btn.dataset.dir);
        if (ni >= 0 && ni < cols.length) {
          hit.column = cols[ni].id;
          saveKanbanItems(items);
          refreshKanbanOnly(true);
        }
      };
    });

    document.querySelectorAll(".ah-kanban-card").forEach(card => {
      card.ondragstart = () => { draggedId = card.dataset.kbId; };
      card.ondragend = () => { draggedId = null; };
    });
    document.querySelectorAll(".ah-kanban-col").forEach(col => {
      col.ondragover = e => e.preventDefault();
      col.ondrop = e => {
        e.preventDefault();
        if (!draggedId) return;
        const items = getKanbanItems();
        const hit = items.find(x => x.id === draggedId);
        if (hit) {
          hit.column = col.dataset.kbCol;
          saveKanbanItems(items);
          refreshKanbanOnly(true);
        }
      };
    });
  }

  function directory(){
    return `<section class="page">${pageHead('PERSONNEL / NIGHT SHIFT','The hands.','Choose a character or an app desk to see its role and tools.')}<div class="directory-tools"><div class="segments"><button data-list="crew">Night staff · 12</button><button data-list="apps">App desks · 33</button></div><label>Find a hand<input id="handsSearch" type="search" placeholder="Name or role" value="${esc(handSearch)}"></label></div><div id="handsGrid" class="hands-grid"></div></section>`;
  }
  function showHands(){
    const query=handSearch.toLowerCase().trim();
    const chosen=getHands().filter(h=>Boolean(h.app)===(handFilter==='apps')&&(!query||(h.name+' '+h.role).toLowerCase().includes(query)));
    document.querySelectorAll('[data-list]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.list===handFilter)));
    document.querySelector('#handsGrid').innerHTML=chosen.map(h=>`<a class="hand-card" href="#/hands/${esc(h.slug)}"><div class="hand-image"><img loading="lazy" src="${esc(h.art)}" alt=""><span>${h.app?'APP DESK':'NIGHT HAND'}</span></div><h2>${esc(h.name)}</h2><p>${esc(h.role)}</p></a>`).join('')||'<p>No matching hands.</p>';
  }
  function profile(slug){
    const h=getHands().find(x=>x.slug===slug);
    if(!h)return '<section class="page"><h1>Hand not found</h1><a href="#/hands">Back to directory</a></section>';
    const assigned=h.app?getKanbanItems().find(c=>c.file==='#/hands/'+slug):null;
    return `<section class="page hand-detail"><a class="sub-link" href="#/hands">‹ All hands</a><div class="dossier"><div class="detail-picture"><img src="${esc(h.art)}" alt="${esc(h.name)}"><span>AFTERHOURS / PERSONNEL FILE</span></div>
    <div><span class="kicker">${h.app?'APP DESK':'NIGHT STAFF'} / ${esc(slug.toUpperCase())}</span><h1>${esc(h.name)}</h1><p>${esc(h.role)}</p>
    <dl>${h.clock?`<div><dt>Roster time</dt><dd>${esc(h.clock)}</dd></div>`:''}${h.move?`<div><dt>Signature move</dt><dd>${esc(h.move)}</dd></div>`:''}
    <div><dt>Tools</dt><dd>${h.tools.map(esc).join(' · ')}</dd></div>${assigned?`<div><dt>Board stage</dt><dd>${esc(columns.find(c=>c.id===assigned.column).label)}</dd></div>`:''}</dl>
    <a class="action" ${assigned?'data-find="'+esc(assigned.name)+'"':''} href="#/board">${assigned?'Find this card':'Open shift board'} ↗</a></div></div></section>`;
  }
  function bench(){
    const profiles=getCoreProviders();
    return `<section class="page">${pageHead('PERSONNEL / ASSIGNMENT','Agent bench.','Edit local assignment profiles. These names appear in the shift board’s lead and helper menus.')}
    <div class="bench-toolbar"><span>${profiles.length} profiles</span><button class="action" id="addAgent">+ Add agent</button></div><div class="agents-grid">
    ${profiles.map(p=>`<form class="agent" data-agent="${esc(p.id)}"><img src="${esc(p.portrait)}" alt=""><div><label>Name<input name="agentName" maxlength="90" required value="${esc(p.name)}"></label><label>Role<input name="role" maxlength="180" value="${esc(p.role)}"></label><button>Save profile</button></div></form>`).join('')}</div>
    <details class="board-settings"><summary>Bench settings</summary><button type="button" id="resetAgents">Restore the starter bench</button></details></section>`;
  }
  function bindBench(){
    document.querySelector('#addAgent').onclick=()=>{
      const list=getCoreProviders().slice(),id='custom-'+Date.now().toString(36);
      list.push({id,name:'Custom Penguin '+(list.length+1),role:'Night shift operator',portrait:'../../art/subzero.webp',tools:[]});
      saveCoreProviders(list);route(false);
      document.querySelector('[data-agent="'+id+'"] input')?.focus();announce('Profile added.');
    };
    document.querySelector('#resetAgents').onclick=()=>{
      if(confirm('Restore the starter profiles? Existing cards keep their saved assignments.')){
        writeState(PROVIDERS_KEY,null);route(false);announce('Starter bench restored.');
      }
    };
    document.querySelectorAll('[data-agent]').forEach(form=>{
      form.onsubmit=e=>{
        e.preventDefault();const list=getCoreProviders().slice(),i=list.findIndex(p=>p.id===form.dataset.agent);
        const name=form.elements.agentName.value.trim();
        if(i<0||!name)return;
        list[i]={...list[i],name,role:form.elements.role.value.trim()};saveCoreProviders(list);announce('Saved '+name+'.');
      };
    });
  }
  function scrubHero(){
    frame=0;const section=document.querySelector('.suit-scroll');
    if (!section) return;
    const stage=section.firstElementChild,travel=section.offsetHeight-stage.offsetHeight;
    const fraction=Math.max(0,Math.min(1,-section.getBoundingClientRect().top/Math.max(1,travel)));
    const p=Math.round(fraction*100),suit=p>=52;
    stage.style.setProperty('--mix',String(fraction));stage.classList.toggle('on',suit);
    document.querySelector('#identity').textContent=suit?'02 / SAIYAN OVERDRIVE':'01 / DEV PENGUIN';
    document.querySelector('#percent').textContent=String(p).padStart(3,'0')+'%';
    document.querySelector('#suitStatus').textContent=p===0?'ON STANDBY':p===100?'OVERDRIVE':'SUITING UP';
    document.querySelector('#suitToggle').textContent=suit?'Reset suit ↑':'Suit up ↓';
  }
  function requestScrub(){if(!frame&&document.querySelector('.suit-scroll'))frame=requestAnimationFrame(scrubHero);}
  function route(reset=true){
    let hash=location.hash.slice(1)||'/';
    const aliases={'kanban':'/board','floor':'/hands','/floor':'/hands','/core':'/bench'};
    hash=aliases[hash]||hash;
    const isBoard=hash==='/board',isHands=hash==='/hands',isProfile=hash.startsWith('/hands/'),isBench=hash==='/bench';
    let view;
    if(isBoard)view=`<section class="page board-page">${pageHead('OPERATIONS / KANBAN','Shift board.','Assign a lead, move a card through the five stages, and keep the handoff in its notes.')}<div id="ahExactKanbanHost"></div></section>`;
    else if(isHands)view=directory();else if(isProfile)view=profile(hash.slice(7));else if(isBench)view=bench();else if(hash==='/')view=home();else view='<section class="page"><h1>Page unavailable</h1><a href="#/board">Open shift board</a></section>';
    root.innerHTML=view;
    document.querySelectorAll('.top nav a').forEach(a=>a.getAttribute('href')==='#'+(isProfile?'/hands':hash)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    if(reset){window.scrollTo({top:0,behavior:'instant'});root.focus({preventScroll:true});}
    if(isBoard)refreshKanbanOnly();
    else if(isHands){
      showHands();document.querySelectorAll('[data-list]').forEach(b=>b.onclick=()=>{handFilter=b.dataset.list;showHands();});
      document.querySelector('#handsSearch').oninput=e=>{handSearch=e.target.value;showHands();};
    }else if(isProfile){
      const find=document.querySelector('[data-find]');
      if(find)find.onclick=()=>{kanbanSearch=find.dataset.find;kanbanAgentFilter='ALL';kanbanPrioFilter='ALL';};
    }else if(isBench)bindBench();
    else if(hash==='/'){
      const section=document.querySelector('.suit-scroll'),stage=section.firstElementChild;
      document.querySelector('#suitToggle').onclick=()=>{
        const top=section.getBoundingClientRect().top+scrollY;
        window.scrollTo({top:stage.classList.contains('on')?top:top+section.offsetHeight-stage.offsetHeight,behavior:'instant'});scrubHero();
      };scrubHero();
    }
  }
  window.addEventListener('hashchange',()=>route());
  window.addEventListener('scroll',requestScrub,{passive:true});window.addEventListener('resize',requestScrub);
  window.addEventListener('storage',e=>{
    if(e.key===location.pathname + ':' + KANBAN_KEY && document.querySelector('#ahExactKanbanHost'))refreshKanbanOnly();
  });
  route(false);
})();
