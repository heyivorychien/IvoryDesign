'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const cloudTweens=cloudElements.map((el,i)=>{
 const t=gsap.fromTo(el,{x:830},{x:-140,duration:60+Math.floor(i/2)*4,repeat:-1,ease:'none',paused:true});
 t.progress((830-Number(el.getAttribute('data-start-x')))/970);
 return t;
});
const introBalloon=$('#balloon-intro'),idle=$('#balloon-idle'),pointer=$('#balloon-pointer'),press=$('#balloon-press');
[idle,pointer,press,introBalloon].forEach(el=>gsap.set(el,{svgOrigin:'434.5 815'}));
const idleTween=gsap.to(idle,{rotation:1.4,scale:1.008,duration:2.8,repeat:-1,yoyo:true,ease:'sine.inOut',paused:true});
let hidden=false,cloudOn=true,idleOn=true,hovered=false,transportPaused=false;
function loops(){const allowed=!hidden&&!document.hidden&&!reduced.matches&&!transportPaused;cloudTweens.forEach(t=>allowed&&cloudOn?t.resume():t.pause());if(allowed&&idleOn&&timeline.time()>=3.6&&!window.scrollStoryActive)idleTween.resume();else idleTween.pause();}
function render(){updateDoors();const t=timeline.time();$('#scrubber').value=t;$('#time').textContent=`${t.toFixed(2)} / 3.60s`;$('#state').textContent=t>=3.6?'Interactive idle':t<1.9?'Opening window':'Hello, Ivory';if(t<3.6)idleTween.pause();}
const timeline=gsap.timeline({paused:true,onUpdate:render,onComplete:()=>{loops();}});
// One uninterrupted acceleration/deceleration: rigid leaves slide apart
// from the centre and disappear behind the stationary frame, like a lift.
timeline.fromTo('#composition',{opacity:0},{opacity:1,duration:.45,ease:'power2.out'},0);
timeline.fromTo(doorMotion,{open:0},{open:1,duration:1,ease:'power2.inOut',onUpdate:updateDoors},.45);
// Begin the cloud reveal at the explicitly requested 0.84-second mark.
timeline.fromTo('#clouds',{opacity:0},{opacity:1,duration:1.2,ease:'sine.inOut'},.84);
// Exact original character paths, isolated from the stationary window.
// Short local pose handoffs preserve her identity without redrawing the face.
timeline.fromTo(characterPoses[0],{y:85,opacity:0},{y:0,opacity:1,duration:.45,ease:'power2.out'},1.45);
timeline.to(characterPoses[0],{opacity:0,duration:.07},1.9);
timeline.fromTo(characterPoses[1],{y:58,opacity:0},{y:0,opacity:1,duration:.45,ease:'power2.out'},1.9);
timeline.fromTo(introBalloon,{y:58},{y:0,duration:.45,ease:'power2.out'},1.9);
timeline.fromTo(introBalloon,{opacity:0,rotation:-3,scale:.97,x:0},{opacity:1,rotation:0,scale:1,x:0,duration:.75,ease:'power2.out'},1.9);
timeline.to(characterPoses[1],{opacity:0,duration:.07},2.65).fromTo(characterPoses[2],{opacity:0},{opacity:1,duration:.07},2.65);
// The last Figma pose releases the string; retain the requested held-balloon
// ending by moving its attachment to the raised hand during the pose handoff.
timeline.to(introBalloon,{x:-23.5,y:-115,rotation:0,duration:.07,ease:'power2.inOut'},2.65);
timeline.to(introBalloon,{rotation:0,duration:.6},3);
function final(){transportPaused=false;timeline.pause(3.6);gsap.set(introBalloon,{opacity:1,rotation:0,scale:1,x:-23.5,y:-115});$('#pause').textContent='Pause';render();loops();}
$('#replay').onclick=()=>{window.resetScrollStory?.();transportPaused=false;gsap.set(idle,{rotation:0,scale:1});idleTween.pause(0);timeline.restart();$('#pause').textContent='Pause';loops();};
$('#pause').onclick=()=>{transportPaused=!transportPaused;timeline.paused(transportPaused);$('#pause').textContent=transportPaused?'Resume':'Pause';loops();};
$('#skip').onclick=()=>{final();if(!reduced.matches&&idleOn&&!hidden)idleTween.resume();};
$('#scrubber').oninput=e=>{transportPaused=true;timeline.pause().time(+e.target.value);$('#pause').textContent='Resume';loops();};
$('#cloud-toggle').onchange=e=>{cloudOn=e.target.checked;loops();};$('#idle-toggle').onchange=e=>{idleOn=e.target.checked;loops();if(!idleOn)gsap.to(idle,{rotation:0,scale:1,duration:.4});};
function response(over){hovered=over;if(reduced.matches)return;gsap.to(pointer,{rotation:over?-1:0,scale:over?1.03:1,duration:.45,ease:'power2.out',overwrite:true});}
$('#balloon-hit').addEventListener('pointerenter',()=>response(true));$('#balloon-hit').addEventListener('pointerleave',()=>response(false));$('#balloon-hit').addEventListener('pointermove',e=>{if(reduced.matches)return;const r=e.currentTarget.getBoundingClientRect();gsap.to(pointer,{rotation:((e.clientX-r.left)/r.width-.5)*3,duration:.5,overwrite:'auto'});});
function tap(){if(reduced.matches)return;gsap.timeline().to(press,{scale:.97,duration:.12,overwrite:true}).to(press,{scale:1,duration:.35,ease:'power2.out'});}
$('#balloon-hit').onclick=tap;$('#balloon-hit').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap();}};
new IntersectionObserver(([entry])=>{hidden=!entry.isIntersecting;loops();}).observe($('#art'));document.addEventListener('visibilitychange',loops);reduced.addEventListener('change',()=>{if(reduced.matches)final();loops();});
const seek=Number(new URLSearchParams(location.search).get('t'));
if(reduced.matches)final();else if(new URLSearchParams(location.search).has('t')&&Number.isFinite(seek)){transportPaused=true;timeline.pause().time(Math.max(0,Math.min(3.6,seek)));$('#pause').textContent='Resume';render();}else{timeline.play(0);loops();}
window.__ready=true;
window.prototype={timeline,cloudTweens,idleTween,final};
window.addEventListener('pagehide',()=>{timeline.kill();idleTween.kill();cloudTweens.forEach(t=>t.kill());gsap.killTweensOf([pointer,press]);},{once:true});
