import wordmarkPop from './src/assets/wordmark-pop.mp3';
import React,{useEffect,useRef,useState} from 'react';
import {flushSync,createPortal} from 'react-dom';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ScrollSmoother} from 'gsap/ScrollSmoother';
import {useGSAP} from '@gsap/react';
import '@fontsource-variable/manrope';
import '@fontsource-variable/geist';
import PortfolioWordmark,{WORDMARK_DOTS,WORDMARK_WIDTH,WORDMARK_HEIGHT,STACKED_WORDMARK_WIDTH,STACKED_WORDMARK_HEIGHT,SECOND_LINE_X,SECOND_LINE_Y} from './PortfolioWordmark';
import SelectedWork from './SelectedWork';
import portfolioTokens from '../portfolio-components/tokens.json';
import {TopNav,Icon,HoverText} from 'ivory-portfolio-components';
import './seesaw.css';
import './portfolio-ui.css';
import WeWaveCaseStudy from './WeWaveCaseStudy';

gsap.registerPlugin(useGSAP,ScrollTrigger,ScrollSmoother);
const portfolioTypeStyles=Object.fromEntries([
 'display-hero','display-hero-mobile','headline-lg-mobile','headline-md-mobile','headline-sm',
 'body-lg','body-md','body-sm','label-sm',
].flatMap(role=>{
 const [size,lineHeight,weight,tracking]=portfolioTokens.typography[role];
 return [
  ['--type-'+role+'-size',size/16+'rem'],
  ['--type-'+role+'-line',lineHeight/size],
  ['--type-'+role+'-weight',weight],
  ['--type-'+role+'-tracking',tracking/100+'em'],
 ];
}));

function DotField(){
 const canvas=useRef(null);
 useEffect(()=>{
  const node=canvas.current,ctx=node.getContext('2d');
  if(!ctx)return;
  const motion=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const radius=1.5;
  let frame=0,w,h,step,dots=[],pointer=null,previous=0;
  let color=getComputedStyle(node).getPropertyValue('--surface-high').trim();
  const paint=time=>{
   frame=0;
   const ease=1-Math.exp(-Math.min(time-previous||16,40)/85);
   previous=time;
   ctx.clearRect(0,0,w,h);
   ctx.beginPath();
   let moving=false;
   for(const dot of dots){
    let tx=0,ty=0;
    if(pointer){
     const dx=dot.x-pointer.x,dy=dot.y-pointer.y,d=Math.hypot(dx,dy);
     if(d<135){
      const push=29*(1-d/135)**2;
      tx=d?dx/d*push:push;ty=d?dy/d*push:0;
     }
    }
    dot.dx+=(tx-dot.dx)*ease;dot.dy+=(ty-dot.dy)*ease;
    moving ||= Math.abs(tx-dot.dx)+Math.abs(ty-dot.dy)>.04;
    ctx.moveTo(dot.x+dot.dx+radius,dot.y+dot.dy);
    ctx.arc(dot.x+dot.dx,dot.y+dot.dy,radius,0,Math.PI*2);
   }
   ctx.fillStyle=color;ctx.fill();
   if(moving)queue();
  };
  const queue=()=>{if(!frame&&!document.hidden)frame=requestAnimationFrame(paint);};
  const resize=()=>{
   w=node.clientWidth;h=node.clientHeight;step=w<768?32:44;
   const dpr=Math.min(devicePixelRatio,2);
   node.width=Math.round(w*dpr);node.height=Math.round(h*dpr);
   ctx.setTransform(dpr,0,0,dpr,0,0);
   dots=[];
   for(let y=step/2;y<h;y+=step)for(let x=step/2;x<w;x+=step)dots.push({x,y,dx:0,dy:0});
   queue();
  };
  const clear=()=>{pointer=null;if(!motion.matches)for(const dot of dots)dot.dx=dot.dy=0;queue();};
  const move=e=>{if(motion.matches&&e.pointerType==='mouse'){pointer={x:e.clientX,y:e.clientY};queue();}};
  const visibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}clear();};
  const themeObserver=new MutationObserver(()=>{
   color=getComputedStyle(node).getPropertyValue('--surface-high').trim();
   queue();
  });
  themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  resize();
  window.addEventListener('resize',resize);
  window.addEventListener('pointermove',move,{passive:true});
  window.addEventListener('blur',clear);
  document.documentElement.addEventListener('pointerleave',clear);
  document.addEventListener('visibilitychange',visibility);
  motion.addEventListener('change',clear);
  return()=>{
   cancelAnimationFrame(frame);
   themeObserver.disconnect();
   window.removeEventListener('resize',resize);
   window.removeEventListener('pointermove',move);
   window.removeEventListener('blur',clear);
   document.documentElement.removeEventListener('pointerleave',clear);
   document.removeEventListener('visibilitychange',visibility);
   motion.removeEventListener('change',clear);
  };
 },[]);
 return <canvas ref={canvas} className="portfolio-dot-field" aria-hidden="true"/>;
}

