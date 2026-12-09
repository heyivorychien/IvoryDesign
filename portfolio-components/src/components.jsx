import React, {useEffect, useId, useRef, useState} from 'react';
import logoDefault from './assets/logo-default.svg';
import logoHover from './assets/logo-hover.svg';
import VariableFontHoverByRandomLetter from './components/fancy/text/variable-font-hover-by-random-letter';
import {ArrowRight} from 'pulsoicon-react/icons/arrow-right';
import {Copy} from 'pulsoicon-react/icons/copy';
import {ArrowBendRightDown} from 'pulsoicon-react/icons/arrow-bend-right-down';
import {ArrowDown} from 'pulsoicon-react/icons/arrow-down';
import {ArrowUpRight} from 'pulsoicon-react/icons/arrow-up-right';
import {Moon} from 'pulsoicon-react/icons/moon';
import {Sun} from 'pulsoicon-react/icons/sun';
import {Menu} from 'pulsoicon-react/icons/menu';
import {X} from 'pulsoicon-react/icons/x';
import {Eye} from 'pulsoicon-react/icons/eye';
import {Check} from 'pulsoicon-react/icons/check';
const cx=(...classes)=>classes.filter(Boolean).join(' ');
const iconComponents={bendRightDown:ArrowBendRightDown,copy:Copy,eye:Eye,down:ArrowDown,arrow:ArrowRight,external:ArrowUpRight,moon:Moon,sun:Sun,menu:Menu,close:X,check:Check};
export function Icon({name='arrow',className='',size=20,strokeWidth=1.5,animated=true,autoAnimated=true,...props}) {
 const Glyph=iconComponents[name]||ArrowRight;
 return <Glyph size={size} strokeWidth={strokeWidth} absoluteStrokeWidth animated={animated} autoAnimated={autoAnimated} {...props} aria-hidden="true" focusable="false" className={cx('shrink-0',className)}/>;
}
export function HoverText({children,disabled=false,allowDisabledHover=false}) {
 const text=typeof children==='string'?children:null;
 const root=useRef(null);
 const [active,setActive]=useState(false);
 const [reduced,setReduced]=useState(false);
 useEffect(()=>{
  const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>{setReduced(mq.matches);if(mq.matches)setActive(false);};
  sync();mq.addEventListener('change',sync);
  return()=>mq.removeEventListener('change',sync);
 },[]);
 useEffect(()=>{
  setActive(false);
  if(text===null)return;
  const control=root.current?.closest('button,a,[role=link]');
  if(!control)return;
  const start=(event)=>{
   if(disabled||control.matches(':disabled,[aria-busy="true"]')||event.pointerType==='touch')return;
   if(control.matches('[aria-disabled="true"]')&&!(allowDisabledHover&&event.type==='pointerenter'))return;
   setActive(true);
  };
  const stop=()=>setActive(false);
  control.addEventListener('pointerenter',start);control.addEventListener('focusin',start);
  control.addEventListener('pointerleave',stop);control.addEventListener('focusout',stop);
  return()=>{control.removeEventListener('pointerenter',start);control.removeEventListener('focusin',start);control.removeEventListener('pointerleave',stop);control.removeEventListener('focusout',stop);};
 },[text,disabled,allowDisabledHover]);
 if(text===null)return children;
 return <span ref={root} className="variable-label"><span className="sr-only">{text}</span><span aria-hidden="true" className="variable-label-measure">{text}</span><span aria-hidden="true" className="variable-label-display"><VariableFontHoverByRandomLetter label={text} fromFontVariationSettings="'wght' 500" toFontVariationSettings="'wght' 700" initial="initial" animate={active&&!disabled&&!reduced?'hover':'initial'} whileHover={undefined} transition={reduced?{duration:0}:{type:'spring',duration:.3,bounce:0}} staggerDuration={reduced?0:Math.min(.015,.18/Math.max(1,text.length))} className="variable-label-letters" /></span></span>;
}
export function Button({children,variant='primary',icon,shift=true,loading=false,disabled=false,className='',type='button',...props}) {
 return <button {...props} type={type} disabled={disabled||loading} aria-busy={loading||undefined} data-variant={variant} className={cx('ivory-button relative inline-flex min-h-12 items-center justify-center gap-2 rounded-[999px] px-6 font-medium',className)}><span className="button-label"><HoverText disabled={disabled||loading}>{loading?'Loading…':children}</HoverText></span>{loading?<span className="loading-indicator" aria-hidden="true"/>:icon&&<span className="button-icon" aria-hidden="true">{icon}</span>}</button>;
}
export function RadioGroup({legend,description,options,value,onChange,name,disabled=false,className=''}) {
 const uid=useId(),groupName=name||uid;
 return <fieldset className={cx('min-w-0',className)} disabled={disabled} aria-describedby={description?uid+'-help':undefined}><legend className="mb-2 text-[22px] leading-7 font-medium tracking-[-.01em]">{legend}</legend>{description&&<p id={uid+'-help'} className="mb-6 text-[15px] leading-6 text-muted">{description}</p>}<div className="grid gap-4">{options.map(option=>{const id=uid+'-'+option.value;return <label key={option.value} className="radio-option relative block cursor-pointer" data-disabled={disabled||option.disabled||undefined}><input className="peer sr-only" type="radio" name={groupName} value={option.value} checked={value===option.value} onChange={()=>onChange(option.value)} disabled={option.disabled} aria-describedby={id+'-subtitle'}/><span className="radio-surface flex min-h-24 items-center gap-4 rounded-xl border p-6 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-focus"><span className="flex min-w-0 flex-1 flex-col gap-2"><span className="text-[15px] leading-6 font-medium">{option.title}</span><span id={id+'-subtitle'} className="text-[13px] leading-5 text-muted">{option.subtitle}</span></span><span className="radio-circle flex size-6 shrink-0 items-center justify-center rounded-full border-2" aria-hidden="true"><span className="radio-dot size-3 rounded-full bg-primary"/></span></span></label>})}</div></fieldset>;
}
export function TextLink({children,href,icon,decoration='underline',inline=false,className='',...props}) {
 return <a {...props} href={href} data-decoration={decoration} className={cx('ivory-link items-center gap-2 rounded-lg font-medium',inline?'inline-link inline':'inline-flex min-h-12 px-2',className)}><HoverText>{children}</HoverText>{icon&&<span aria-hidden="true" className={inline?'inline-block align-middle ml-2':'inline-flex'}>{icon}</span>}</a>;
}
export function ThemeToggle({theme,onThemeChange}) {return <button type="button" className="icon-control theme-toggle flex size-12 shrink-0 items-center justify-center rounded-full" aria-label="Dark mode" aria-pressed={theme==='dark'} onClick={()=>onThemeChange(theme==='dark'?'light':'dark')}><Icon name={theme==='dark'?'sun':'moon'} size={48} strokeWidth={2}/></button>}
export function TopNav({brand='Ivory Chien',homeHref='/',items,theme,onThemeChange,onNavigate,onHome,brandContent,brandLinkProps,inlineMobile=false,className=''}) {
 const [open,setOpen]=useState(false),uid=useId(),toggleRef=useRef(null);
 useEffect(()=>{const mq=window.matchMedia('(min-width: 768px)');const close=()=>setOpen(false);mq.addEventListener('change',close);return()=>mq.removeEventListener('change',close)},[]);
 function escape(e){if(e.key==='Escape'&&open){setOpen(false);toggleRef.current?.focus()}}
 function navItem(item,mobile=false){
  const content=<HoverText allowDisabledHover={item.allowDisabledHover}>{item.label}</HoverText>;
  const props={className:'nav-link'+(mobile?' nav-link-mobile':''),'aria-current':item.current?'page':undefined};
  return item.href?<a key={item.label} {...item.linkProps} {...props} href={item.href} onClick={event=>{onNavigate?.(item,event);setOpen(false)}}>{content}</a>:<span key={item.label} title="Profile link not added yet" {...item.linkProps} {...props} role="link" aria-disabled="true" tabIndex={0}>{content}</span>;
 }
 return <header className={cx('top-nav py-4',className)} onKeyDown={escape}><div className="flex min-h-16 items-center justify-between gap-4"><a {...brandLinkProps} href={homeHref} className="brand brand-logo" onClick={onHome} aria-label={brand+' home'}>{brandContent??<><img src={logoDefault} width="52" height="62" alt="" className="logo-default"/><img src={logoHover} width="52" height="62" alt="" className="logo-hover"/></>}</a><div className="nav-capsules"><nav aria-label="Main" className={cx(inlineMobile?'flex':'hidden md:flex','items-center')}>{items.map(item=>navItem(item))}</nav>{onThemeChange&&<ThemeToggle theme={theme} onThemeChange={onThemeChange}/>}{!inlineMobile&&<button ref={toggleRef} type="button" aria-expanded={open} aria-controls={uid} aria-label={open?'Close navigation':'Open navigation'} onClick={()=>setOpen(!open)} className="icon-control nav-menu-toggle md:hidden"><Icon name={open?'close':'menu'}/></button>}</div></div>{!inlineMobile&&<nav id={uid} aria-label="Mobile" hidden={!open} className="mobile-nav md:hidden mt-4">{items.map(item=>navItem(item,true))}</nav>}</header>;
}
export function TableOfContents({items,activeId}) {return <nav aria-label="On this page" className="grid gap-2"><p className="mb-2 text-[13px] leading-5 text-muted">On this page</p>{items.map(item=><a key={item.id} href={'#'+item.id} aria-current={item.id===activeId?'location':undefined} className="toc-link flex min-h-12 items-center gap-2 rounded-lg px-4 text-[15px] leading-6"><span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-primary"/><HoverText>{item.label}</HoverText></a>)}</nav>}
