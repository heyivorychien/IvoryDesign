import {AnimatedBorder} from './src/components/ui/animated-border';
import React, {useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Icon} from 'ivory-portfolio-components';

const categories = [
 ['all', 'All', 'All five projects, from strategy to packaging.'],
 ['ai', 'Building with AI', 'AI as a tool in the process, not the product itself.'],
 ['strategy', 'Product Strategy', 'Deciding what to build, and why, before designing it.'],
 ['delivery', 'End-to-End Delivery', 'Taking an idea through launch, customer support, and business decisions.'],
 ['ui', 'UI Design', 'The interface itself: screens, hierarchy, and consistency across mobile and desktop.'],
 ['brand', 'Brand & Business', 'Design that has to sell: packaging, listings, pricing, and running the business.'],
];

const projects = [
 {
  id:'website', title:'Portfolio Redesign', detail:'1 month · Live site',
  outcome:'Built to pass three tests: 10 seconds, 60 seconds, 5 minutes.',
  role:'Designed in Figma', contribution:'Built with Codex and Muse',
  cover:'portfolio-redesign.png', ratio:'562 / 546', filters:['ai','delivery'],
 },
 {
  id:'mizu', title:'Mizu Financial', detail:'3 months · Concept',
  outcome:'An early fintech concept with no defined scope, turned into a product spec and design system a team could build from.',
  role:'Sole designer', contribution:'Defined scope, wrote the spec, built the design system',
  cover:'mizu.png', ratio:'562 / 400', filters:['ai','strategy','ui'],
  tags:['Building with AI','Product strategy','Design System'],
 },
 {
  id:'wewave', title:'WeWave App', detail:'Shipped · Mobile & Desktop',
  outcome:"Screenshots to one product: the first design system that unified WeWave's mobile and desktop interfaces.",
  role:'Built the first design system', contribution:'Unified mobile and desktop',
  cover:'wewave-figma.png', ratio:'562 / 412', filters:['delivery','ui'],
 },
 {
  id:'ivorycreations', title:'IvoryCreations', detail:'Shipped · Etsy and Shopify',
  outcome:'Solo founder, real demand: $175K+ in sales and over 22K orders.',
  role:'Solo founder', contribution:'Designed, launched, and ran the business',
  cover:'ivory-creations.png', ratio:'562 / 457', filters:['delivery','brand'],
 },
 {
  id:'ibenzer', title:'iBenzer', detail:'Shipped · Tech accessories',
  outcome:'Every box, manual, and listing image: the packaging and e-commerce design for tech accessories that earned CES Innovation Awards.',
  role:'Graphic designer', contribution:'Led the design team; all packaging, product listings, manuals.',
  cover:'ibenzer.jpg', ratio:'562 / 487', filters:['brand'],
 },
];

const toolbarAsset=name=>`url(${import.meta.env.BASE_URL}assets/toolbar/${name}.svg)`;

const matches = (project, category) => category==='all' || project.filters.includes(category);

const allowsWaterMotion=()=>matchMedia('(prefers-reduced-motion:no-preference)').matches;

function SelectionIndicator(){
 return <span className="work-selection-layer" aria-hidden="true">
  <svg className="work-selection-connector"><path/></svg>
  <span className="work-selection-liquid"/>
 </span>;
}