const HOME_BIO_LINES=[
 'I get up to speed quickly and help teams',
 'turn complex problems into products they',
 'can ship.'
];
const wordDelay=index=>({'--word-delay':index*110+'ms'});

function HomeIntro(){
 let wordIndex=0;
 return <div className="home-intro"><div className="home-intro-copy">
  <p>
   <span className="sr-only">{HOME_BIO_LINES.join(' ')}</span>
   <span aria-hidden="true">
    {HOME_BIO_LINES.map((line,index)=><React.Fragment key={line}>
     {index>0?' ':null}
     <span className="home-intro-line">{line.split(' ').map((word,i)=><React.Fragment key={i}>
      {i>0?' ':null}<span className="home-role-word" style={wordDelay(wordIndex++)}>{word}</span>
     </React.Fragment>)}</span>
    </React.Fragment>)}
   </span>
  </p>
 </div></div>;
}

function PortfolioFooter({theme,onThemeChange,muted,onToggleSound}){
 const hint=useRef(null),soundHint=useRef(null);
 const moveHint=event=>moveCursorHint(event,hint.current);
 const hideHint=()=>hint.current?.removeAttribute('data-visible');
 return <div className="portfolio-footer">
  <button type="button" className="home-theme-toggle" aria-label="Dark mode" aria-pressed={theme==='dark'}
   onPointerEnter={moveHint} onPointerMove={moveHint} onPointerLeave={hideHint}
   onClick={event=>onThemeChange(theme==='dark'?'light':'dark',event.currentTarget)}>
   <span className="home-theme-dot" aria-hidden="true"/>
   <HoverText>{theme==='dark'?'Dark':'Light'}</HoverText>
  </button>
  <button type="button" className="home-sound-toggle" aria-label="Sound effects" aria-pressed={!muted}
   onPointerEnter={event=>moveCursorHint(event,soundHint.current)}
   onPointerMove={event=>moveCursorHint(event,soundHint.current)}
   onPointerLeave={()=>soundHint.current?.removeAttribute('data-visible')} onClick={onToggleSound}>
   <span className="home-sound-wave" aria-hidden="true"><i/><i/><i/><i/><i/></span>
  </button>
  {createPortal(<span ref={soundHint} className="about-cursor-hint sound-cursor-hint" aria-hidden="true">{muted?'sound on':'sound off'}</span>,document.body)}
  {createPortal(<span ref={hint} className="about-cursor-hint theme-cursor-hint" aria-hidden="true">{theme==='dark'?'lights on':'lights off'}</span>,document.body)}
 </div>;
}

const MAGNETIC_LABELS='.portfolio-header a.nav-link, .home-brand-role, .home-theme-toggle, .portfolio-contact-links a, .selected-project, .selected-work-filters button, .wordmark-letter-target';

function useMagneticLabels(scope){
 useEffect(()=>{
  const root=scope.current;
  const motion=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  let active;
  const reset=()=>{
   active?.style.removeProperty('--label-shift-x');
   active?.style.removeProperty('--label-shift-y');
   active=undefined;
  };
  const move=event=>{
   if(!motion.matches||event.pointerType!=='mouse')return;
   const control=event.target.closest(MAGNETIC_LABELS);
   if(control!==active)reset();
   if(!control)return;
   const hitArea=control.querySelector('.wordmark-letter-hit')??control;
   const bounds=hitArea.getBoundingClientRect();
   const {clientX,clientY}=event;
   if(clientX<bounds.left||clientX>bounds.right||clientY<bounds.top||clientY>bounds.bottom){
    reset();
    return;
   }
   active=control;
   const horizontal=(clientX-bounds.left)/bounds.width-.5;
   const vertical=(clientY-bounds.top)/bounds.height-.5;
   active.style.setProperty('--label-shift-x',horizontal*16+'px');
   active.style.setProperty('--label-shift-y',vertical*10+'px');
  };
  const leave=event=>{
   if(active&&!active.contains(event.relatedTarget))reset();
  };
  root.addEventListener('pointermove',move);
  root.addEventListener('pointerout',leave);
  motion.addEventListener('change',reset);
  return()=>{
   reset();
   root.removeEventListener('pointermove',move);
   root.removeEventListener('pointerout',leave);
   motion.removeEventListener('change',reset);
  };
 },[scope]);
}

