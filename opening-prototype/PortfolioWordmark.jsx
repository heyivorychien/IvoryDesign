import React from 'react';
import LiquidDotFilter from './LiquidDotFilter';

export const WORDMARK_WIDTH=1402;
export const WORDMARK_HEIGHT=308.214;
export const STACKED_WORDMARK_WIDTH=772;
export const SECOND_LINE_X=-630.65;
export const SECOND_LINE_Y=318;
export const STACKED_WORDMARK_HEIGHT=SECOND_LINE_Y+248.52;

export const WORDMARK_DOTS=[
 {id:'wordmark-dot-first',x:17.033,y:17.52,label:'first i',file:'i-first',left:0,width:34.066,height:243.33},
 {id:'wordmark-dot-second',x:1002.573,y:17.52,label:'second i',file:'i-dot',left:985.54,width:34.066,height:35.039},
 {id:'wordmark-period',x:1385,y:227,label:'period'},
];

const firstLine=[
 ['i-first',0,0,34.066,243.33],
 ['v',39.95,61.64,161.895,181.686],
 ['o',192.97,56.45,185.579,192.068],
 ['r',388.23,56.45,91.492,186.877],
 ['y',477.62,61.64,161.895,246.574],
];
const secondLine=[
 ['c',630.65,56.45,178.117,192.068],
 ['h',818.96,0,151.838,243.33],
 ['i-second',985.54,0,34.066,243.33],
 ['e',1028.08,56.45,176.333,192.068],
 ['n',1214.16,56.45,151.838,186.877],
];

const source=file=>import.meta.env.BASE_URL+'assets/wordmark/'+file+'.svg';

export default function PortfolioWordmark({animated=false,onLetterEnter,theme}){
 const letters=entries=>entries.map(([file,x,y,width,height])=>{
  const letter=<image className="wordmark-letter" href={source(theme==='dark'?file+'-white':file)} x={x} y={y} width={width} height={height} data-letter={file}/>;
  return <g key={file} className="wordmark-letter-target" onPointerEnter={onLetterEnter}>
   <rect className="wordmark-letter-hit" x={x} y={file==='i-first'||file==='i-second'?y+61.64:y} width={width} height={file==='i-first'||file==='i-second'?height-61.64:height}/>
   {letter}
  </g>;
 });
 const dots=line=>WORDMARK_DOTS.slice(0,2).filter((_,index)=>index===line).map(dot=><image key={dot.id}
  id={animated?dot.id:undefined} className="portfolio-mark-dot" data-dot={dot.file} href={source(dot.file)}
  x={dot.left} y="0" width={dot.width} height={dot.height}/>);
 return <svg className="portfolio-mark-svg" viewBox={`0 0 ${WORDMARK_WIDTH} ${WORDMARK_HEIGHT}`}
  role={animated?'img':undefined} aria-label={animated?'Ivory Chien':undefined} aria-hidden={!animated||undefined}>
  {animated&&<defs>
   <filter id="wordmark-hover-accent">
    <feFlood floodColor="var(--accent)" result="accent"/>
    <feComposite in="accent" in2="SourceAlpha" operator="in"/>
   </filter>
   <LiquidDotFilter id="wordmark-dot-merge" blur={5}/>
  </defs>}
  <g id={animated?'wordmark-ivory':undefined}>{letters(firstLine)}{dots(0)}</g>
  <g id={animated?'wordmark-chien':undefined}>{letters(secondLine)}{dots(1)}
   <circle id={animated?WORDMARK_DOTS[2].id:undefined} className="portfolio-mark-period" cx={WORDMARK_DOTS[2].x} cy={WORDMARK_DOTS[2].y} r="16" fill="var(--accent)"/>
  </g>
  {animated&&<g className="portfolio-dot-entrance" filter="url(#wordmark-dot-merge)" fill="var(--accent)" pointerEvents="none">
   <ellipse rx="17" ry="17"/>
   <circle className="portfolio-dot-split-origin" r="17"/>
  </g>}
 </svg>;
}
