/* Aaliya Ahamed — shared behaviour for every page: colour themes, top menu, cursor, local time. */
(()=>{
const root=document.documentElement,$=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* colour themes, each named after a lab stain; the name is for screen readers only */
const pals=['auto','he','methylene','sybr','dapi'],names={auto:'automatic',he:'H&E',methylene:'methylene blue',sybr:'SYBR green',dapi:'DAPI'};
const btn=$('pal'),lbl=$('palName');
let pal=root.dataset.pal||'auto';
const setPal=v=>{pal=pals.includes(v)?v:'auto';if(pal==='auto')delete root.dataset.pal;else root.dataset.pal=pal;
  if(lbl)lbl.textContent='Colour theme: '+names[pal];if(btn)btn.title='Colour theme: '+names[pal]+' (click to change)';
  try{localStorage.setItem('pal',pal)}catch(e){}};
setPal(pal);
if(btn)btn.addEventListener('click',()=>setPal(pals[(pals.indexOf(pal)+1)%pals.length]));

/* reading notes: entries live in reading-notes.txt (key: value lines, entries separated by ---).
   The menu link appears once there is at least one entry. */
const KEYS=['date','title','link','source','note','curious','tags'];
const parseNotes=t=>t.split(/^\s*-{3,}\s*$/m).map(b=>{const o={};let last=null;
  b.split(/\r?\n/).forEach(l=>{if(/^\s*#/.test(l)||!l.trim())return;
    const m=/^\s*([a-z]+)\s*:\s*(.*)$/i.exec(l),k=m&&m[1].toLowerCase();
    if(k&&KEYS.includes(k)){o[k]=m[2].trim();last=k}else if(last){o[last]+=' '+l.trim()}});
  if(o.curious&&!o.note)o.note=o.curious;return o}).filter(o=>o.title);
window.loadNotes=()=>fetch('reading-notes.txt',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(parseNotes).catch(()=>[]);
const navNotes=$('navNotes');
if(navNotes&&navNotes.hidden)window.loadNotes().then(n=>{if(n.length)navNotes.hidden=false});

/* top menu: border once you scroll, a menu button on phones, and the current section marked */
const bar=$('topbar'),nav=$('nav'),tog=$('navt');
if(bar){const onScroll=()=>bar.classList.toggle('scrolled',scrollY>8);onScroll();addEventListener('scroll',onScroll,{passive:true})}
if(nav&&tog){
  const close=()=>{nav.classList.remove('open');tog.setAttribute('aria-expanded','false')};
  tog.addEventListener('click',()=>{const o=nav.classList.toggle('open');tog.setAttribute('aria-expanded',String(o))});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  document.addEventListener('click',e=>{if(!nav.contains(e.target))close()});
  const links=[...nav.querySelectorAll('a[href^="#"]')],secs=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const home=$('home');if(home)secs.unshift(home);
  if(secs.length&&'IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;
      links.forEach(a=>{if(a.getAttribute('href')==='#'+e.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})})},
      {rootMargin:'-45% 0px -54% 0px'});
    secs.forEach(s=>io.observe(s))}
}

/* cursor: a ring that follows the pointer and fills on anything clickable */
const cur=$('cursor');
if(cur&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  let mx=-100,my=-100,x=-100,y=-100,run=false;
  const step=calm?1:.25;
  const loop=()=>{x+=(mx-x)*step;y+=(my-y)*step;cur.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    if(Math.abs(mx-x)+Math.abs(my-y)>.3)requestAnimationFrame(loop);else run=false};
  addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;cur.classList.remove('out');if(!run){run=true;requestAnimationFrame(loop)}},{passive:true});
  document.addEventListener('mouseleave',()=>cur.classList.add('out'));
  document.addEventListener('mouseover',e=>{const t=e.target;
    cur.classList.toggle('hov',!!t.closest('a,button,input,select,label,summary,[role=button],.gene-node'));
    cur.classList.toggle('dark',!!t.closest('.lab'))});
}

/* live local time in State College, and how far ahead or behind the visitor it is */
const lt=$('ltT');
if(lt){const tz='America/New_York';
  const part=(d,o,k)=>{try{return new Intl.DateTimeFormat('en-US',Object.assign({timeZone:tz},o)).formatToParts(d).find(p=>p.type===k)?.value||''}catch(e){return ''}};
  const offMin=d=>{const g=part(d,{timeZoneName:'shortOffset'},'timeZoneName');if(g==='GMT')return 0;const m=/GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(g);return m?(m[1]==='-'?-1:1)*(+m[2]*60+(+(m[3]||0))):null};
  const tick=()=>{const now=new Date();let t;try{t=new Intl.DateTimeFormat('en-US',{timeZone:tz,hour:'numeric',minute:'2-digit'}).format(now)}catch(e){return}
    const there=offMin(now),here=-now.getTimezoneOffset();let rel='';
    if(there!==null){const d=here-there;if(d===0)rel='same time zone as you';else{const a=Math.abs(d),h=Math.floor(a/60),m=a%60;rel=(h?h+' h ':'')+(m?m+' min ':'')+(d>0?'behind you':'ahead of you')}}
    lt.textContent=`${t} in State College, PA`+(rel?` · ${rel}`:'')};
  tick();setInterval(tick,30000)}
})();
