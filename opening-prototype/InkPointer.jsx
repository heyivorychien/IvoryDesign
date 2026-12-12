import React,{useEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import LiquidDotFilter from './LiquidDotFilter';

const RADII=[6,5,4,3];
const MAX_GAPS=[18,11,9,7];
const EASING=[.68,.39,.27,.2];
const LINK_TARGET='a[href],button:not(:disabled),[role="link"]:not([aria-disabled="true"])';
const NATIVE_TARGET='dialog,input,textarea,select,[contenteditable]:not([contenteditable="false"])';

function pillBridge(point,radius,pill){
 const below=pill.top>=point.y;
 const endX=Math.max(pill.left+13,Math.min(point.x,pill.right-13));
 const endY=below?pill.top+5:pill.bottom-5;
 const dx=endX-point.x,dy=endY-point.y;
 const distance=Math.hypot(dx,dy);
 if(distance<1||distance>48)return '';
 const nx=-dy/distance,ny=dx/distance;
 const edge=(fraction,width)=>`${point.x+dx*fraction+nx*width} ${point.y+dy*fraction+ny*width}`;
 const startWidth=radius*.86,endWidth=9,waist=Math.min(2.4,radius*.35);
 return `M ${edge(0,startWidth)}
  C ${edge(.18,startWidth)} ${edge(.27,waist)} ${edge(.49,waist)}
  C ${edge(.71,waist)} ${edge(.79,endWidth)} ${edge(1,endWidth)}
  L ${edge(1,-endWidth)}
  C ${edge(.79,-endWidth)} ${edge(.71,-waist)} ${edge(.49,-waist)}
  C ${edge(.27,-waist)} ${edge(.18,-startWidth)} ${edge(0,-startWidth)} Z`;
}

export default function InkPointer(){
 const overlay=useRef(null);
 useEffect(()=>{
  const svg=overlay.current;
  const dots=Array.from(svg.querySelectorAll('circle'));
  const bridge=svg.querySelector('.portfolio-cursor-bridge');
  const points=dots.map(()=>({x:0,y:0}));
  const motion=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  let frame=0,lastTime=0,x=0,y=0,radius=RADII[0],targetRadius=radius;
  let pill;
  const hide=()=>{
   delete svg.dataset.visible;
   bridge.removeAttribute('d');
   pill=undefined;
   cancelAnimationFrame(frame);
   frame=0;
   lastTime=0;
  };
  const draw=time=>{
   const delta=lastTime?Math.min((time-lastTime)/16.67,3):1;
   lastTime=time;
   let moving=false;
   radius+=(targetRadius-radius)*(1-Math.pow(.72,delta));
   points.forEach((point,index)=>{
    const lead=points[index-1]??{x,y};
    const ease=1-Math.pow(1-EASING[index],delta);
    point.x+=(lead.x-point.x)*ease;
    point.y+=(lead.y-point.y)*ease;
    const distance=Math.hypot(lead.x-point.x,lead.y-point.y);
    if(distance>MAX_GAPS[index]){
     const ratio=MAX_GAPS[index]/distance;
     point.x=lead.x+(point.x-lead.x)*ratio;
     point.y=lead.y+(point.y-lead.y)*ratio;
    }
    moving ||= Math.hypot(lead.x-point.x,lead.y-point.y)>.1;
    dots[index].setAttribute('cx',point.x);
    dots[index].setAttribute('cy',point.y);
   });
   dots[0].setAttribute('r',radius);
   bridge.setAttribute('d',pill?pillBridge(points[0],radius,pill):'');
   frame=moving||Math.abs(targetRadius-radius)>.05?requestAnimationFrame(draw):0;
   if(!frame)lastTime=0;
  };
  const move=event=>{
   const target=event.target;
   if(!motion.matches||event.pointerType!=='mouse'||!(target instanceof Element)||target.closest(NATIVE_TARGET)){
    hide();
    return;
   }
   x=event.clientX;
   y=event.clientY;
   targetRadius=target.closest(LINK_TARGET)?9:RADII[0];
   const hint=[...document.querySelectorAll(':is(.case-cursor,.about-cursor-hint)[data-visible="true"]')]
    .find(node=>getComputedStyle(node).visibility==='visible');
   pill=hint?.getBoundingClientRect();
   if(!svg.hasAttribute('data-visible')){
    points.forEach(point=>{point.x=x;point.y=y;});
    svg.dataset.visible='true';
   }
   if(!frame)frame=requestAnimationFrame(draw);
  };
  document.addEventListener('pointermove',move,{passive:true});
  document.documentElement.addEventListener('pointerleave',hide);
  window.addEventListener('blur',hide);
  motion.addEventListener('change',hide);
  return()=>{
   hide();
   document.removeEventListener('pointermove',move);
   document.documentElement.removeEventListener('pointerleave',hide);
   window.removeEventListener('blur',hide);
   motion.removeEventListener('change',hide);
  };
 },[]);

 return createPortal(<svg ref={overlay} className="portfolio-ink-pointer" aria-hidden="true" focusable="false">
  <defs><LiquidDotFilter id="ivory-pointer-merge" blur={2.6}/></defs>
  <path className="portfolio-cursor-bridge" fill="var(--accent)"/>
  <g filter="url(#ivory-pointer-merge)">
   {RADII.map((radius,index)=><circle key={index} r={radius} fill="var(--accent)"/>)}
  </g>
 </svg>,document.body);
}
