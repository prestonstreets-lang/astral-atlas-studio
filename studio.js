(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const atlas = window.ATLAS;
  const store = window.AtlasStore;
  const homeTitle = document.title;
  const collectionName = document.querySelector('meta[name="application-name"]')?.content || "Astral Atlas";
  if (!atlas || !store) {
    const warning = $("#storage-feedback");
    warning.hidden = false;
    warning.textContent = "The project catalog could not open. Keep the atlas data and shared folders beside this edition, then reload.";
    return;
  }
  const root = new URL("./", location.href);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const labels = {"all": "All", "ready": "Apps", "in-progress": "Studio tools", "site": "Studio", "private": "Private projects", "brief": "Awaiting details"};
  const art = atlas.art || {};
  const cast = art.characters || [];
  const cards = art.cards || cast.map(c => c.image);
  const model = { filter:"all", query:"", featured:[], mission:-1, dial:0, hero:0, route:null, busy:false, frame:0 };
  function node(tag, cls = "", text = "") {
    const item = document.createElement(tag);
    if (cls) item.className = cls;
    if (text) item.textContent = text;
    return item;
  }
  function url(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const candidate = new URL(value, root);
      return ["file:", "http:", "https:"].includes(candidate.protocol) ? candidate.href : "";
    } catch { return ""; }
  }
  function projectRoute(p, view = "", path = "") {
    const query = new URLSearchParams();
    if (view) query.set("view",view);
    if (path) query.set("path",path);
    return "#/work/" + encodeURIComponent(p.id) + (query.size?"?"+query:"");
  }
  const projectLink = p => projectRoute(p);
  const get = id => store.all().find(p => p.id === id);
  const clamp = (x, lo=0, hi=1) => Math.max(lo, Math.min(hi, x));
  const pad = n => String(n).padStart(2,"0");
  function link(label, target, cls) {
    const a = node("a", cls, label);
    a.href = target;
    return a;
  }
  function picture(p, index) {
    return url(p.cover ? "art/"+p.cover+".webp" : cards[index % cards.length]);
  }
  function alertStorage(message) {
    const box = $("#storage-feedback");
    box.textContent = message;
    box.hidden = !message;
  }
  function statusNotice() {
    if (!store.available) alertStorage("This browser can keep changes for this visit only.");
  }

  // Static topographic contours, drawn in CSS pixels once per viewport size.
  function contours() {
    const canvas = $(".contours");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = Math.round(canvas.clientWidth), h = Math.round(canvas.clientHeight);
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.scale(scale, scale);
    const cell = 12, nx = Math.ceil(w / cell) + 1, ny = Math.ceil(h / cell) + 1;
    const values = new Float32Array(nx * ny);
    const length = Math.max(420, Math.min(w, 1000));
    for (let y=0; y<ny; y++) for (let x=0; x<nx; x++) {
      const a=x*cell/length*6.0, b=y*cell/length*6.0;
      const wx=a+.43*Math.sin(b*1.52)+.19*Math.cos(a*1.7+b);
      const wy=b+.56*Math.sin(a*1.42-.55*b);
      values[y*nx+x]=Math.sin(wx*1.25+wy*.4)+.75*Math.cos(wy*1.46-wx*.72)+.31*Math.sin(wx*2.04+wy*1.17);
    }
    ctx.lineWidth=.72;
    for (let level=-2; level<=2.1; level+=.15) {
      ctx.strokeStyle = "rgba(159,162,141,.35)";
      ctx.beginPath();
      for(let y=0;y<ny-1;y++) for(let x=0;x<nx-1;x++) {
        const k=y*nx+x, v=[values[k],values[k+1],values[k+nx+1],values[k+nx]];
        const px=[x,x+1,x+1,x], py=[y,y,y+1,y+1], hits=[];
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          if((v[i]<level)===(v[j]<level)) continue;
          const f=(level-v[i])/(v[j]-v[i]);
          hits.push([(px[i]+(px[j]-px[i])*f)*cell,(py[i]+(py[j]-py[i])*f)*cell]);
        }
        for(let i=1;i<hits.length;i+=2){ctx.moveTo(...hits[i-1]);ctx.lineTo(...hits[i]);}
      }
      ctx.stroke();
    }
  }
  const portrait = $(".hero-portrait");
  const pairs = {
    overdrive:{base:"art/coder-portrait.webp",suit:"art/goku-portrait.webp",from:"Dev penguin",to:"Saiyan overdrive"},
    armor:{base:"art/ironman-portrait.webp",suit:"art/thor-portrait.webp",from:"Iron Man",to:"Thor"}
  };
  let pairKey="overdrive";
  try { if((localStorage.getItem(("public-suit:" + root.pathname)) || sessionStorage.getItem(("public-suit:" + root.pathname)))==="armor")pairKey="armor"; } catch {}
  function selectPair(key){
    pairKey=pairs[key]?key:"overdrive";
    portrait.classList.add("cutout");
    $("#origin-base").src=url(pairs[pairKey].base);
    $("#origin-shift").src=url(pairs[pairKey].suit);
    $("#suit-pair").value=pairKey;
    hero(model.hero);
  }
  $("#suit-pair").addEventListener("change",e=>{
    selectPair(e.target.value);
    try {localStorage.setItem(("public-suit:" + root.pathname),pairKey);} catch {}
  });
  function trackProgress(track,stage) {
    const room = track.offsetHeight-stage.offsetHeight;
    return room > 1 ? clamp(-track.getBoundingClientRect().top/room) : 0;
  }
  function seekTrack(track,stage,ratio) {
    const top = scrollY + track.getBoundingClientRect().top;
    scrollTo({top:Math.max(0,top+ratio*(track.offsetHeight-stage.offsetHeight)),behavior:"instant"});
  }
  function hero(value) {
    model.hero=value;
    const stage=$(".origin-stage"), shift=clamp((value-.28)/.46), state=value<.025?"Origin":value>.975?"Suited":"Transforming";
    stage.style.setProperty("--p",value);
    stage.style.setProperty("--shift",(1-value)*100+"%");
    stage.style.setProperty("--base-fade", (1 - value));
    stage.style.setProperty("--scan-opacity", String(value>0&&value<1?1:0));
    stage.style.setProperty("--base-type",String(1-shift));
    stage.style.setProperty("--shift-type",String(shift));
    stage.dataset.state=state.toLowerCase();
    $("#suit-percent").textContent=String(Math.round(value*100)).padStart(3,"0")+"%";
    $("#suit-state").textContent=state;
    $("#frame-name").textContent="Identity / "+(value>.52?pairs[pairKey].to:pairs[pairKey].from);
    const button=$("#suit-button"), label=value>.52?"Restore origin":reduce.matches?"Transform identity":"Scroll to transform";
    if(button.firstChild.textContent!==label+" ") button.firstChild.textContent=label+" ";
    button.lastElementChild.textContent=value>.52?"↑":"↓";
  }
  $("#suit-button").addEventListener("click",()=>{
    const value=model.hero>.52?0:1;
    if(!reduce.matches) seekTrack($("#origin"),$(".origin-stage"),value);
    hero(value);
  });
  function buildMission() {
    const all=store.all();
    model.featured=all.slice(0,7);
    const pictures=$("#mission-pictures");
    pictures.replaceChildren();
    model.featured.forEach((p,index)=>{
      const fig=node("figure","mission-picture"), src=picture(p,index);
      const cover=routeLink("",projectLink(p),"mission-cover-link",p.title);
      cover.setAttribute("aria-label","Open "+p.title);
      if(src){const img=node("img");img.alt="";img.src=src;img.decoding="async";cover.append(img);}
      fig.append(cover);
      pictures.append(fig);
    });
    $("#missions").hidden=!model.featured.length;
    $("#missions").style.setProperty("--tunnel-length",(100 + Math.max(0,model.featured.length-1)*70)+"svh");
    $("#tunnel-range").max=Math.max(0,model.featured.length-1);
    model.mission=-1;
    mission(clamp(model.dial,0,Math.max(0,model.featured.length-1)));
  }
  // Distances are in the native Mission Tunnel's camera units. Only the
  // projection is rendered here, so the local copy also runs without WebGL.
  const cameraDistance=4.4, missionSpacing=7;
  function drawCorridor(value,width,height,focal,centerX) {
    const canvas=$(".tunnel-horizon"), ctx=canvas.getContext("2d");
    if(!ctx)return;
    const resolution=Math.min(devicePixelRatio||1,2);
    const w=Math.round(width*resolution), h=Math.round(height*resolution);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    ctx.setTransform(resolution,0,0,resolution,0,0);
    ctx.clearRect(0,0,width,height);
    const centerY=height*.5, cameraZ=cameraDistance-value*missionSpacing;
    // Each fourth frame is orange. Move the frames along the same axis as the cards.
    for(let i=0;i<Math.ceil((model.featured.length*missionSpacing+32)/1.75);i++){
      const distance=cameraZ-8+i*1.75;
      if(distance<1||distance>46)continue;
      const scale=focal/distance, halfW=5.2*scale, halfH=3.1*scale;
      const intensity=clamp(1-distance/48);
      ctx.strokeStyle=i%4===0?"rgba(242,104,52,"+(.55*intensity)+")":"rgba(201,202,189,"+(.20*intensity)+")";
      ctx.strokeRect(centerX-halfW,centerY-halfH,2*halfW,2*halfH);
    }
    ctx.strokeStyle="rgba(190,188,167,.12)";
    ctx.beginPath();
    for(const [x,y] of [[-5.2,-3.1],[5.2,-3.1],[-5.2,3.1],[5.2,3.1],[-2.6,3.1],[0,3.1],[2.6,3.1]]){
      ctx.moveTo(centerX+x*focal/43,centerY+y*focal/43);
      ctx.lineTo(centerX+x*focal,centerY+y*focal);
    }
    ctx.stroke();
  }
  function mission(value) {
    const index=Math.round(value), p=model.featured[index];
    if(!p)return;
    model.dial=value;
    const stage=$("#mission-pictures"), w=stage.clientWidth, h=stage.clientHeight;
    if(!w||!h)return;
    const narrow=w<h, still=reduce.matches;
    const focal=h/(2*Math.tan(25*Math.PI/180));
    const cardWidth=narrow?w*.88:Math.min(w*.5,3.8*focal/cameraDistance);
    const side=narrow?0:w*.44-cardWidth/2;
    const sway=still?0:Math.cos(value*Math.PI)*side*.12;
    const centerX=w*.5-sway;
    if(!still)drawCorridor(value,w,h,focal,centerX);
    [...stage.children].forEach((fig,i)=>{
      const cover=fig.firstElementChild;
      const delta=i-value, distance=cameraDistance+delta*missionSpacing;
      const visible=still?i===index:distance>.45 && delta<3.2;
      fig.hidden=!visible;
      cover.tabIndex=i===index?0:-1;
      if(i===index)cover.id="mission-art-open";else cover.removeAttribute("id");
      if(!visible)return;
      const direction=i%2===0?1:-1, scale=still?1:cameraDistance/distance;
      const x=centerX+direction*side*scale;
      const y=h*.5-(narrow?h*.12:.1*focal/cameraDistance)*scale;
      const tilt=still||narrow?0:-direction*10*clamp(Math.abs(delta)/.6);
      fig.style.width=cardWidth+"px";
      fig.style.transform="translate3d("+x+"px,"+y+"px,0) translate(-50%,-50%) scale("+scale+") perspective(850px) rotateY("+tilt+"deg)";
      fig.style.opacity=still?"1":String(clamp(1-delta/3.2)*clamp(distance/1.2));
      fig.style.zIndex=String(model.featured.length-i);
    });
    if(index===model.mission)return;
    model.mission=index;
    $("#mission-counter").textContent="File "+pad(index+1)+" / "+pad(model.featured.length);
    $("#mission-name").textContent=p.title;
    $("#mission-summary").textContent=p.summary||p.next||"";
    $("#mission-open").href=projectLink(p);
    $("#mission-open").dataset.alterKind="case";
    $("#mission-open").dataset.alterLabel=p.title;
    $("#mission-new").href=projectRoute(p);
    $("#mission-new").setAttribute("aria-label","Open "+p.title+" case file in a new tab");
    $("#mission-open").textContent="Open project ↗";
    $("#previous-mission").disabled=index===0;
    $("#next-mission").disabled=index===model.featured.length-1;
    $("#tunnel-range").value=index;
  }
  function seekMission(i){
    const max=model.featured.length-1;
    const pos=clamp(i,0,max);
    if(!reduce.matches && max>0) seekTrack($("#missions"),$(".mission-frame"),pos/max);
    mission(pos);
  }
  $("#previous-mission").addEventListener("click",()=>seekMission(model.mission-1));
  $("#next-mission").addEventListener("click",()=>seekMission(model.mission+1));
  $("#tunnel-range").addEventListener("input",e=>seekMission(Number(e.target.value)));
  let lastDraw=0;
  function draw(now) {
    model.frame=0;
    if($("#home").hidden)return;
    if(reduce.matches){mission(model.dial);return;}
    hero(trackProgress($("#origin"),$(".origin-stage")));
    const track=$("#missions"), stage=$(".mission-frame"), rect=track.getBoundingClientRect();
    if(rect.bottom<0||rect.top>innerHeight){lastDraw=0;return;}
    const destination=trackProgress(track,stage)*Math.max(0,model.featured.length-1);
    const elapsed=lastDraw?Math.min(50,now-lastDraw):16;
    const gap=destination-model.dial;
    if(Math.abs(gap)<.001){mission(destination);lastDraw=0;return;}
    mission(model.dial+gap*(1-Math.exp(-4.5*elapsed/1000)));
    lastDraw=now;schedule();
  }
  function schedule(){if(!model.frame)model.frame=requestAnimationFrame(draw);}
  addEventListener("scroll",schedule,{passive:true});
  let resizeTimer;
  addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{contours();schedule();},100);});
  reduce.addEventListener("change",()=>{hero(0);mission(0);schedule();});
  function directory(){
    const all=store.all();
    const q=model.query.trim().toLowerCase();
    const projects=all.filter(p=>(model.filter==="all"||model.filter===p.status)&&(!q||[p.title,p.summary,p.kind,labels[p.status]].filter(Boolean).join(" ").toLowerCase().includes(q)));
    const rows=$("#file-rows");
    rows.replaceChildren();
    projects.forEach((p,i)=>{
      const row=link("",projectLink(p),"file-row");
      const info=node("div");
      info.append(node("h3","",p.title),node("small","",p.kind||"Project"));
      row.append(node("span","file-index",pad(i+1)),info,node("span","file-status",p.status==="idea"?"Idea":labels[p.status]),node("span","file-arrow","↗"));
      row.dataset.alterKind="case";row.dataset.alterLabel=p.title;
      const entry=node("div","file-entry"), other=newTab("New tab ↗",projectRoute(p),"row-new");
      other.setAttribute("aria-label","Open "+p.title+" case file in a new tab");
      entry.append(row,other);rows.append(entry);
    });
    if(!projects.length)rows.append(node("p","help","No projects match these filters."));
    $("#project-count").textContent=projects.length+" of "+all.length+" projects";
    for(const b of $("#status-filters").children)b.setAttribute("aria-pressed",b.dataset.filter===model.filter);
  }
  for(const [value,label] of Object.entries(labels)){
    const button=node("button","",label);button.type="button";button.dataset.filter=value;
    button.addEventListener("click",()=>{model.filter=value;directory();});
    $("#status-filters").append(button);
  }
  $("#find-project").addEventListener("input",e=>{model.query=e.target.value;directory();});

  const modes = {
    finance:{title:"Actuals ledger",help:"Log signed amounts in one currency. Use a positive amount for income or a negative amount for spending.",fields:["Transaction","Signed amount","Category"],action:"Record transaction"},
    career:{title:"Opportunity tracker",help:"Collect roles and their next step. Advance each opportunity as you apply, interview and follow up.",fields:["Role or opportunity","Organization","Next follow-up"],action:"Add opportunity"},
    map:{title:"Knowledge map",help:"Connect two ideas and give the connection a reason. Follow a concept below to see its neighbors.",fields:["First concept","Connected concept","How are they related?"],action:"Connect concepts"},
    recall:{title:"Recall deck",help:"Write a question you want to remember. Answer from memory before revealing the explanation.",fields:["Recall question","Answer or teach-back","A source or example (optional)"],action:"Add recall card"},
    shot:{title:"Storyboard",help:"Build the sequence one shot at a time. Play the board to check its timing and order.",fields:["Shot name","What happens on screen?","Duration in seconds"],action:"Add shot"},
    game:{title:"Scene playtest",help:"Build a choice and its consequence. Play the choice to preview what your player experiences.",fields:["Opening scene","Player choice","Outcome"],action:"Add playable scene"},
    research:{title:"Source notebook",help:"Save a source with the finding it supports. Filter the notebook by the topic or citation.",fields:["Finding","Source or citation","Evidence or open question"],action:"Save finding"},
    flow:{title:"Workflow rehearsal",help:"Define an input and its expected result. Use the run sheet to test the step in your own workflow.",fields:["Step or command","Test input","Expected result"],action:"Add test case"},
    fitness:{title:"Training log",help:"Record a movement, the number of repetitions, and how the session felt. Compare repeat sessions by movement.",fields:["Movement","Repetitions","Session note (optional)"],action:"Log set"},
    queue:{title:"Action board",help:"Capture a concrete action and its finish line. Move work from queued through active to complete.",fields:["Action","What will count as done?","Context (optional)"],action:"Queue action"},
    site:{title:"Page composer",help:"Draft real page sections. The prototype below renders your headline, copy and action in reading order.",fields:["Section headline","Body copy","Button label (optional)"],action:"Add page section"},
    brief:{title:"Concept test",help:"Give the idea someone to serve, one thing to try, and a way to recognize a good result.",fields:["Who is this for?","What will you try?","What would success look like?"],action:"Save experiment"}
  };
  function pickMode(p){return p.mode;}
  const projectWork = p => p?.work?.alter && typeof p.work.alter==="object" ? p.work.alter : {};
  function writeWork(id,patch,message,notice) {
    let success=false;
    model.busy=true;
    try{
      const p=get(id);
      if(!p)throw new Error("The project could not be found.");
      store.update(id,{work:{...(p.work||{}),alter:{...projectWork(p),...patch}}});
      success=true;
      if(notice)notice.textContent=store.available?message:"Kept for this visit.";
      statusNotice();
    }catch(error){alertStorage(error.message||"The update could not be saved.");}
    finally{model.busy=false;}
    return success;
  }
  const rowsFor=(id,key)=>{const list=projectWork(get(id)).entries; return Array.isArray(list)?list.filter(r=>r&&r.mode===key&&Array.isArray(r.values)):[];};
  function editEntries(id,recipe,notice,message) {
    const work=projectWork(get(id));
    const prior=Array.isArray(work.entries)?work.entries:[];
    return writeWork(id,{entries:recipe(prior)},message,notice);
  }
  function smallButton(label,action,cls="item-action") {
    const b=node("button",cls,label);b.type="button";b.addEventListener("click",action);return b;
  }
  function disclosure(label,text){
    const d=node("details","record-detail");
    d.append(node("summary","",label),node("p","",text));
    return d;
  }
  function explainValue(label,value) {
    const para=node("p","preview-line");
    para.append(node("b","",label+" "),document.createTextNode(value));
    return para;
  }
  let cancelSequence=()=>{};
  function editor(p,section,notice){
    const key=pickMode(p), mode=modes[key], title=node("div","workspace-head");
    title.append(node("h2","",mode.title));
    section.append(title,node("p","help",mode.help));
    const form=node("form","studio-form"), fields=[];
    mode.fields.forEach((field,i)=>{
      const label=node("label","",field);
      const multiline=i===1 && !["map","fitness","finance"].includes(key) || i===2 && !["site","shot"].includes(key);
      const input=node(multiline?"textarea":"input");
      if(multiline)input.rows=2;
      else input.type="text";
      if((key==="shot"&&i===2)||(key==="fitness"&&i===1)){
        input.type="number";input.min="1";input.max=key==="shot"?"600":"999";input.step="1";
        if(key==="shot")input.value="3";
      }
      if(key==="finance"&&i===1){
        input.type="number";input.step="0.01";input.min="-999999999";input.max="999999999";
      }
      input.maxLength= i===0?180:2000;
      input.required=!field.includes("(optional)");
      input.name=["first","second","third"][i];label.append(input);form.append(label);fields.push(input);
    });
    const actions=node("div","editor-actions"), submit=node("button","primary-action",mode.action);
    submit.type="submit";actions.append(submit);form.append(actions);section.append(form);
    const status=node("p","save-message");status.setAttribute("role","status");section.append(status);
    const output=node("div","studio-output");section.append(output);
    let query="", selected="", playing=false, activeShot=-1, timer=0;
    function stopPlayback(){clearTimeout(timer);timer=0;playing=false;activeShot=-1;}
    cancelSequence=stopPlayback;
    function startPlayback(list){
      stopPlayback();playing=true;
      function tick(index){
        if(!playing||index>=list.length){stopPlayback();paint();return;}
        activeShot=index;paint();
        timer=setTimeout(()=>tick(index+1),(Number(list[index].values[2])||3)*1000);
      }
      tick(0);
    }
    function paint(){
      let list=rowsFor(p.id,key); output.replaceChildren();
      if(!list.length){output.append(node("p","technical empty-work","Your first "+({finance:"transaction",career:"opportunity",recall:"card",map:"connection",shot:"shot",game:"scene",research:"finding",flow:"test case",fitness:"set",queue:"action",site:"section",brief:"experiment"}[key])+" will appear here."));return;}
      const head=node("div","output-head");
      head.append(node("p","technical eyebrow",({finance:"Transactions",career:"Opportunity pipeline",map:"Connections",recall:"Practice deck",shot:"Shot sequence",game:"Playable scenes",research:"Source entries",flow:"Test run sheet",fitness:"Session history",queue:"Board",site:"Page preview",brief:"Experiments"}[key])+" / "+pad(list.length)));
      output.append(head);
      if(key==="finance"){
        const cents=list.reduce((sum,r)=>sum+Math.round(Number(r.values[1])*100),0);
        head.append(node("span","technical ledger-balance","Net total / "+(cents/100).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})));
      }
      if(key==="map"){
        const names=[...new Set(list.flatMap(row=>row.values.slice(0,2)))].sort((a,b)=>a.localeCompare(b));
        const tags=node("div","node-picker");tags.setAttribute("aria-label","Filter by concept");
        for(const name of ["",...names]){
          const chip=smallButton(name||"All concepts",()=>{selected=name;paint();},"node-chip");
          chip.setAttribute("aria-pressed",String(selected===name));tags.append(chip);
        }
        output.append(tags);
        if(selected)list=list.filter(row=>row.values.slice(0,2).includes(selected));
      }
      if(key==="research"||key==="fitness"){
        const label=node("label","note-label compact-search",key==="research"?"Filter findings":"Find movement");
        const input=node("input");input.type="search";input.value=query;
        const textFilter=()=>{for(const item of output.querySelectorAll(".record-card"))item.hidden=!item.textContent.toLowerCase().includes(query.toLowerCase());};
        input.addEventListener("input",()=>{query=input.value;textFilter();});label.append(input);head.append(label);
      }
      if(key==="shot"){
        const duration=list.reduce((n,row)=>n+(Number(row.values[2])||0),0);
        head.append(node("span","technical",duration+" seconds"),smallButton(playing?"Stop sequence":"Play sequence",()=>{if(playing){stopPlayback();paint();}else startPlayback(list);},"outline-action"));
        if(playing){
          const shot=list[activeShot];
          const display=node("div","shot-display");display.setAttribute("role","status");
          display.append(node("span","technical","Now playing / "+pad(activeShot+1)),node("h3","",shot.values[0]),node("p","",shot.values[1]));output.append(display);
        }
      }
      list.forEach((row,i)=>{
        const [a,b,c]=row.values, item=node("article","record-card");
        const heading=node("div","record-heading");
        heading.append(node("strong","",key==="site"?a:key==="shot"?pad(i+1)+" / "+a:a));
        const remove=()=>{
          if(!editEntries(p.id,prior=>prior.filter(v=>v.id!==row.id),status,"Entry removed."))return;
          stopPlayback();paint();
        };
        heading.append(smallButton("Remove",remove));item.append(heading);
        if(key==="map"){
          const rail=node("div","relation");
          rail.append(node("b","",a),node("span","","→"),node("b","",b));item.append(rail,node("p","",c));
        }else if(key==="recall"){
          const answer=disclosure("Reveal answer",b);if(c)answer.append(explainValue("Source /",c));item.append(answer);
        }else if(key==="game"){
          item.classList.add("game-scene");
          const result=node("p","scene-result",c);result.hidden=true;
          const choose=smallButton(b,()=>{result.hidden=!result.hidden;choose.setAttribute("aria-expanded",String(!result.hidden));},"choice-action");
          choose.setAttribute("aria-expanded","false");item.append(choose,result);
        }else if(key==="flow"){
          item.append(explainValue("Input /",b),disclosure("Inspect expected result",c));
          const result=node("div","outcome-buttons");
          result.append(node("span","technical",row.stage||"Untested"));
          for(const state of ["Passed","Failed","Untested"]){
            if(row.stage===state || !row.stage&&state==="Untested")continue;
            result.append(smallButton(state,()=>{if(editEntries(p.id,prior=>prior.map(v=>v.id===row.id?{...v,stage:state}:v),status,"Run result saved."))paint();}));
          }
          item.append(result);
        }else if(key==="finance"){
          item.append(explainValue("Amount /",Number(b).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})),explainValue("Category /",c));
        }else if(key==="career"||key==="queue"||key==="brief"){
          item.append(node("p","",b));if(c)item.append(explainValue(key==="brief"?"Success /":key==="career"?"Follow-up /":"Context /",c));
          const states=key==="queue"?["Queued","Active","Complete"]:key==="career"?["Saved","Applied","Interview","Closed"]:["Proposed","Testing","Reviewed"];
          const pos=Math.max(0,states.indexOf(row.stage));
          const footer=node("div","outcome-buttons");footer.append(node("span","technical",states[pos]));
          const change=step=>{if(editEntries(p.id,prior=>prior.map(v=>v.id===row.id?{...v,stage:states[pos+step]}:v),status,"Stage saved."))paint();};
          if(pos>0)footer.append(smallButton("← "+states[pos-1],()=>change(-1)));
          if(pos<states.length-1)footer.append(smallButton(states[pos+1]+" →",()=>change(1)));
          item.append(footer);
        }else if(key==="research"){
          item.append(node("p","",c));
          if(/^https?:\/\//i.test(b)&&url(b))item.append(link("Open cited source ↗",url(b),"text-link"));
          else item.append(explainValue("Source /",b));
        }else if(key==="fitness"){
          item.append(explainValue("Repetitions /",b));if(c)item.append(node("p","",c));
        }else if(key==="shot"){
          item.append(node("p","",b),explainValue("Duration /",c+" seconds"));
        }else if(key==="site"){
          item.classList.add("composed-section");
          item.append(node("p","",b));if(c){const tag=node("span","preview-cta",c);item.append(tag);}
        }
        if((key==="fitness"||key==="research")&&query)item.hidden=!item.textContent.toLowerCase().includes(query.toLowerCase());
        output.append(item);
      });
    }
    form.addEventListener("submit",event=>{
      event.preventDefault();
      const values=fields.map(f=>f.value.trim());
      const empty=fields.find((f,i)=>f.required&&!values[i]);
      if(empty){empty.value="";empty.reportValidity();return;}
      const row={id:crypto.randomUUID(),mode:key,values};
      if(editEntries(p.id,prior=>[...prior,row],status,({finance:"Transaction",career:"Opportunity",recall:"Recall card",map:"Connection",shot:"Shot",game:"Playable scene",research:"Finding",flow:"Test case",fitness:"Set",queue:"Action",site:"Section",brief:"Experiment"}[key])+" saved.")){
        stopPlayback();form.reset();if(key==="shot")fields[2].value="3";selected="";query="";paint();fields[0].focus();
      }
    });
    paint();
  }

  function newTab(label, href, cls = "case-new") {
    const a = link(label,href,cls);
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }

  function routeLink(label, href, cls, title, kind = "case") {
    const a = link(label,href,cls);
    a.dataset.alterKind = kind;
    a.dataset.alterLabel = title;
    return a;
  }

  function stage(p, src, path, expanded = false) {
    const section=node("section","live-stage"+(expanded?" is-expanded":""));
    const bar=node("div","stage-controls"), brand=node("div","stage-brand");
    brand.append(node("i","stage-dot"),node("span","technical",expanded?"Working app":"Working preview"));
    const tools=node("div","stage-actions");
    if(!expanded)tools.append(routeLink("Expand app",projectRoute(p,"app",path),"stage-button",p.title));
    tools.append(newTab("Open in new tab ↗",projectRoute(p,"app",path),"stage-button"));
    bar.append(brand,tools);
    const iframe=node("iframe","live-frame");
    iframe.dataset.atlasFrame="";
    iframe.dataset.project=p.id;
    iframe.name="atlas-work-"+p.id;
    iframe.title=p.title+" — working app";
    iframe.loading=expanded?"eager":"lazy";
    iframe.referrerPolicy="no-referrer";
    iframe.src=src;
    section.append(bar,iframe);
    return section;
  }

  function neighbors(p, all) {
    if(all.length<2) return null;
    const i=all.findIndex(x=>x.id===p.id), wrap=node("nav","case-neighbors");
    wrap.setAttribute("aria-label","Project files");
    for(const [label,offset] of [["Previous mission",-1],["Next mission",1]]){
      const candidate=all[(i+offset+all.length)%all.length];
      const a=routeLink("",projectRoute(candidate),"case-neighbor",candidate.title);
      a.append(node("small","technical",label+(offset===1?" →":"")),node("strong","",candidate.title));
      const img=node("img");img.alt="";img.loading="lazy";img.src=picture(candidate,(i+offset+all.length)%all.length);
      a.append(img);wrap.append(a);
    }
    return wrap;
  }

  function readCase(hash) {
    if(hash.startsWith("project=")){
      const query=new URLSearchParams(hash);
      return {id:query.get("project"),view:query.has("workspace")?"workspace":"",path:""};
    }
    if(!hash.startsWith("/work/"))return null;
    const pos=hash.indexOf("?"), fragment=pos<0?hash.slice(6):hash.slice(6,pos);
    const query=new URLSearchParams(pos<0?"":hash.slice(pos+1));
    let id;
    try{id=decodeURIComponent(fragment);}catch{id=fragment;}
    return {id,view:["workspace","app"].includes(query.get("view"))?query.get("view"):"",path:query.get("path")||""};
  }

  function showDetail(p, view = "") {
    cancelSequence();
    const page = $("#project-view");
    page.replaceChildren();
    if (!p) {
      const empty = node("div", "case-width missing");
      empty.append(node("h1","","Project unavailable"), link("Browse mission files", "#directory", "primary-action"));
      page.append(empty);
      return;
    }
    const all = store.all(), index = all.findIndex(item => item.id === p.id);
    const intro = node("header", "case-head"), wrap = node("div", "case-width");
    const top = node("div", "case-top"), crumbs = node("div","case-breadcrumb");
    crumbs.append(routeLink("← Mission files", "#directory","text-link","Mission files","page"), routeLink("Studio home", "#origin","text-link","Studio home","page"));
    top.append(crumbs, node("span","technical","Case file " + pad(index + 1)));
    const title = node("h1","case-title",p.title);
    title.tabIndex = -1;
    const actions = node("div","launch-links case-launch");
    wrap.append(top);
    if (p.app && view === "app") {
      wrap.append(title);
      actions.append(routeLink("← Case file",projectRoute(p),"outline-action",p.title), newTab("App in a separate tab ↗",p.app,"outline-action"));
      wrap.append(actions); intro.classList.add("app-head"); intro.append(wrap);
      page.append(intro,stage(p,p.app,"",true),neighbors(p,all));
      return;
    }
    const plate = node("div","case-coverplate"), heading = node("div","case-heading-group"), figure = node("figure","case-operative"), img = node("img");
    img.alt=""; img.src=picture(p,index); figure.append(img);
    heading.append(title,node("p","case-kind technical",p.kind));
    plate.append(heading,figure); wrap.append(plate,node("p","case-lede",p.summary || (p.status==="brief" ? "This project is awaiting further details." : "This project is listed in the collection. Its working edition is private.")));
    if (p.status==="site") actions.append(routeLink("Visit the studio","#origin","primary-action","Alter Ego Studio","page"));
    else if (p.app) actions.append(routeLink("Open app",projectRoute(p,"app"),"primary-action",p.title),newTab("Open in new tab ↗",projectRoute(p,"app")));
    else if (p.mode) actions.append(routeLink("Open workspace ↓",projectRoute(p,"workspace"),"primary-action",p.title),newTab("Open in new tab ↗",projectRoute(p,"workspace")));
    wrap.append(actions); intro.append(wrap); page.append(intro);
    const body = node("div","case-width case-main");
    if (p.app) body.append(stage(p,p.app,""));
    else if (p.mode) {
      body.id="project-workspace";
      const section=node("section"), notice=node("p","save-message");
      notice.setAttribute("role","status");
      editor(p,section,notice);
      body.append(section,notice);
    }
    page.append(body,neighbors(p,all));
  }
  const menuButton=$("#studio-menu");
  function closeMenu(){menuButton.setAttribute("aria-expanded","false");}
  menuButton.addEventListener("click",()=>menuButton.setAttribute("aria-expanded",String(menuButton.getAttribute("aria-expanded")!=="true")));
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && menuButton.getAttribute("aria-expanded")==="true"){
      closeMenu();menuButton.focus();
    }
  });
  function rememberPosition(){
    history.replaceState({...history.state,atlasScroll:scrollY,atlasQuery:model.query,atlasFilter:model.filter},"");
  }
  function route(){
    closeMenu();
    const hash=location.hash.slice(1), destination=readCase(hash);
    const saved=history.state||{};
    if(destination){
      const {id,view,path}=destination;
      const changed=model.route!==id || model.view!==view || model.path!==path;
      model.route=id;model.view=view;model.path=path;
      $("#home").hidden=true;$("#project-view").hidden=false;
      if(changed||!$("#project-view").children.length)showDetail(get(id),view,path);
      document.title=(get(id)?.title||"Project unavailable")+(view==="app"?" — Working app":"")+" — Alter Ego Studio";
      requestAnimationFrame(()=>{
        if(Number.isFinite(saved.atlasScroll))scrollTo({top:saved.atlasScroll,behavior:"instant"});
        else if(view==="workspace")$("#project-workspace")?.scrollIntoView({block:"start"});
        else scrollTo({top:0,behavior:"instant"});
        $("#project-view h1")?.focus({preventScroll:true});
      });
    }else{
      const wasDetail=model.route!==null;
      cancelSequence();model.route=null;model.view="";model.path="";
      $("#project-view").replaceChildren();$("#project-view").hidden=true;$("#home").hidden=false;
      document.title=homeTitle;
      if(typeof saved.atlasQuery==="string" && Object.hasOwn(labels,saved.atlasFilter)){
        model.query=saved.atlasQuery;model.filter=saved.atlasFilter;$("#find-project").value=model.query;
      }
      if(wasDetail){directory();buildMission();}
      requestAnimationFrame(()=>{
        if(Number.isFinite(saved.atlasScroll))scrollTo({top:saved.atlasScroll,behavior:"instant"});
        else if(["directory","missions","origin","/work"].includes(hash)){
          const section=document.getElementById(hash==="/work"?"directory":hash);
          section.scrollIntoView({block:"start"});if(section.id==="directory")section.focus({preventScroll:true});
        }else if(hash!=="studio-content")scrollTo({top:0,behavior:"instant"});
        if(wasDetail||!$(".contours").width)contours();
        schedule();
      });
    }
  }
  document.addEventListener("click",e=>{
    const a=e.target.closest?.("a[href]");
    if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==="_blank"||a.hasAttribute("download"))return;
    if(a.classList.contains("skip")){
      e.preventDefault();$("#studio-content").focus();return;
    }
    closeMenu();
    const target=new URL(a.href,location.href), same=target.origin===location.origin&&target.pathname===location.pathname&&target.search===location.search;
    if(same&&target.href===location.href)return;
    rememberPosition();
    if(!window.AlterTransition)return;
    const kind=a.dataset.alterKind || (same&&readCase(target.hash.slice(1))?"case":"page");
    if(!same&&!["file:","http:","https:"].includes(target.protocol))return;
    e.preventDefault();
    window.AlterTransition.go(target.href,{kind,label:a.dataset.alterLabel||a.textContent.trim()});
  });
  window.addEventListener("atlas:change",()=>{
    if(model.busy)return;
    if(model.route!==null){
      const focus=document.activeElement;
      if(focus?.matches("input,textarea,iframe")&&$("#project-view").contains(focus))return;
      if(model.view==="app"&&$("#project-view iframe"))return;
      showDetail(get(model.route),model.view,model.path);
    }else{directory();buildMission();schedule();}
    statusNotice();
  });
  if("scrollRestoration" in history)history.scrollRestoration="manual";
  window.addEventListener("hashchange",route);
  directory();buildMission();selectPair(pairKey);route();statusNotice();
  window.AlterTransition?.enter(model.route?{kind:"case",label:get(model.route)?.title||"Case file"}:{});
  requestAnimationFrame(contours);
})();
