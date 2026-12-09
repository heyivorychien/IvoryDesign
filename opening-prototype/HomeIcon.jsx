import React from 'react';
import {createPortal} from 'react-dom';

// Native centerline SVGs: 1.5px strokes remain constant at every display size.
// The three portraits follow the supplied front / left / right icon references.
function Front({happy}){return <g>
 <path d="M10 41C5 41 4 36 7 32C3 28 7 24 7 20C7 11 13 5 21 6C27 0 33 5 36 10C42 13 43 18 43 22C49 27 45 31 45 34C49 39 45 43 41 42"/>
 <path d="M17 17C15 21 15 26 17 29C19 33 22 35 25 36V40M33 40V36C38 34 40 30 40 23C34 22 30 18 29 13M22 10C17 10 17 17 13 21M26 12C23 15 24 18 26 19M15 22C9 20 9 28 16 28M40 22C46 21 47 28 40 28"/>
 <path d="M8 53L11 44Q15 39 24 39Q28 43 34 39Q41 40 44 47L46 53ZM18 45L16 53M37 45L39 53"/>
 <path className="icon-stripe" d="M11 44Q27 48 42 44L44 48Q26 51 10 48Z"/>
 {happy?<path d="M20 25Q22 22 24 25M30 25Q32 22 34 25M25 30Q29 34 33 30"/>:<><circle className="icon-eye" cx="22" cy="25" r=".7"/><circle className="icon-eye" cx="32" cy="25" r=".7"/><path d="M25 30Q29 33 33 30"/></>}
</g>;}
function Profile({happy}){return <g>
 <path d="M16 14C12 16 11 20 12 25L10 27L13 29C13 34 17 36 24 36V40M29 33C36 35 40 27 35 25C32 23 30 25 28 26M18 14C21 8 30 9 34 12M27 12C23 16 26 22 31 24"/>
 <path d="M12 23C7 21 8 16 11 12C14 8 18 7 23 7C28 2 37 7 40 12C43 16 41 20 45 24C49 28 44 33 45 36C48 42 42 46 35 44M29 33C27 37 30 39 33 41"/>
 <path d="M15 53C16 47 20 42 24 40Q28 42 33 40C37 42 39 47 40 53ZM24 45L22 53"/>
 <path className="icon-stripe" d="M18 45Q29 48 38 45L39 49Q27 51 16 49Z"/>
 {happy?<path d="M14 26Q16 23 18 26M13 31Q17 33 19 30"/>:<><circle className="icon-eye" cx="16" cy="26" r=".7"/><path d="M14 31Q17 33 19 31"/></>}
</g>;}
export default function HomeIcon({onHome}){return createPortal(<button className="home-symbol" onClick={onHome} aria-label="Back to home" type="button">
 {['default','hover'].map(state=><svg key={state} id={'icon_'+state} viewBox="0 0 162 56" width="162" height="56" fill="none" stroke="#242422" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <Front happy={state==='hover'}/><g transform="translate(55 0)"><Profile happy={state==='hover'}/></g><g transform="translate(162 0) scale(-1 1)"><Profile happy={state==='hover'}/></g>
 </svg>)}
 <span className="home-tooltip">back to home</span>
 </button>,document.body);}
