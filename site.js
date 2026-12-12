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
