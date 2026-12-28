(() => {
  'use strict';
  const section=document.querySelector('#roots');
  if(!section)return;
  const canvas=section.querySelector('.gene-canvas');
  const svg=section.querySelector('.gene-links');
  const nodes=[...section.querySelectorAll('.gene-node')];
  const byId=Object.fromEntries(nodes.map(n=>[n.dataset.person,n]));
  const detail=section.querySelector('.gene-detail');
  const toggle=section.querySelector('#geneProvisional');
  const edges=[
    ['smith','wyatt','doctoral',true],
    ['wyatt','ebstein','possible',true],
    ['elder','caspi','doctoral'],
    ['underwood','mednick','doctoral'],
    ['mednick','moffitt','doctoral'],
    ['ebstein','shalev','doctoral'],
    ['caspi','shalev','post'],
    ['moffitt','shalev','post'],
    ['shalev','aaliya','doctoral']
  ];
  const pathFor=edges.map(([from,to,type,provisional])=>{
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.classList.add(type);
    if(provisional)path.classList.add('provisional');
    svg.appendChild(path);
    return {from,to,type,provisional,path};
  });
  let selected='aaliya', frame=0;
  function draw(){
    frame=0;
    const box=canvas.getBoundingClientRect();
    if(!box.width||!box.height)return;
    svg.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
    for(const {from,to,path,provisional} of pathFor){
      if(!byId[from]||!byId[to]||(provisional&&!toggle.checked)){path.setAttribute('d','');continue;}
      const a=byId[from].getBoundingClientRect(), b=byId[to].getBoundingClientRect();
      const portrait=byId[to].querySelector('.gene-portrait').getBoundingClientRect();
      const x=a.left+a.width/2-box.left,y=a.bottom-box.top+2;
      let x2=b.left+b.width/2-box.left;
      if(to==='shalev')x2+=(from==='ebstein'?-1:from==='moffitt'?1:0)*portrait.width*.29;
      const y2=b.top-box.top-5;
      const mid=(y+y2)/2;
      path.setAttribute('d',`M ${x} ${y} C ${x} ${mid}, ${x2} ${mid}, ${x2} ${y2}`);
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
  function pick(id,highlight=true){
    const node=byId[id], template=section.querySelector(`template[data-detail="${id}"]`);
    if(!node||!template)return;
    selected=id;
    for(const n of nodes){const is=n===node;n.setAttribute('aria-pressed',String(is));n.classList.toggle('selected',is);}
    detail.replaceChildren(template.content.cloneNode(true));
    // Highlight only the direct connections without hiding the rest of the tree.
    for(const {from,to,path} of pathFor){
      const related=from===id||to===id;
      path.classList.toggle('active',highlight&&related);
      path.classList.toggle('dim',highlight&&!related&&id!=='aaliya');
    }
    schedule();
  }
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  nodes.forEach(node=>node.addEventListener('click',()=>{
    pick(node.dataset.person);
    if(window.matchMedia('(max-width:860px)').matches){
      const side=section.querySelector('.gene-side');
      const bounds=side.getBoundingClientRect();
      if(bounds.top<0 || bounds.top>window.innerHeight-250)
        side.scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});
    }
  }));
  section.querySelector('.gene-return').addEventListener('click',()=>{
    const node=byId[selected];
    node.focus({preventScroll:true});
    node.scrollIntoView({block:'center',behavior:reduced.matches?'auto':'smooth'});
  });
  toggle.addEventListener('change',()=>{
    canvas.classList.toggle('hide-provisional',!toggle.checked);
    if(!toggle.checked&&(selected==='smith'||selected==='wyatt'))pick('aaliya',false);
    schedule();
  });
  section.querySelectorAll('.gene-node img').forEach(img=>img.addEventListener('error',()=>{
    const fallback=document.createElement('span');fallback.textContent=img.closest('button').dataset.initials;img.replaceWith(fallback);
  },{once:true}));
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(schedule);observer.observe(canvas);nodes.forEach(n=>observer.observe(n));
  }
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('load',schedule,{once:true});
  if(document.fonts)document.fonts.ready.then(schedule);
  pick('aaliya',false);
})();