function PortfolioLanguage(){
 return <span className="portfolio-language" aria-label="English"><span aria-hidden="true">CN</span> / EN</span>;
}

function moveCursorHint(event,hint){
 if(!hint||event.pointerType!=='mouse'||!matchMedia('(any-hover:hover) and (any-pointer:fine)').matches)return;
 if(hint.hasAttribute('popover')&&!hint.matches(':popover-open'))hint.showPopover();
 const {clientX,clientY}=event;
 const dotRadius=6,gap=8;
 const x=Math.max(0,Math.min(clientX-dotRadius,innerWidth-hint.offsetWidth-8));
 const below=clientY+dotRadius+gap;
 const y=below+hint.offsetHeight<=innerHeight-8
  ?below:Math.max(8,clientY-dotRadius-gap-hint.offsetHeight);
 hint.style.transform=`translate3d(${x}px,${y}px,0)`;
 hint.dataset.visible='true';
}

function hideCursorHint(hint){
 hint?.removeAttribute('data-visible');
 if(hint?.matches(':popover-open'))hint.hidePopover();
}

function AboutDrawer({dialogRef,onClose}){
 const closeHint=useRef(null),emailHint=useRef(null);
 const hideCloseHint=()=>hideCursorHint(closeHint.current);
 const hideEmailHint=()=>hideCursorHint(emailHint.current);
 const moveCloseHint=event=>moveCursorHint(event,closeHint.current);
 const moveEmailHint=event=>moveCursorHint(event,emailHint.current);
 const [copied,setCopied]=useState(false);
 const email='heyivorychien@gmail.com';

 async function copyEmail(event){
  try {
   await navigator.clipboard.writeText(email);
   flushSync(()=>setCopied(true));
   if(event.detail&&emailHint.current?.matches(':popover-open')){
    moveCursorHint({pointerType:'mouse',clientX:event.clientX,clientY:event.clientY},emailHint.current);
   }
  } catch {setCopied(false);}
 }
 return createPortal(<dialog ref={dialogRef} id="about-drawer" className="about-drawer" aria-labelledby="about-title"
  onClose={()=>{setCopied(false);hideCloseHint();hideEmailHint();onClose();}} onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close();}}>
  <div className="about-drawer-inner">
   <div className="about-drawer-heading">
    <button type="button" className="about-close" aria-label="Close About" autoFocus onPointerEnter={moveCloseHint} onPointerMove={moveCloseHint} onPointerLeave={hideCloseHint} onClick={()=>dialogRef.current.close()}><Icon name="close" size={48}/></button>
    <h2 id="about-title">Hi there, I’m Ivory.</h2>
   </div>
   <div className="about-copy">
    <p>Originally from Taipei, Taiwan, I’m now based in the San Francisco Bay Area. I’m a product designer, creator, and someone who lives by one simple belief: <strong>If I set my mind to something, I’ll find a way to make it happen.</strong></p>
    <p>My journey hasn’t exactly followed a straight line. I’ve gone from graphic design <strong>to building my own business, teaching myself UI/UX, and helping bring 0-to-1 products to life.</strong> Somewhere along the way, I even became a <strong>NASM certified personal trainer</strong>, simply because I wanted to challenge myself.</p>
    <p>More recently, I took time away from my career to become a full-time mom. But <strong>my curiosity never took a break</strong>. I’ve been exploring AI-assisted coding, <strong>learning new tools</strong>, and <strong>building this very portfolio from scratch</strong>.</p>
    <p>I love figuring things out, learning by doing, and turning ideas into something real. I’m comfortable <strong>making decisions</strong>, adapting when things change, and <strong>taking ownership from start to finish</strong>.</p>
    <p>Now, I’m excited to bring that energy into my next chapter in product design.</p>
   </div>
   <div className="about-contact"><p>Open to collaboration and opportunity.</p>
    <button type="button" onPointerEnter={event=>{setCopied(false);moveEmailHint(event);}} onPointerMove={moveEmailHint} onPointerLeave={hideEmailHint} onClick={copyEmail} aria-label={'Copy email address: '+email}><HoverText>{email}</HoverText></button>
    <span role="status" className="sr-only">{copied?'Email copied':''}</span>
   </div>
  </div>
  <span ref={closeHint} className="about-cursor-hint" popover="manual" aria-hidden="true">close</span>
  <span ref={emailHint} className="about-cursor-hint" popover="manual" aria-hidden="true">{copied?'email copied':'copy'}</span>
 </dialog>,document.body);
}

