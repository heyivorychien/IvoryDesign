import React,{useEffect,useId,useRef,useState} from 'react';
import {Button,Icon,HoverText} from 'ivory-portfolio-components';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {SplitText} from 'gsap/SplitText';
import Lenis from 'lenis';
import content from './wewave-content.json';

gsap.registerPlugin(ScrollTrigger,SplitText);

const SECTIONS=[
 ['summary','1 min version'],['problem','The problem'],['identity','From NextWave to WeWave'],
 ['system','The design system'],['mvp','MVP-A launched'],['testing','Why we focused on desktop'],
 ['shipped','Shipped'],['reflection','Reflection']
];
function Picture({name,alt,caption,priority=false}){
 const asset=content.assets[name];
 return <figure className="case-figure"><img {...asset} src={import.meta.env.BASE_URL+asset.src.slice(1)} alt={alt} loading={priority?'eager':'lazy'} decoding="async"/>{caption&&<figcaption>{caption}</figcaption>}</figure>;
}
function Copy({children,reveal=false}){return <p className={reveal?"case-copy case-copy-reveal":"case-copy"}>{children}</p>}
function Paragraphs({section,from,to}){return content.sections[section].texts.slice(from,to).map((text,i)=><Copy key={i}>{text}</Copy>)}
function Section({id,label,title,children}){return <section id={'wewave-'+id} className="case-section" aria-labelledby={'heading-'+id}><span className="case-label">{label}</span>{title&&<h2 id={'heading-'+id}>{title}</h2>}{children}</section>}
function ChapterRail({items,activeId,onNavigate}){
 const id=useId(),trigger=useRef(null);
 const [open,setOpen]=useState(false);
 return <div className="case-toc" data-open={open}
  onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}}
  onKeyDown={event=>{
   if(event.key!=='Escape'||!open||!trigger.current.getClientRects().length)return;
   event.stopPropagation();setOpen(false);trigger.current.focus();
  }}>
  <button ref={trigger} type="button" className="case-toc-trigger" aria-expanded={open} aria-controls={id}
   onClick={()=>setOpen(previous=>!previous)}>
   <span className="case-toc-mark" aria-hidden="true"/>
   On this page
  </button>
  <nav id={id} className="case-toc-panel" data-lenis-prevent aria-label="On this page">
   {items.map(item=><a key={item.id} href={'#'+item.id} aria-current={item.id===activeId?'location':undefined} onClick={event=>{
    onNavigate(event);
    if(event.detail===0&&trigger.current.getClientRects().length)trigger.current.focus({preventScroll:true});
    setOpen(false);
   }}>
    <span className="case-toc-mark" aria-hidden="true"/>
    <span className="case-toc-title"><HoverText>{item.label}</HoverText></span>
   </a>)}
  </nav>
 </div>;
}
export default function WeWaveCaseStudy({onBack}){
 const root=useRef(null),lenis=useRef(null);
 const [active,setActive]=useState('wewave-summary');
 const items=SECTIONS.map(([id,label])=>({id:'wewave-'+id,label}));
 useEffect(()=>{
  const article=root.current;
  const scroller=article.closest('#work-view');
  const sections=[...article.querySelectorAll('.case-section')];
  scroller.scrollTop=0;
  const update=()=>{
   const boundary=scroller.getBoundingClientRect().top+parseFloat(getComputedStyle(sections[0]).scrollMarginTop)+24;
   const current=sections.filter(node=>node.getBoundingClientRect().top<=boundary).at(-1)||sections[0];
   setActive(current.id);
  };
  scroller.addEventListener('scroll',update,{passive:true});update();
  const motion=gsap.matchMedia();
  motion.add('(prefers-reduced-motion: no-preference)',()=>{
   const smooth=new Lenis({wrapper:scroller,content:article,lerp:.14});
   lenis.current=smooth;
   const tick=time=>smooth.raf(time*1000);
   gsap.ticker.add(tick);
   smooth.on('scroll',ScrollTrigger.update);
   const reveals=[...article.querySelectorAll('.case-section > h2,.case-copy-reveal')].map(block=>{
    const isProse=block.classList.contains('case-copy-reveal');
    const split=SplitText.create(block,{type:'words,chars',charsClass:'case-reveal-char'});
    const tween=gsap.fromTo(split.chars,{'--case-reveal':'0%'},{
     '--case-reveal':'100%',ease:'none',stagger:{amount:isProse?2:1},
     scrollTrigger:{
      trigger:block,scroller,scrub:true,
      start:isProse?'top 58%':'top 84%',end:isProse?'bottom 26%':'top 42%'
     }
    });
    return {split,tween};
   });
   const refresh=()=>{if(lenis.current===smooth){smooth.resize();ScrollTrigger.refresh();}};
   document.fonts.ready.then(refresh);
   return()=>{
    gsap.ticker.remove(tick);
    smooth.destroy();
    lenis.current=null;
    for(const {split,tween} of reveals){tween.scrollTrigger?.kill();tween.kill();split.revert();}
   };
  });
  return()=>{motion.revert();scroller.removeEventListener('scroll',update);};
 },[]);
 const scrollTo=target=>{
  const scroller=root.current.closest('#work-view');
  const top=scroller.scrollTop+target.getBoundingClientRect().top-scroller.getBoundingClientRect().top-parseFloat(getComputedStyle(target).scrollMarginTop);
  if(lenis.current)lenis.current.scrollTo(top);
  else scroller.scrollTo({top,behavior:'instant'});
 };
 const navigate=event=>{
  const link=event.target.closest('a[href^="#wewave-"]');if(!link)return;
  event.preventDefault();
  const target=root.current.querySelector(link.hash);
  if(target)scrollTo(target);
 };
 return <div className="wewave-case" ref={root}>
  <aside className="case-sidebar">
   <ChapterRail items={items} activeId={active} onNavigate={navigate}/>
  </aside>
  <div className="case-article">
   <section className="case-section case-summary" id="wewave-summary" aria-labelledby="work-title">
    <span className="case-label">1 min version</span>
    <h1 id="work-title" tabIndex="-1">{content.sections[0].texts[0]}</h1>
    {content.sections[0].texts[1].split(/\n\s*\n/).filter(Boolean).map((text,i)=><Copy key={i} reveal={i===1}>{text.trim()}</Copy>)}
    <Picture name="imgWewaveCover1" alt="WeWave stock search and analysis on mobile and desktop" priority/>
    <dl className="case-metadata"><div><dt>Role</dt><dd>Product Designer</dd></div><div><dt>Timeline</dt><dd>2021–2022 / 17 months</dd></div><div><dt>Team</dt><dd>{content.sections[0].texts.slice(7,16).map(person=><span key={person}>{person}</span>)}</dd></div></dl>
   </section>
   <Section id="problem" label="The problem" title="What made the original screens hard to read">
    {[['imgSection111',1],['imgSection131',3],['imgSection121',5]].map(([image,index],i)=><div key={image} className={'case-problem case-problem-'+i}><h3>{content.sections[1].texts[index]}</h3><Copy reveal={i===0}>{content.sections[1].texts[index+1]}</Copy><Picture name={image} alt={content.sections[1].texts[index]+' — original product screens'}/></div>)}
   </Section>
   <Section id="identity" label="Solution 01" title={content.sections[2].texts[1]}>
    <div className="case-split"><div><Copy>{content.sections[2].texts[2]}</Copy></div><Picture name="imgLogosketch1" alt="Early NextWave logo sketches combining N and W"/></div>
    <h3>New name and logo</h3><Paragraphs section={2} from={4}/><Picture name="imgWewaveLogo21" alt="WeWave brand identity and logo"/>
   </Section>
   <Section id="system" label="Solution 02" title="The design system"><Paragraphs section={3} from={2}/><Picture name="imgWewaveDesignSystem2" alt="WeWave colors, typography, icons and reusable interface components"/></Section>
   <Section id="mvp" label="Solution 03" title="MVP-A launched"><Copy>{content.sections[4].texts[2]}</Copy><Picture name="imgMvpAMobile1" alt="First MVP mobile screens" caption="MVP-A / Mobile"/><Picture name="imgMvpADesk1" alt="First MVP desktop screens" caption="MVP-A / Desktop"/></Section>
   <Section id="testing" label="Solution 04" title={content.sections[5].texts[1]}>
    <div className="case-split"><div><Paragraphs section={5} from={2} to={5}/></div><Picture name="imgMvpAMobile1" alt="Mobile interface tested with participants" caption="MVP-A / Mobile"/></div>
    <h3>Card design</h3><Copy>{content.sections[5].texts[7]}</Copy><Picture name="imgWewaveDesignSystem12" alt="Unified stock cards, charts, labels and data components"/>
   </Section>
   <Section id="shipped" label="Shipped" title="The outcome"><Copy reveal>{content.sections[6].texts[2]}</Copy><Paragraphs section={6} from={3}/><Picture name="imgOutcome2" alt="Shipped WeWave interface with stock data and technical analysis"/></Section>
   <Section id="reflection" label="Reflection" title={content.sections[7].texts[1]}><Paragraphs section={7} from={2}/><Picture name="imgTeam1" alt="The WeWave team"/></Section>
   <div className="case-end"><Button icon={<Icon name="arrow"/>} onClick={onBack}>All work</Button></div>
  </div>
 </div>;
}
