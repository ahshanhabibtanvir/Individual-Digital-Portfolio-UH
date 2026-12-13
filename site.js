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
