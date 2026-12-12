import React from 'react';

export default function LiquidDotFilter({id,blur,color="var(--accent)"}){
 return <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
  <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft"/>
  <feColorMatrix in="soft" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="merged"/>
  <feFlood floodColor={color} result="accent"/>
  <feComposite in="accent" in2="merged" operator="in"/>
 </filter>;
}
