import React, {useState} from 'react';
import {createPortal} from 'react-dom';
import {HoverText} from 'ivory-portfolio-components';

const categories = [
 ['all', 'all', 'All five projects, from strategy to packaging.'],
 ['ai', 'building with ai', 'AI as a tool in the process, not the product itself.'],
 ['strategy', 'product strategy', 'Deciding what to build, and why, before designing it.'],
 ['delivery', 'end-to-end delivery', 'Taking an idea through launch, customer support, and business decisions.'],
 ['ui', 'ui design', 'The interface itself: screens, hierarchy, and consistency across mobile and desktop.'],
 ['brand', 'brand & business', 'Design that has to sell: packaging, listings, pricing, and running the business.'],
];

const projects = [
 {
  id:'website', title:'Portfolio Redesign', date:'2026', role:'Designer & Developer',
  summary:'A portfolio designed to help recruiters quickly find relevant work and understand my contribution.',
  contribution:'Designed and built the site with Codex, adding project filters and concise previews of each project’s problem and my role.',
  cover:'portfolio-redesign.png', ratio:'744 / 724', filters:['ai','delivery'],
 },
 {
  id:'mizu', title:'Mizu Financial', date:'2025', dateLabel:'Timeline', role:'Founding Designer',
  summary:'An early-stage fintech concept that needed a clear product scope.',
  contribution:'Used AI-assisted secondary research and competitor analysis to define the scope, write the product spec, and establish UI foundations and reusable components.',
  cover:'mizu.png', ratio:'463 / 330', filters:['ai','strategy','ui'], narrow:true,
 },
 {
  id:'ivorycreations', title:'IvoryCreations', date:'2021', role:'Founder & Designer',
  summary:'An independent business I founded, with a launched product and paying customers.',
  contribution:'Designed and launched the product, created marketing content, and ran the business as the solo founder.',
  cover:'ivory-creations.png', ratio:'463 / 457', filters:['delivery','brand'], narrow:true,
 },
 {
  id:'wewave', title:'WeWave App', date:'2021', role:'Founding Designer',
  summary:'A stock discovery platform that matches stocks to price patterns users draw.',
  contribution:'Took early UI screenshots through launch, building the first design system and bringing the mobile and desktop interfaces together.',
  cover:'wewave-figma.png', ratio:'744 / 543', filters:['delivery','ui'], readable:true,
 },
 {
  id:'ibenzer', title:'iBenzer', date:'2015 – 2017', dateLabel:'Timeline', role:'Lead Graphic Designer',
  summary:'A tech accessories brand selling through e-commerce, with products recognized by the CES Innovation Awards.',
  contribution:'Independently designed packaging, user manuals, and listing images. Led the design team behind the award-winning accessories.',
  cover:'ibenzer.jpg', ratio:'744 / 487', filters:['brand'],
 },
];

const matches = (project, category) => category==='all' || project.filters.includes(category);

export default function SelectedWork({onOpen,onPointerMove,onPointerLeave,cursorRef}){
 const [active,setActive]=useState('all');
 const visible=projects.filter(project=>matches(project,active));
 const definition=categories.find(([id])=>id===active)[2];
 return <>
  <div className="selected-work-filters" role="group" aria-label="Filter selected work">
   {categories.map(([id,label])=><button key={id} type="button" aria-pressed={active===id} onClick={()=>setActive(id)}>
    <span className="selected-filter-label">{label} <span className="selected-filter-count">{projects.filter(project=>matches(project,id)).length}</span></span>
   </button>)}
  </div>
  <p className="selected-work-definition" role="status">
   <span className="sr-only">{visible.length} {visible.length===1?'project':'projects'}. </span>
   {definition}
  </p>
  <div className="selected-work-grid" data-filtered={active!=='all'}>
   {visible.map(project=><article key={project.id} className="selected-project" aria-labelledby={'project-title-'+project.id} data-project={project.id} data-narrow={project.narrow||undefined}
    onPointerMove={event=>{
     const cursor=cursorRef.current;
     if(cursor)cursor.dataset.readable=String(Boolean(project.readable));
     onPointerMove(event);
    }} onPointerLeave={onPointerLeave}>
    <div className="selected-project-surface">
     <header className="selected-project-intro">
      <h3 id={'project-title-'+project.id}>{project.title}</h3>
      <p>{project.summary}</p>
      <ul className="selected-project-tags" aria-label="Project tags">
       <li>building with AI</li><li>web &amp; mobile</li><li>end-to-end</li>
      </ul>
     </header>
     <dl className="selected-project-meta">
      <div><dt>{project.dateLabel||'Shipped'}</dt><dd>{project.date}</dd></div>
      <div><dt>Role</dt><dd>{project.role}</dd></div>
      <div className="selected-project-contribution"><dt>What I did</dt><dd>{project.contribution}</dd></div>
     </dl>
     <img className="selected-project-cover" src={import.meta.env.BASE_URL+'assets/work/'+project.cover} alt="" loading="lazy" decoding="async" style={{aspectRatio:project.ratio}}/>
     {project.readable
      ? <button className="selected-project-link" type="button" onClick={()=>{onPointerLeave();onOpen(project.id);}}><HoverText>Read full case study</HoverText></button>
      : <p className="selected-project-availability">Full case study coming soon</p>}
    </div>
   </article>)}
  </div>
  {createPortal(<span ref={cursorRef} className="case-cursor selected-work-cursor" aria-hidden="true"><span className="case-cursor-ready">read full case study</span><span className="case-cursor-pending">working at the speed of light</span></span>,document.body)}
 </>;
}