function useWordmarkSound(){
 const [muted,setMuted]=useState(()=>{
  try{return localStorage.getItem('ivory-sound')==='off';}catch{return false;}
 });
 const mutedRef=useRef(muted),play=useRef(null),stop=useRef(null);
 const toggleMute=()=>{
  const next=!mutedRef.current;
  mutedRef.current=next;
  if(next)stop.current?.();
  setMuted(next);
  try{localStorage.setItem('ivory-sound',next?'off':'on');}catch{}
 };
 useEffect(()=>{
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext)return;
  const controller=new AbortController();
  const bytes=fetch(wordmarkPop,{signal:controller.signal}).then(response=>{
   if(!response.ok)throw Error('Audio unavailable');
   return response.arrayBuffer();
  }).catch(()=>null);
  let context,buffer,loading,source,last=-Infinity,pendingClick=0;
  const unlock=()=>{
   context??=new AudioContext();
   const resumed=context.state==='running'?Promise.resolve():context.resume();
   loading??=bytes.then(data=>data&&!controller.signal.aborted?context.decodeAudioData(data):null)
    .then(decoded=>{buffer=decoded;}).catch(()=>{});
   return resumed;
  };
  const playPop=({click=false}={})=>{
   if(mutedRef.current||!buffer||context.state!=='running'||controller.signal.aborted)return;
   if(!click&&context.currentTime-last<.045)return;
   last=context.currentTime;
   source?.stop();
   const pop=context.createBufferSource();
   const volume=context.createGain();
   pop.buffer=buffer;
   volume.gain.value=.32;
   pop.connect(volume).connect(context.destination);
   source=pop;
   pop.onended=()=>{if(source===pop)source=null;};
   pop.start();
  };
  const onKeyDown=()=>{if(!mutedRef.current)unlock().catch(()=>{});};
  const onClick=event=>{
   if(mutedRef.current||event.target.closest?.('.home-sound-toggle'))return;
   const resumed=unlock();
   const control=event.target.closest?.('button,[role="button"],.portfolio-header a[href]');
   if(!control||control.closest(':disabled,[aria-disabled="true"],[aria-busy="true"]')){
    resumed.catch(()=>{});
    return;
   }
   const click=++pendingClick;
   if(buffer&&context.state==='running'){playPop({click:true});return;}
   Promise.all([resumed,loading]).then(()=>{
    if(click===pendingClick)playPop({click:true});
   }).catch(()=>{});
  };
  document.addEventListener('click',onClick,true);
  window.addEventListener('keydown',onKeyDown);
  play.current=playPop;
  stop.current=()=>{pendingClick++;source?.stop();};
  return()=>{
   play.current=null;stop.current=null;
   controller.abort();
   document.removeEventListener('click',onClick,true);
   window.removeEventListener('keydown',onKeyDown);
   context?.close().catch(()=>{});
  };
 },[]);
 return {play,muted,toggleMute};
}

