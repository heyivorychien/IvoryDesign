import React,{useId} from 'react';

export function JellyAvatar({preload=false}){
 const id=useId();
 const body=id+'-body',rim=id+'-rim',glint=id+'-glint';
 return <g id={preload?'preload-avatar':undefined}>
  <defs>
   <radialGradient id={body} cx="37%" cy="29%" r="72%">
    <stop stopColor="#FFB987" stopOpacity=".28"/>
    <stop offset=".5" stopColor="#FF8050" stopOpacity=".42"/>
    <stop offset=".81" stopColor="#FF3500" stopOpacity=".68"/>
    <stop offset=".96" stopColor="#CA2700" stopOpacity=".84"/>
    <stop offset="1" stopColor="#FF6735" stopOpacity=".88"/>
   </radialGradient>
   <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
    <stop stopColor="#FFF4E3" stopOpacity=".86"/>
    <stop offset=".45" stopColor="#FF3500" stopOpacity=".15"/>
    <stop offset="1" stopColor="#FFB07D" stopOpacity=".85"/>
   </linearGradient>
   <radialGradient id={glint}>
    <stop stopColor="#FFF9F1" stopOpacity=".95"/>
    <stop offset="1" stopColor="#FFF9F1" stopOpacity="0"/>
   </radialGradient>
  </defs>
  <circle r="51" fill={`url(#${body})`}/>
  <circle r="48.5" fill="none" stroke={`url(#${rim})`} strokeWidth="2.5"/>
  <path d="M-37-22C-29-37-12-43 4-42" fill="none" stroke="#FFF8EF" strokeWidth="4" strokeLinecap="round" opacity=".76"/>
  <ellipse cx="30" cy="25" rx="12" ry="8" fill={`url(#${glint})`} transform="rotate(-35 30 25)"/>
  <g className="mascot-eyes" id={preload?'preload-avatar-eyes':undefined}>
   {[-15,15].map(x=><ellipse key={x} cx={x} cy="-1" rx="7" ry="9" fill="#201417"/>)}
  </g>
 </g>;
}


export default function PreloadAvatar({radius}){
 return <g transform={`scale(${radius/52})`}><JellyAvatar preload/></g>;
}