function connectSelection(pill,origin,button){
 const layer=pill.parentElement;
 const path=layer.querySelector('path');
 const target=button.getBoundingClientRect();
 const direction=Math.sign(target.left+target.width/2-origin.left-origin.width/2);
 if(!direction)return;
 const started=performance.now();
 let frame;
 const draw=now=>{
  const progress=Math.min((now-started)/470,1);
  const track=layer.getBoundingClientRect();
  const bounds=pill.getBoundingClientRect();
  const edge=(direction>0?bounds.left+6:bounds.right-6)-track.left;
  const y=bounds.top+bounds.height/2-track.top;
  const trail=Math.sin(Math.PI*progress)*Math.min(48,Math.abs(target.left-origin.left)+12);
  const tip=edge-direction*trail;
  const shoulder=edge-direction*trail*.38;
  const radius=bounds.height*.28;
  const tipRadius=Math.min(radius*.65,trail*.25);
  path.setAttribute('d',progress<1?`M ${edge} ${y-radius}
   C ${shoulder} ${y-radius} ${shoulder} ${y-tipRadius} ${tip} ${y-tipRadius}
   Q ${tip-direction*tipRadius} ${y} ${tip} ${y+tipRadius}
   C ${shoulder} ${y+tipRadius} ${shoulder} ${y+radius} ${edge} ${y+radius} Z`:'');
  if(progress<1)frame=requestAnimationFrame(draw);
 };
 frame=requestAnimationFrame(draw);
 return()=>{cancelAnimationFrame(frame);path.removeAttribute('d');};
}

function useSelectionPill(groupRef,selection){
 const previous=useRef(null);
 useLayoutEffect(()=>{
  const group=groupRef.current;
  const button=group.querySelector('[aria-pressed="true"]');
  const move=()=>{
   const last=group.lastElementChild;
   group.style.setProperty('--selection-track-width',last.offsetLeft+last.offsetWidth+'px');
   group.style.setProperty('--selection-left',button.offsetLeft+'px');
   group.style.setProperty('--selection-top',button.offsetTop+'px');
   group.style.setProperty('--selection-width',button.offsetWidth+'px');
   group.style.setProperty('--selection-height',button.offsetHeight+'px');
  };
  const pill=group.querySelector('.work-selection-liquid');
  const origin=pill.getBoundingClientRect();
  move();
  const stop=previous.current!==null&&previous.current!==selection&&allowsWaterMotion()
   ?connectSelection(pill,origin,button):undefined;
  previous.current=selection;
  const observer=new ResizeObserver(move);
  observer.observe(group);
  group.querySelectorAll('button').forEach(option=>observer.observe(option));
  return()=>{observer.disconnect();stop?.();};
 },[groupRef,selection]);
}