export default function SeesawOpening(){
 const scope=useRef(null),actions=useRef(null),aboutDialog=useRef(null),aboutHint=useRef(null),homeHint=useRef(null),workHint=useRef(null),resumeHint=useRef(null);
 const footerHint=useRef(null);
 const moveFooterHint=event=>{
  const label=event.target.closest('[data-footer-hint]')?.dataset.footerHint;
  const hint=footerHint.current;
  if(!label){hideCursorHint(hint);return;}
  if(!hint)return;
  hint.dataset.label=label;
  moveCursorHint(event,hint);
 };
 const hideAboutHint=()=>aboutHint.current?.removeAttribute('data-visible');
 const moveAboutHint=event=>moveCursorHint(event,aboutHint.current);
 const hideHomeHint=()=>homeHint.current?.removeAttribute('data-visible');
 const moveHomeHint=event=>moveCursorHint(event,homeHint.current);
 const hideWorkHint=()=>workHint.current?.removeAttribute('data-visible');
 const moveWorkHint=event=>moveCursorHint(event,workHint.current);
 const hideResumeHint=()=>resumeHint.current?.removeAttribute('data-visible');
 const moveResumeHint=event=>moveCursorHint(event,resumeHint.current);
 const {play:wordmarkSound,muted,toggleMute}=useWordmarkSound();


 useMagneticLabels(scope);
 const workCursor=useRef(null),smoothWrapper=useRef(null),smoothContent=useRef(null),smoother=useRef(null);
 const [introReady,setIntroReady]=useState(false);
 const [changingPage,setChangingPage]=useState(false);
 const transitionTimers=useRef([]);
 const transitionPage=callback=>{
  if(transitionTimers.current.length)return;
  setChangingPage(true);
  transitionTimers.current=[setTimeout(callback,120),setTimeout(()=>{setChangingPage(false);transitionTimers.current=[];},420)];
 };
 useEffect(()=>()=>transitionTimers.current.forEach(clearTimeout),[]);
 const [work,setWork]=useState(false);
 useEffect(()=>{
  const motion=matchMedia('(prefers-reduced-motion:no-preference) and (pointer:fine)');
  const destroy=()=>{
   smoother.current?.kill();
   smoother.current=null;
  };
  const sync=()=>{
   if(!motion.matches){destroy();return;}
   if(smoother.current)return;
   smoother.current=ScrollSmoother.create({
    wrapper:smoothWrapper.current,
    content:smoothContent.current,
    smooth:.75,
    smoothTouch:false,
   });
   if(aboutDialog.current.open||scope.current.classList.contains('showing-work')){
    smoother.current.paused(true);
   }
  };
  sync();
  motion.addEventListener('change',sync);
  return()=>{motion.removeEventListener('change',sync);destroy();};
 },[]);
 useEffect(()=>{
  smoother.current?.paused(Boolean(work)||aboutDialog.current.open);
 },[work]);
 const [heroInView,setHeroInView]=useState(true);
 useEffect(()=>{
  const hero=scope.current.querySelector('#home-scroll');
  const observer=new IntersectionObserver(([entry])=>setHeroInView(entry.intersectionRatio>=.55),{threshold:.55});
  observer.observe(hero);
  return()=>observer.disconnect();
 },[]);
 const [theme,setTheme]=useState(()=>{try{return localStorage.getItem('ivory-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')}catch{return 'light'}});
 const themeTransition=useRef(false);
 const changeTheme=(next,button)=>{
  if(themeTransition.current)return;
  const apply=()=>{document.documentElement.dataset.theme=next;flushSync(()=>setTheme(next));};
  if(!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches){apply();return;}
  const box=button?.getBoundingClientRect();
  const x=box?box.left+box.width/2:innerWidth-48,y=box?box.top+box.height/2:48;
  const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  themeTransition.current=true;
  const root=document.documentElement;
  root.dataset.themeTransition=next;
  const transition=document.startViewTransition(apply);
  transition.ready.then(()=>root.animate({clipPath:next==='dark'?[`circle(0px at ${x}px ${y}px)`,`circle(${radius}px at ${x}px ${y}px)`]:[`circle(${radius}px at ${x}px ${y}px)`,`circle(0px at ${x}px ${y}px)`]},{duration:560,easing:'cubic-bezier(.4,0,.2,1)',fill:'both',pseudoElement:next==='dark'?'::view-transition-new(root)':'::view-transition-old(root)'})).catch(()=>{});
  transition.finished.catch(()=>{}).finally(()=>{delete root.dataset.themeTransition;themeTransition.current=false;});
 };
 useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('ivory-theme',theme)}catch{}},[theme]);
 useEffect(()=>{if(!work)return;const escape=event=>{if(event.key==='Escape'){setWork(false);requestAnimationFrame(()=>document.querySelector('.portfolio-header a[href="#work"]')?.focus())}};window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape)},[work]);
 useEffect(()=>{if(!work)return;const saved=document.body.style.overflow;document.body.style.overflow='hidden';scope.current.querySelector('#work-title')?.focus({preventScroll:true});return()=>{document.body.style.overflow=saved;};},[work]);
 useGSAP((context,contextSafe)=>{
  const root=scope.current,$=s=>root.querySelector(s);
  const homeButton=document.querySelector('.portfolio-header');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const query=new URLSearchParams(location.search),frozen=query.has('t');
  let intro,layout,paused=false,disposed=false,resizeFrame=0,previewFrame=0;
  const mark=$('#wordmark-wrap'),stage=$('#home-scroll');
  const markSvg=mark.querySelector('svg');
  const stacked=matchMedia('(max-width:767px)');
  const dotButtons=mark.querySelectorAll('.wordmark-ball-trigger');
  const reveal={progress:0,stack:0};
  const chien=$('#wordmark-chien');
  let previousStack=-1;
  function measure(){
   const w=stage.clientWidth,h=stage.clientHeight,width=mark.offsetWidth;
   layout={w,h,width,left:mark.offsetLeft,top:mark.offsetTop,small:Math.min(264,w-48,width)};
   previousStack=-1;
  }
  function render(){
   if(!layout)return;
   const {w,h,width,left,top,small}=layout;
   const stack=stacked.matches?reveal.stack:0;
   const units=gsap.utils.interpolate(WORDMARK_WIDTH,STACKED_WORDMARK_WIDTH,stack);
   const unitsHigh=gsap.utils.interpolate(WORDMARK_HEIGHT,STACKED_WORDMARK_HEIGHT,stack);
   const height=width*unitsHigh/units;
   if(stack!==previousStack){
    previousStack=stack;
    markSvg.setAttribute('viewBox',`0 0 ${units} ${unitsHigh}`);
    mark.style.aspectRatio=`${units} / ${unitsHigh}`;
    chien.setAttribute('transform',`translate(${SECOND_LINE_X*stack} ${SECOND_LINE_Y*stack})`);
    WORDMARK_DOTS.forEach((dot,index)=>{
     const x=index===0?0:SECOND_LINE_X;
     const y=index===0?0:SECOND_LINE_Y;
     dotButtons[index].style.left=`${(dot.x+x*stack)/units*100}%`;
     dotButtons[index].style.top=`${(dot.y+y*stack)/unitsHigh*100}%`;
    });
   }
   const progress=reveal.progress;
   const scale=gsap.utils.interpolate(small/width,1,progress);
   const centerX=gsap.utils.interpolate(w/2,left,progress);
   const centerY=gsap.utils.interpolate(h/2,top+height/2,progress);
   mark.style.transform=progress===1?'':`translate(${centerX-left}px,${centerY-top-height/2}px) scale(${scale})`;
  }
  measure();
  gsap.set(['#home-stage',homeButton],{autoAlpha:0});
  intro=gsap.timeline({paused:true,onUpdate:render,onComplete:()=>setIntroReady(true)});
  intro.to('#home-stage',{autoAlpha:1,duration:.24},0)
   .to(reveal,{progress:1,duration:.79,ease:'power3.inOut'},0)
   .to(reveal,{stack:1,duration:.69,ease:'power3.inOut'},.1)
   .to(homeButton,{autoAlpha:1,duration:.28},.51);
  WORDMARK_DOTS.forEach(({id},index)=>{
   intro.to($('#'+id),{keyframes:[
    {y:-46,duration:.2,ease:'power2.out'},
    {y:0,duration:.18,ease:'power2.in'},
    {y:-12,duration:.09,ease:'power2.out'},
    {y:0,duration:.09,ease:'power2.in'},
   ]},.28+index*.13);
  });
  const duration=intro.duration();
  render();
  const finishHome=()=>{intro.pause(duration);paused=false;render();setIntroReady(true);};
  const mm=gsap.matchMedia();
  mm.add('(prefers-reduced-motion: reduce)',()=>{finishHome();root.dataset.reducedMotion='true';return()=>{delete root.dataset.reducedMotion;};});
  const goHome=contextSafe(()=>{
   finishHome();
   if(smoother.current){smoother.current.paused(false).scrollTo(0,false);}
   else window.scrollTo({top:0,behavior:'instant'});
   $('#home-stage').focus({preventScroll:true});
  });
  const goToWork=contextSafe(animate=>{
   finishHome();
   const heading=$('#selected-work-title');
   heading.focus({preventScroll:true});
   const section=$('#work');
   if(smoother.current){
    const margin=getComputedStyle(section).scrollMarginTop;
    smoother.current.paused(false).scrollTo(section,animate,'top '+margin);
   }else{
    section.scrollIntoView({behavior:animate&&!reduce.matches?'smooth':'instant'});
   }
  });
  actions.current={
   home:()=>{flushSync(()=>setWork(false));goHome();},
   work:page=>{if(page){transitionPage(()=>setWork(page));return;}flushSync(()=>setWork(false));goToWork(true);},
   bounce:contextSafe(id=>{
    const dot=$('#'+id);if(!dot||reduce.matches)return;
    // Finish each hop before accepting another click; native transforms avoid
    // rewriting the SVG geometry on every animation frame.
    if(dot.getAnimations().some(animation=>animation.playState==='running'))return;
    const height=Math.min(32,innerWidth*.035);
    const animation=dot.animate([
     {transform:'translateY(0)',offset:0,easing:'cubic-bezier(.33,.67,.67,1)'},
     {transform:`translateY(${-height}px)`,offset:.32,easing:'cubic-bezier(.33,0,.67,.33)'},
     {transform:'translateY(0)',offset:.64,easing:'cubic-bezier(.33,.67,.67,1)'},
     {transform:`translateY(${-height*.22}px)`,offset:.82,easing:'cubic-bezier(.33,0,.67,.33)'},
     {transform:'translateY(0)',offset:1}
    ],{duration:560,iterations:1});
    const stopOnReduce=event=>{if(event.matches)animation.cancel();};
    reduce.addEventListener('change',stopOnReduce);
    animation.finished.catch(()=>{}).finally(()=>reduce.removeEventListener('change',stopOnReduce));
   }),
   replay:contextSafe(()=>{if(reduce.matches){goHome();return;}setWork(false);if(smoother.current){smoother.current.paused(false).scrollTo(0,false);}else window.scrollTo({top:0,behavior:'instant'});paused=false;intro.restart();}),
   pause:()=>{if(reduce.matches)return;paused=!paused;intro.paused(paused);},
   seek:value=>{if(reduce.matches)return;paused=true;intro.pause().time(value);render();},
   skip:contextSafe(finishHome),
  };
  if(!reduce.matches){const t=Number(query.get('t'));if(frozen&&Number.isFinite(t)){if(t>=duration)finishHome();else {intro.pause(gsap.utils.clamp(0,duration,t));render();}}else intro.play(0);}
  const preview=query.get('story');
  const ready=contextSafe(()=>{
   measure();
   if(query.get('view')==='work'||location.hash==='#work'||Number(preview)>0){
    previewFrame=requestAnimationFrame(()=>goToWork(false));
   }
  });
  const onScroll=contextSafe(()=>{if(window.scrollY>0&&!frozen&&intro.time()<duration)finishHome();});
  window.addEventListener('scroll',onScroll,{passive:true});
  if(document.readyState==='complete')ready();else window.addEventListener('load',ready,{once:true});
  const onResize=()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{if(disposed)return;const t=intro.time(),p=intro.paused();measure();intro.invalidate().time(t,true).paused(p);render();});};
  window.addEventListener('resize',onResize);
  const visibility=()=>{if(document.hidden)intro.pause();else if(!paused&&!frozen&&!reduce.matches&&intro.time()<duration)intro.resume();};
  document.addEventListener('visibilitychange',visibility);
  return()=>{disposed=true;cancelAnimationFrame(resizeFrame);cancelAnimationFrame(previewFrame);mm.revert();gsap.killTweensOf(root.querySelectorAll('*'));gsap.killTweensOf(homeButton);actions.current=null;window.removeEventListener('load',ready);window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onResize);document.removeEventListener('visibilitychange',visibility);};
 },{scope});
 const animateLetter=event=>{
      if(event.pointerType!=='mouse')return;
      wordmarkSound.current?.();
      if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
      const letter=event.currentTarget.querySelector('.wordmark-letter');
      if(letter.getAnimations().some(animation=>animation instanceof Animation && animation.effect?.getKeyframes().some(frame=>frame.transform)))return;
      letter.animate([
       {transform:'translateY(0)',easing:'cubic-bezier(.16,1,.3,1)'},
       {transform:'translateY(-10px)',offset:.4,easing:'cubic-bezier(.4,0,.6,1)'},
       {transform:'translateY(0)'}
      ],{duration:360});
     };
 return <div ref={scope} style={portfolioTypeStyles} className={'portfolio-story'+(work?' showing-work':'')}>
  {!work&&createPortal(<DotField/>,document.body)}
  {changingPage&&<div className="page-transition-loader" role="status" aria-label="Changing page"><span className="sr-only">Changing page</span><div className="preload-dots">{[0,1,2].map(index=><span key={index} aria-hidden="true" style={{animationDelay:`${-.3+index*.15}s`}}/>)}</div></div>}
  <a className="portfolio-skip" href="#home-stage" onClick={event=>{event.preventDefault();actions.current?.home()}}>Skip to content</a>
  <div className="portfolio-header"><TopNav inlineMobile brandContent={<span className="portfolio-brand-text">ivorychien</span>} brandLinkProps={{onPointerEnter:moveHomeHint,onPointerMove:moveHomeHint,onPointerLeave:hideHomeHint}} homeHref="#home" onHome={event=>{event.preventDefault();hideHomeHint();actions.current?.home()}} onNavigate={(item,event)=>{event.preventDefault();if(item.href==='#work'){hideWorkHint();actions.current?.work();}else actions.current?.home();}} items={[{label:'Work',href:'#work',current:!!work,linkProps:{onPointerEnter:moveWorkHint,onPointerMove:moveWorkHint,onPointerLeave:hideWorkHint}},{label:'Resume',allowDisabledHover:true,linkProps:{'data-resume-link':true,title:undefined,onPointerEnter:moveResumeHint,onPointerMove:moveResumeHint,onPointerLeave:hideResumeHint}}]}/></div>
  {introReady&&<button type="button" className="home-brand-role" aria-haspopup="dialog" aria-controls="about-drawer" onPointerEnter={moveAboutHint} onPointerMove={moveAboutHint} onPointerLeave={hideAboutHint} onClick={()=>{hideAboutHint();aboutDialog.current.showModal();smoother.current?.paused(true);}}><HoverText>Product Designer</HoverText></button>}
  <AboutDrawer dialogRef={aboutDialog} onClose={()=>smoother.current?.paused(Boolean(work))}/>
  {introReady&&createPortal(<span ref={homeHint} className="about-cursor-hint home-cursor-hint" aria-hidden="true">home</span>,document.body)}
  {introReady&&createPortal(<span ref={workHint} className="about-cursor-hint work-cursor-hint" aria-hidden="true">view all work</span>,document.body)}
  {introReady&&createPortal(<span ref={resumeHint} className="about-cursor-hint resume-cursor-hint" aria-hidden="true">PDF format</span>,document.body)}
  {introReady&&createPortal(<span ref={aboutHint} className="about-cursor-hint about-trigger-hint" aria-hidden="true">about me</span>,document.body)}
  {introReady&&heroInView&&!work&&<div className="portfolio-hero-controls" role="group" aria-label="Hero preferences">
   <PortfolioFooter theme={theme} onThemeChange={changeTheme} muted={muted} onToggleSound={toggleMute}/>
   <PortfolioLanguage/>
  </div>}
  <div ref={smoothWrapper} id="smooth-wrapper">
  <main ref={smoothContent} id="story-stage" aria-hidden={!!work} inert={!!work || undefined}>
   <div id="home-scroll"><section id="home-stage" aria-label="Ivory Chien — home" tabIndex="-1">
    {introReady&&<HomeIntro/>}
    <div id="wordmark-wrap">
     <PortfolioWordmark animated onLetterEnter={animateLetter} theme={theme}/>
     {WORDMARK_DOTS.map(dot=><button key={dot.id} className="wordmark-ball-trigger" data-dot={dot.id} type="button" disabled={!introReady} aria-label={'Bounce the '+dot.label+' orange ball'} onClick={()=>actions.current?.bounce(dot.id)}/>)}
    </div>
   </section>
   </div>
   <section id="work" className="selected-work-section" aria-labelledby="selected-work-title">
    <h2 id="selected-work-title" tabIndex="-1">Selected Work</h2>
    <SelectedWork onOpen={page=>actions.current?.work(page)} cursorRef={workCursor}
     onPointerMove={event=>moveCursorHint(event,workCursor.current)} onPointerLeave={()=>hideCursorHint(workCursor.current)}/>
   </section>
   <footer className="portfolio-contact-footer">
    <div className="portfolio-contact-links" onPointerMove={moveFooterHint} onPointerLeave={()=>hideCursorHint(footerHint.current)}>
     <a href="mailto:heyivorychien@gmail.com" data-footer-hint="let's work together"><HoverText>heyivorychien@gmail.com</HoverText></a>
     <nav aria-label="Contact and profiles">
      <span aria-disabled="true" data-footer-hint="let's connect">LinkedIn</span>
      <span aria-disabled="true" data-footer-hint="life outside design">Instagram</span>
      <a href="https://github.com/heyivorychien" data-footer-hint="see what I’m building"><HoverText>GitHub</HoverText></a>
      <span aria-disabled="true" data-footer-hint="PDF format">Resume</span>
     </nav>
     {createPortal(<span ref={footerHint} className="about-cursor-hint footer-link-hint" aria-hidden="true"/>,document.body)}
    </div>
    <PortfolioWordmark theme={theme}/>
    <div className="portfolio-footer-bottom">
     {!work&&<PortfolioFooter theme={theme} onThemeChange={changeTheme} muted={muted} onToggleSound={toggleMute}/>}
     <PortfolioLanguage/>
    </div>
   </footer>
  </main>
  </div>
  {work&&<PortfolioFooter theme={theme} onThemeChange={changeTheme} muted={muted} onToggleSound={toggleMute}/>}
  {work&&<section id="work-view" aria-labelledby="work-title">
   <DotField/>
   <WeWaveCaseStudy onBack={()=>setWork(false)}/>
  </section>}
 </div>;
}
