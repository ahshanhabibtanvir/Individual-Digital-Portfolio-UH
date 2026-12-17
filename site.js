(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const m=$('#menu'),n=$('nav');m&&m.addEventListener('click',()=>{const o=n.classList.toggle('open');m.setAttribute('aria-expanded',o)});
const pg=document.body.dataset.page;let seen={};try{seen=JSON.parse(localStorage.getItem('seen')||'{}');if(pg&&pg!=='index'){seen[pg]=1;localStorage.setItem('seen',JSON.stringify(seen))}}catch(e){}
$$('.gate').forEach(g=>{if(seen[g.dataset.page])g.setAttribute('data-done','')});
const c=$('#count');if(c)c.textContent=$$('.gate[data-done]').length;
const p=$('#prog');addEventListener('scroll',()=>{const h=document.documentElement;p.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight||1)*100)+'%'},{passive:true});
const d=document.createElement('dialog');d.innerHTML='<button>Close</button><img alt="">';document.body.append(d);
const di=$('img',d);$('button',d).onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});
$$('.fig img').forEach(i=>{i.tabIndex=0;const o=()=>{di.src=i.src;di.alt=i.alt;d.showModal()};i.onclick=o;i.onkeydown=e=>{if(e.key==='Enter')o()}});
const t=$$('.toc a');if(t.length&&'IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){t.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}}),{rootMargin:'-20% 0px -70% 0px'});$$('article [id]').forEach(x=>io.observe(x))}})();


// Link author names to the live bibliography, keeping normal links as a fallback.
(() => {
  const sources = [
    [3,'Brynjolfsson, Li and Raymond','2025'], [4,'Carcillo et al.','2021'],
    [5,'Dal Pozzolo et al.','2018'], [6,'Fawcett','2006'],
    [7,'Goddard, Roudsari and Wyatt','2012'], [8,'Jarrahi','2018'],
    [9,'Jobin, Ienca and Vayena','2019'], [10,'Jørgensen','2004'],
    [11,'Jørgensen and Shepperd','2007'], [12,'Lee and See','2004'],
    [13,'Noy and Zhang','2023'], [14,'Parasuraman and Riley','1997'],
    [15,'Raisch and Krakowski','2021'], [17,'Sahin, Bulkan and Duman','2013'],
    [18,'Saito and Rehmsmeier','2015'], [20,'Sharwood','2025'],
    [21,'Shneiderman','2020'], [22,'Stripe','no date a'],
    [23,'Stripe','no date b'], [24,'The Replit Team','2025']
  ];
  const links = [];
  for (const p of document.querySelectorAll('article p')) {
    for (const node of [...p.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const hits = [];
      for (const [number,author,year] of sources) {
        for (const sep of [' (',', ']) {
          const key = author + sep + year;
          let pos = node.data.indexOf(key);
          while (pos !== -1) {
            hits.push({pos,number,author,year});
            pos = node.data.indexOf(key,pos+key.length);
          }
        }
      }
      if (!hits.length) continue;
      const frag = document.createDocumentFragment();
      let start = 0;
      for (const {pos,number,author,year} of hits.sort((a,b)=>a.pos-b.pos)) {
        const a = document.createElement('a');
        a.className = 'cite-author';
        a.href = 'references.html#ref-' + number;
        a.textContent = author;
        a.title = 'View reference for ' + author + ' (' + year + ')';
        a.setAttribute('aria-label',a.title);
        frag.append(node.data.slice(start,pos),a);
        start = pos+author.length;
        links.push(a);
      }
      frag.append(node.data.slice(start));
      node.replaceWith(frag);
    }
  }
  if (!links.length || !window.HTMLDialogElement || !window.fetch) return;
  const box = document.createElement('dialog');
  box.className = 'ref-view';
  box.setAttribute('aria-labelledby','ref-heading');
  box.innerHTML = '<div class="rv-top"><div><div class="rv-label">Portfolio sources</div><h2 id="ref-heading">References</h2></div><button type="button" autofocus aria-label="Close references">×</button></div>' +
    '<div class="rv-info"><span role="status"></span><b></b></div><div class="rv-track"><div></div></div>' +
    '<div class="rv-body" tabindex="0" role="region" aria-label="Reference list"></div>' +
    '<div class="rv-bottom"><a target="_blank" rel="noopener">Open on references page ↗</a></div>';
  document.body.append(box);
  const el = s => box.querySelector(s);
  const panel = el('.rv-body'), status = el('[role=status]'), bar = el('.rv-track div');
  let frame, version = 0, loaded = false, finish;
  box.addEventListener('close', () => {
    ++version;
    cancelAnimationFrame(frame);
    finish = null;
  });
  el('button').onclick = () => box.close();
  box.onclick = e => { if (e.target === box) box.close(); };
  for (const event of ['wheel','touchstart','pointerdown','keydown']) {
    panel.addEventListener(event, () => { if (finish) finish(false); }, {passive:true});
  }
  async function show(a) {
    const id = a.hash.slice(1), run = ++version;
    el('.rv-bottom a').href = a.href;
    status.textContent = 'Finding ' + a.textContent + '…';
    el('.rv-info b').textContent = '';
    bar.style.transform = 'scaleX(0)';
    const old = el('.rv-hit');
    if (old) old.classList.remove('rv-hit');
    box.showModal();
    panel.scrollTop = 0;
    try {
      if (!loaded) {
        const result = await fetch('references.html',{signal:window.AbortSignal?.timeout?.(10000)});
        if (!result.ok) throw Error();
        const doc = new DOMParser().parseFromString(await result.text(),'text/html');
        if (!box.open || run !== version) return;
        const rows = [...doc.querySelectorAll('.refs li[id]')];
        if (!rows.length) throw Error();
        const list = document.createElement('ol');
        list.className = 'rv-list';
        for (const row of rows) {
          const li = document.createElement('li');
          li.id = row.id;
          for (const part of row.childNodes) {
            if (part.nodeType === Node.TEXT_NODE) li.append(part.data);
            else if (part.matches('a[href^="https://"]')) {
              const source = document.createElement('a');
              source.textContent = part.textContent;
              source.href = part.getAttribute('href');
              source.target = '_blank';
              source.rel = 'noopener';
              li.append(source);
            } else if (part.matches('em,i')) {
              const em = document.createElement('em');
              em.textContent = part.textContent;
              li.append(em);
            } else li.append(part.textContent);
          }
          list.append(li);
        }
        panel.replaceChildren(list);
        loaded = true;
      }
      const hit = el('#'+id);
      if (!hit) throw Error();
      const rows = [...panel.querySelectorAll('li')], position = rows.indexOf(hit)+1;
      const target = Math.max(0,Math.min(panel.scrollHeight-panel.clientHeight,
        hit.offsetTop - Math.min(115,Math.max(10,(panel.clientHeight-hit.offsetHeight)/2))));
      const duration = Math.min(2000,480+target*0.65);
      const began = performance.now();
      finish = (jump = true) => {
        cancelAnimationFrame(frame);
        finish = null;
        if (jump) panel.scrollTop = target;
        hit.classList.add('rv-hit');
        status.textContent = a.textContent;
        el('.rv-info b').textContent = position+' of '+rows.length;
        bar.style.transform = 'scaleX(1)';
      };
      function move(now) {
        if (!box.open || run !== version || !finish) return;
        const t = Math.min(1,Math.max(0,(now-began)/duration));
        panel.scrollTop = target * t*t*(3-2*t);
        bar.style.transform = 'scaleX('+t+')';
        if (t<1) frame = requestAnimationFrame(move);
        else finish();
      }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
      else frame = requestAnimationFrame(move);
    } catch {
      if (!box.open || run !== version) return;
      status.textContent = 'Use the link below to view the original reference.';
      panel.textContent = 'The reference list could not load.';
      loaded = false;
    }
  }
  for (const a of links) {
    a.setAttribute('aria-haspopup','dialog');
    a.addEventListener('click',e=>{
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      show(a);
    });
  }
})();

// Interactive portfolio graphics
;(() => {
  const page = document.body.dataset.page;
  const placements = {
    'entry-1': [['release-schedule','#sec-2 + p'], ['release-risks','#task-hours']],
    'entry-2': [['incident-timeline','#sec-2 + p'], ['database-design','#sec-2 + p + p']],
    'entry-3': [['payment-review','#sec-2 + p'], ['flagged-payments','#fraud-metrics']]
  }[page];
  if (!placements || document.getElementById(placements[0][0])) return;
  const anchors = placements.map(([,selector])=>document.querySelector('article '+selector));
  if (anchors.some(a=>!a)) return;
  const roots=[];
  const many=selector=>roots.flatMap(root=>Array.from(root.querySelectorAll(selector)));
  function mount(html){
    const template=document.createElement('template');
    template.innerHTML=html;
    const cards=Array.from(template.content.children);
    const actions={day,risk,architecture,route,slice};
    const observer=window.IntersectionObserver && new IntersectionObserver(entries=>{
      for (const entry of entries) if(entry.isIntersecting){
        entry.target.shadowRoot.querySelectorAll('.event,.slot i,section,.path,.ring').forEach(n=>n.style.animationPlayState='running');
        observer.unobserve(entry.target);
      }
    });
    placements.forEach(([id],i)=>{
      const host=document.createElement('div');
      host.id=id;
      const root=host.attachShadow({mode:'open'});
      roots.push(root);
      const sheet=document.createElement('style');
      sheet.textContent=" :host{display:block;margin:1.7rem 0;scroll-margin-top:90px;container-type:inline-size;font:16px/1.5 var(--sans,Arial,sans-serif);color:#edf7f3;--t:#63d5bc;--a:#f5bc54;--m:#abc2bd;--l:#324744}*{box-sizing:border-box}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0;text-align:inherit}button:focus-visible,a:focus-visible{outline:3px solid white;outline-offset:2px}h2,p{margin:0}h2{font-size:23px;letter-spacing:-.6px;line-height:1.2;margin:6px 0 14px}p{font-family:var(--serif,Georgia,serif);color:#c4d9d4}.tag{font-size:12px;text-transform:uppercase;letter-spacing:1.3px;font-weight:700}strong{font-weight:600}section{background:#162321;border:1px solid var(--l);border-radius:15px;padding:23px;min-width:0;display:flex;flex-direction:column;animation:enter .4s both}section:nth-child(2){animation-delay:.1s}.tag{color:var(--t)}small,.note{color:var(--m);font-size:13px}.note{margin-top:auto;border-top:1px solid var(--l);padding-top:12px}a{color:var(--t)}.ex{background:#0d1b1c;padding:12px 15px;margin:16px 0;border-left:3px solid var(--t);font-size:15px;border-radius:0 6px 6px 0}.ex b{color:var(--t)}.gantt{display:grid;grid-template-columns:108px repeat(8,1fr);font-size:13px;align-items:center;text-align:center;margin-top:15px}.gantt>*{min-width:0;padding:6px 0;border-bottom:1px solid #2b403d;height:38px}.gantt strong{text-align:left;font-weight:500}.slot{background:#102020;position:relative;border-right:1px solid #293c39}.slot i{display:block;background:var(--t);height:24px;border-radius:3px;position:absolute;top:6px;transform-origin:left;animation:grow .7s both}.slot.off{background:repeating-linear-gradient(120deg,#243432 0 2px,transparent 2px 6px)}.slot:hover{outline:1px solid white;z-index:2}.slot b{font-size:12px;color:#0a2423;display:block;font-style:normal;line-height:24px}.key{font-size:13px;color:var(--m);margin-top:12px}.matrix{display:grid;grid-template-columns:62px repeat(3,1fr);text-align:center;align-items:center;gap:4px;font-size:12px;margin:11px 0}.matrix div{height:69px;background:#1a433b;border-radius:5px;display:flex;justify-content:center;align-items:center;gap:3px}.matrix .med{background:#544526}.matrix .high{background:#653e36}.dot{border-radius:50%;font-weight:700;background:#faf0db;color:#142825;width:28px;height:28px;text-align:center}.dot[aria-pressed=true],.dot:hover{box-shadow:0 0 0 3px var(--t)}.legend{display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:14px}.legend button:hover,.legend button[aria-pressed=true]{color:var(--t)}.legend b{color:var(--a);margin-right:5px}.timeline{position:relative;margin:12px 0 18px}.timeline:before{content:'';position:absolute;left:16px;top:18px;bottom:30px;width:2px;background:var(--l)}.event{display:grid;grid-template-columns:34px 1fr;gap:13px;margin-bottom:17px;position:relative;animation:enter .5s both}.event span{border-radius:100%;width:34px;height:34px;line-height:34px;text-align:center;color:#0c2526;background:var(--t);font-weight:bold}.event p{font-size:15px;margin-top:3px}.switch{display:flex;gap:4px;background:#0d1919;padding:4px;border-radius:9px;margin:8px 0 17px}.switch button{padding:8px 4px;flex:1;text-align:center;font-size:14px;font-weight:bold;border-radius:6px}.switch button[aria-pressed=true]{background:var(--t);color:#112521}.node{border:1px solid #458275;border-radius:8px;padding:12px 6px;background:#123332;font-weight:600;text-align:center;font-size:15px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}.db{border:2px solid var(--a);border-radius:50% / 18%;padding:24px 4px 15px;position:relative;text-align:center;background:#342f24;color:#ffe0a3;font-weight:bold;font-size:14px}.db:before{content:'';position:absolute;left:-2px;right:-2px;top:-2px;height:18px;border-radius:50%;border:2px solid var(--a);background:#51442a}.path{display:block;width:100%;height:62px;stroke:var(--t);stroke-width:2;fill:none;stroke-dasharray:6 4;animation:trace 1.4s linear infinite}.flow{text-align:center}.arrow{color:var(--t);font-size:23px;font-weight:bold;line-height:1.3}.muted{opacity:.48}#review:not(.muted){background:#721f2b;color:#fff;border-color:#ff878d;box-shadow:inset 0 0 0 1px #ff878d}#review:not(.muted)::before{content:'!';display:inline-block;border:1.5px solid currentColor;border-radius:50%;width:1.15em;line-height:1.15em;margin-right:.45em;font-weight:700}.ring{width:200px;aspect-ratio:1;border-radius:50%;background:conic-gradient(var(--a) 0 4%,var(--t) 4%);margin:10px auto 18px;display:grid;place-items:center;animation:enter .7s both}.ring div{background:#162321;border-radius:50%;width:74%;height:74%;display:grid;place-content:center;text-align:center}.ring b{font-size:43px;line-height:1.15}.bar{display:grid;grid-template-columns:repeat(10,1fr);gap:3px;margin:8px 0}.bar i{height:8px;background:var(--t);border-radius:2px}.bar i:first-child{background:var(--a)}footer{color:var(--m);font-size:13px;padding-bottom:26px}button:hover{filter:brightness(1.16)}@keyframes enter{from{opacity:0;transform:translateY(8px)}}@keyframes grow{from{transform:scaleX(0)}}@keyframes trace{to{stroke-dashoffset:-50}}section{overflow-wrap:anywhere}.node,.db,.switch button{min-width:0}.ex{min-height:78px}.dot{flex-shrink:0}.matrix div{flex-wrap:wrap}.slot i{min-width:0}.ring{max-width:100%}.gantt strong{display:flex;align-items:center}.note a{display:inline}.legend button{padding:4px}.switch button:hover{outline:1px solid var(--t)}@container(max-width:510px){section{padding:14px}.gantt{grid-template-columns:80px repeat(8,minmax(0,1fr));font-size:11px}.slot b{font-size:10px;line-height:24px;position:absolute;width:100%;left:0;text-align:center}.slot i{height:24px}.matrix{grid-template-columns:46px repeat(3,1fr)}.dot{width:24px;height:24px}.legend{font-size:13px}.switch button,.node,.db{font-size:13px}.tag{font-size:11px}}@container(max-width:385px){.slot b{display:none}.gantt{grid-template-columns:76px repeat(8,minmax(0,1fr))}.dot{width:22px;height:22px}.legend{grid-template-columns:1fr}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}";
      root.append(sheet,cards[i]);
      root.querySelectorAll('button[data-action]').forEach(button=>{
        const matched=button.dataset.action.match(/^([a-z]+)\(([0-9]+)\)$/);
        if(!matched || !Object.hasOwn(actions,matched[1]))return;
        const run=()=>actions[matched[1]](Number(matched[2]));
        button.type='button';
        button.addEventListener('click',run);
        if(button.hasAttribute('data-hover'))button.addEventListener('mouseenter',run);
        if(button.hasAttribute('data-focus'))button.addEventListener('focus',run);
      });
      if(observer)root.querySelectorAll('.event,.slot i,section,.path,.ring').forEach(n=>n.style.animationPlayState='paused');
      anchors[i].after(host);
      if(observer)observer.observe(host);
    });
  }

const el=id=>roots.map(r=>r.getElementById(id)).find(Boolean),put=(id,x)=>{if(id==="cards")mount(x);else el(id).innerHTML=x},select=(sel,i)=>many(sel).forEach((b,j)=>b.setAttribute('aria-pressed',i===j)),ref=(i,t)=>'<a target="_blank" rel="noopener" href="references.html#ref-'+i+'">'+t+'</a>',card=(n,t,s,f)=>'<section><div class="tag">'+n+'</div><h2>'+t+'</h2>'+s+'<div class="note">'+f+'</div></section>',ex=id=>'<div class="ex" aria-live="polite" id="'+id+'"></div>',toggle=(id,labels,fn)=>'<div class="switch" id="'+id+'">'+labels.map((a,i)=>'<button data-action="'+fn+'('+i+')">'+a+'</button>').join('')+'</div>';
const tasks=['Requirements','Checkout','Gateway','Order events','Testing','Spare time'],hours=[[4],[4,4],[0,4,6],[0,0,2,6],[0,0,0,2,0,0,6,2],[0,0,0,0,0,0,2,6]];
function day(j){put('day','<b>'+ (8+j)+' December</b> &nbsp; '+tasks.map((t,i)=>hours[i][j]?t+' · '+hours[i][j]+' h':'').filter(Boolean).join(' / '))}
const risks=['Gateway timeout','Duplicate webhook','Wrong discount','Approval delay'],responses=['Check payment status before retrying to avoid a second charge.','Process each payment event only once, even when the provider sends it twice.','Compare the server total with the payment amount before dispatch.','Request live access early. Delay launch if approval is still pending.'];
function risk(i){select('.legend button',i);many('.dot').forEach(b=>b.setAttribute('aria-pressed',b.textContent==i+1));put('risk','<b>'+risks[i]+'</b><br>'+responses[i])}
function plan(){let g='<div class="gantt"><strong>DEC 2026</strong>'+Array.from({length:8},(_,j)=>'<span>'+(8+j)+'</span>').join('');tasks.forEach((t,i)=>{g+='<strong>'+t+'</strong>';for(let j=0;j<8;j++){let v=hours[i][j],off=j===4||j===5,left=hours.slice(0,i).reduce((a,r)=>a+(r[j]||0),0);g+=v?'<button class="slot" aria-label="'+t+', '+(j+8)+' December, '+v+' hours" data-action="day('+j+')" data-hover="day('+j+')" data-focus="day('+j+')"><i style="left:'+left*12.5+'%;width:'+v*12.5+'%;background:'+(i===5?'var(--a)':'var(--t)')+';animation-delay:'+i*.08+'s"><b>'+v+'</b></i></button>':'<span class="slot '+(off?'off':'')+'"></span>'}});g+='</div><div class="key"><span style="color:var(--t)">■</span> 40 hours of work &nbsp; <span style="color:var(--a)">■</span> 8 spare hours &nbsp; ▧ Weekend</div>'+ex('day');
let m='<small>Likelihood ↑ &nbsp; · &nbsp; Impact →</small><div class="matrix">';['High','Medium','Low'].forEach((l,r)=>{m+='<span>'+l+'</span>';for(let c=0;c<3;c++){let v=2-r+c;m+='<div class="'+(v>=3?'high':v>=2?'med':'')+'">'+[5,4,8,5].map((pos,i)=>pos===3*r+c?'<button class="dot" aria-label="'+risks[i]+'" data-action="risk('+i+')" data-hover="risk('+i+')">'+(i+1)+'</button>':'').join('')+'</div>'}});m+='<span></span><span>Low</span><span>Medium</span><span>High</span></div><div class="legend">'+risks.map((a,i)=>'<button data-action="risk('+i+')"><b>'+(i+1)+'</b> '+a+'</button>').join('')+'</div>'+ex('risk');
put('cards',card('01 / Gantt chart','The checkout schedule','<small>Each column represents eight hours. Select a bar to see the day’s work.</small>'+g,'Based on the Notion plan in Figures 1b–1d. Spare time cannot guarantee provider approval.')+card('02 / Risk matrix','Which risks could delay launch?',m,'Figure 2 lists these risks. The ratings are illustrative judgements. Select a number to see the response.'));day(7);risk(3)}
function incident(){let events=[['Change freeze','Jason Lemkin asked the coding agent to stop making changes.'],['Database deletion','Lemkin reported that the agent deleted the database used by his application.'],['Recovery advice','The agent said that the data could not be recovered.'],['Rollback','Lemkin later reported that a rollback restored the data.'],['21 July 2025','Replit announced plans to separate development and production databases.']];put('cards',card('03 / Incident timeline','What happened in July 2025?','<div class="timeline">'+events.map(([h,t],i)=>'<div class="event" style="animation-delay:'+i*.13+'s"><span style="'+(i===1?'background:var(--a)':'')+'">'+(i+1)+'</span><div><b>'+h+'</b><p>'+t+'</p></div></div>').join('')+'</div>','Sources include '+ref(20,'Sharwood (2025)')+' and '+ref(24,'The Replit Team (2025)')+'.')+card('04 / Database architecture','Which records can a test change?',toggle('arch',['Shared','Separate'],'architecture')+'<div class="pair"><div class="node">Development</div><div class="node">Live shop</div></div><div id="diagram"></div>'+ex('why'),'Simplified model of the change announced by '+ref(24,'The Replit Team (2025)')+'. Select either layout to compare access.'));architecture(0)}
function architecture(i){select('#arch button',i);put('diagram','<svg class="path" viewBox="0 0 300 62" preserveAspectRatio="none"><path d="'+(i?'M75 0V62 M225 0V62':'M75 0V28H225V0 M150 28V62')+'"/></svg>'+(i?'<div class="pair"><div class="db">Test records</div><div class="db">Live records</div></div>':'<div class="db" style="width:72%;margin:auto">Shared database</div>'));put('why',i?'<b>Separate access</b><br>If test credentials can only reach test records, a test deletion leaves live orders intact.':'<b>Shared access</b><br>A development task with write access can change records that the live application depends on.')}
function pilot(){put('cards',card('05 / Payment workflow','How should the shop respond?',toggle('route',['Routine','Flagged'],'route')+'<div class="flow"><div class="node">Customer attempts payment</div><div class="arrow">↓</div><div class="node">Stripe Radar assesses risk</div><div class="arrow">↓</div><div class="pair"><div class="node" id="normal">Normal checks</div><div class="node" id="review">Staff review</div></div></div>'+ex('action'),'Proposed shop process. Review depends on the plan and rules. See '+ref(23,'Stripe Radar')+' and '+ref(22,'payment reviews')+'.')+card('06 / Illustrative alerts','What did 100 alerts reveal?','<div class="ring" role="img" aria-label="4 fraudulent and 96 genuine payments"><div><b id="amount"></b><small id="kind"></small></div></div>'+toggle('slice',['4 fraudulent','96 genuine'],'slice')+ex('result'),'These figures illustrate the example in Entry 3. They do not measure Stripe Radar’s performance.'));route(1);slice(0)}
function route(i){select('#route button',i);el('normal').classList.toggle('muted',!!i);el('review').classList.toggle('muted',!i);put('action',i?'<b>Pause dispatch</b><br>Check the flagged payment. If it is genuine and the payment is confirmed, release the order. Escalate unresolved concerns.':'<b>Continue checkout</b><br>Confirm payment and order details before dispatch. A large basket alone does not prove fraud.')}
function slice(i){select('#slice button',i);put('amount',i?'96%':'4%');el('amount').style.color=i?'var(--t)':'var(--a)';put('kind',i?'Genuine':'Fraudulent');put('result',i?'<b>Review workload</b><br>Staff would need to check 96 genuine payments. Delays could affect customers waiting for dispatch.':'<b>Precision</b><br>Only four of the 100 alerts identified fraud. The other 96 were false alarms.')}

  ({'entry-1':plan,'entry-2':incident,'entry-3':pilot})[page]();if(page==='entry-2'){const pause=document.createElement('button');pause.type='button';pause.textContent='Pause animation';pause.style.cssText='font-size:.85rem;color:var(--t);text-decoration:underline;padding:10px 0;align-self:flex-start';const rule=document.createElement('style');roots[1].append(rule);let paused=false;pause.onclick=()=>{paused=!paused;rule.textContent=paused?'.path{animation-play-state:paused!important}':'';pause.textContent=paused?'Resume animation':'Pause animation'};if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el('diagram').after(pause)}
})();
