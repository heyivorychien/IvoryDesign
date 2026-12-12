import React from 'react';

export function AnimatedBorder() {
 return (
  <svg className="animated-card-border pointer-events-none absolute inset-0 size-full" aria-hidden="true" focusable="false">
   <rect className="animated-card-border-track" pathLength={100}/>
   <rect className="animated-card-border-trace" pathLength={100}/>
  </svg>
 );
}