export default function SelectedWork({onPointerMove,onPointerLeave,cursorRef}){
 const [active,setActive]=useState(()=>{
  const filter=new URLSearchParams(location.search).get('focus');
  return categories.some(([id])=>id===filter)?filter:'all';
 });
 const [view,setView]=useState('showcase');
 const [hover,setHover]=useState(null);
 const [shareStatus,setShareStatus]=useState('');
 const grid=useRef(null);
 const filters=useRef(null),views=useRef(null);
 useSelectionPill(filters,active);
 useSelectionPill(views,view);
 useLayoutEffect(()=>{
  if(view!=='showcase')return;
  const surfaces=Array.from(grid.current.querySelectorAll('.selected-project-surface'));
  const measure=surface=>{
   surface.parentElement.style.setProperty('--card-rows',Math.ceil((surface.offsetHeight+24)/4));
  };
  const observer=new ResizeObserver(entries=>entries.forEach(({target})=>measure(target)));
  surfaces.forEach(surface=>{measure(surface);observer.observe(surface);});
  return()=>observer.disconnect();
 },[active,view]);
 const recommended={ai:'website',strategy:'mizu',delivery:'wewave',ui:'wewave',brand:'ivorycreations'}[active];
 const visible=projects.filter(project=>matches(project,active)).sort((a,b)=>Number(b.id===recommended)-Number(a.id===recommended));
 const definition=hover&&categories.find(([id])=>id===hover.id)[2];
 const previewCount=hover?projects.filter(project=>matches(project,hover.id)).length:visible.length;
 async function share(){
  const url=new URL(location.href);
  url.hash='work';
  url.searchParams.delete('t');
  if(active==='all')url.searchParams.delete('focus');
  else url.searchParams.set('focus',active);
  try {
   await navigator.clipboard.writeText(url.href);
   setShareStatus('Link copied');
  }catch{setShareStatus('Could not copy link');}
 }
 return <>
  <p className="selected-work-intro">Choose one filter. I’ll suggest a case study to start with and say why it matches. Each card states its outcome in one line.</p>
  <div className="selected-work-toolbar">
   <div ref={filters} className="selected-work-filters" role="group" aria-label="Filter selected work" onScroll={()=>setHover(null)}>
    <SelectionIndicator/>
    {categories.map(([id,label])=><button key={id} type="button" aria-pressed={active===id} onClick={()=>{setActive(id);setHover(null);setShareStatus('');}}
     onPointerEnter={event=>{if(event.pointerType==='mouse')setHover({id,left:event.currentTarget.offsetLeft-event.currentTarget.parentElement.scrollLeft});}}
     onPointerLeave={()=>setHover(null)}
     onFocus={event=>{if(event.currentTarget.matches(':focus-visible'))setHover({id,left:event.currentTarget.offsetLeft-event.currentTarget.parentElement.scrollLeft});}}
     onBlur={()=>setHover(null)}>
     <span className="work-toolbar-label">{label} <span className="selected-filter-count">{projects.filter(project=>matches(project,id)).length}</span></span>
    </button>)}
   </div>
   <div className="selected-work-actions">
    <div ref={views} className="selected-work-views" role="group" aria-label="Selected Work view">
     <SelectionIndicator/>
     {['Showcase','List'].map(label=><button key={label} type="button" aria-label={label} aria-pressed={view===label.toLowerCase()} onClick={()=>setView(label.toLowerCase())}>
      <span className="work-toolbar-label"><span aria-hidden="true" className="work-view-icon work-action-icon" style={{'--toolbar-icon':toolbarAsset(label.toLowerCase())}}/><span className="work-action-label">{label}</span></span>
     </button>)}
    </div>
    <button className="selected-work-share" type="button" aria-label="Share" onClick={share}>
     <span className="work-toolbar-label">
      <span className="work-action-icon">{shareStatus==='Link copied'?<Icon name="check" size={16} animated={false}/>:<span aria-hidden="true" className="work-view-icon" style={{'--toolbar-icon':toolbarAsset('share')}}/>}</span>
      <span className="work-action-label">{shareStatus||'Share'}</span>
     </span>
    </button>
    <span className="sr-only" role="status">{shareStatus}</span>
   </div>
  </div>
  <div className="selected-work-notes" style={{'--definition-left':(hover?.left??12)+'px'}}>
   {definition&&<span className="selected-work-definition">{definition}</span>}
   {hover&&<span className="selected-work-meta">{previewCount} {previewCount===1?'case study':'case studies'} · recommended first · highlight in color</span>}
  </div>
  <p className="sr-only" role="status">{visible.length} {visible.length===1?'case study':'case studies'} shown.</p>
  <div ref={grid} className="selected-work-grid" data-view={view}>
   {visible.map(project=><article key={project.id} className="selected-project" aria-labelledby={'project-title-'+project.id}
    data-project={project.id} data-recommended={project.id===recommended||undefined}
    onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
    <div className="selected-project-surface">
     {project.id===recommended&&<AnimatedBorder/>}
     <header className="selected-project-intro">
      {project.id===recommended&&<p className="selected-project-recommendation">Start here · {project.contribution}</p>}
      <div className="selected-project-heading">
       <h3 id={'project-title-'+project.id}>{project.title}</h3>
       <p>{project.detail}</p>
      </div>
      <p className="selected-project-outcome">{project.outcome}</p>
     </header>
     <img className="selected-project-cover" src={import.meta.env.BASE_URL+'assets/work/'+project.cover} alt="" loading="lazy" decoding="async" style={{aspectRatio:project.ratio}}/>
     <div className="selected-project-credit"><strong>{project.role}</strong><span>{project.contribution}</span></div>
     <ul className="selected-project-tags" aria-label="Project tags">
      {(project.tags??project.filters.map(id=>categories.find(([key])=>key===id)[1])).map(tag=><li key={tag}>{tag}</li>)}
     </ul>
    </div>
   </article>)}
  </div>
  {createPortal(<span ref={cursorRef} className="case-cursor selected-work-cursor" aria-hidden="true">working at the speed of light</span>,document.body)}
 </>;
}
