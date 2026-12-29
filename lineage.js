(() => {
  'use strict';
  /* Academic roots: names and portraits only, joined by plain lines. Hover or focus a portrait to light up its links. */
  const section=document.querySelector('#roots');
  if(!section)return;
  const canvas=section.querySelector('.gene-canvas'),svg=section.querySelector('.gene-links');
  const nodes=[...section.querySelectorAll('.gene-node')],byId=Object.fromEntries(nodes.map(n=>[n.dataset.person,n]));
  const edges=[['elder','caspi'],['underwood','mednick'],['mednick','moffitt'],['ebstein','shalev'],['caspi','shalev'],['moffitt','shalev'],['shalev','aaliya']];
  const paths=edges.map(([from,to])=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');svg.appendChild(p);return {from,to,p}});
  let frame=0;
  const draw=()=>{frame=0;const box=canvas.getBoundingClientRect();if(!box.width)return;
    svg.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
    for(const {from,to,p} of paths){
      const a=byId[from].querySelector('.gene-portrait').getBoundingClientRect(),na=byId[from].getBoundingClientRect(),b=byId[to].querySelector('.gene-portrait').getBoundingClientRect();
      const x=a.left+a.width/2-box.left,y=na.bottom-box.top+4;
      let x2=b.left+b.width/2-box.left;if(to==='shalev')x2+=(from==='ebstein'?-1:from==='moffitt'?1:0)*b.width*.3;
      const y2=b.top-box.top-6,mid=(y+y2)/2;
      p.setAttribute('d',`M ${x} ${y} C ${x} ${mid}, ${x2} ${mid}, ${x2} ${y2}`)}};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw)};
  const light=id=>paths.forEach(({from,to,p})=>{const on=id&&(from===id||to===id);p.classList.toggle('active',!!on);p.classList.toggle('dim',!!id&&!on)});
  nodes.forEach(n=>{n.addEventListener('pointerenter',()=>light(n.dataset.person));n.addEventListener('pointerleave',()=>light(null));
    n.addEventListener('focus',()=>light(n.dataset.person));n.addEventListener('blur',()=>light(null))});
  section.querySelectorAll('.gene-node img').forEach(img=>img.addEventListener('error',()=>{const f=document.createElement('span');f.textContent=img.closest('.gene-node').querySelector('.gene-name').textContent.split(' ').map(w=>w[0]).join('').slice(0,2);img.replaceWith(f)},{once:true}));
  if('ResizeObserver' in window){const ro=new ResizeObserver(schedule);ro.observe(canvas)}
  addEventListener('resize',schedule,{passive:true});addEventListener('load',schedule,{once:true});if(document.fonts)document.fonts.ready.then(schedule);
  schedule();
})();
