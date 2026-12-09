import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {FIGMA_VECTORS} from './vectors';
gsap.registerPlugin(ScrollTrigger);
export function initializeAnimation(root){
const listeners=[];
const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);listeners.push(()=>target.removeEventListener(type,fn,options));};

// Original Figma vectors become real SVG paths; no raster frame animation.
const NS='http://www.w3.org/2000/svg';
const $=s=>root.querySelector(s);
function node(tag,attrs,parent){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);parent?.append(el);return el;}
const art=$('#composition'),defs=$('#art defs');
const paper='#F6F6F4';
const ink={fill:paper,stroke:'#010100','stroke-width':7,'stroke-linejoin':'round','stroke-linecap':'round'};
const frame=node('g',{...ink,id:'window-frame'},art);
node('path',{d:'M274 1054V220H850V1054 M304 1054V254H820V1054 M344 1030V290H786V1030',fill:'none'},frame);
node('path',{d:'M304 254L344 290 M820 254L786 290 M304 1054L344 1030 M820 1054L786 1030',fill:'none'},frame);
node('path',{d:'M344 1030H786',...ink,fill:'none','data-part':'interior-sill-edge'},art);
const sky=node('g',{'clip-path':'url(#sky)',id:'clouds',opacity:0},art);
const cloudElements=[];
// Two clouds per separated sky lane. Shared speed within each lane keeps
// their spacing fixed for the entire loop, so clouds never overlap.
const cloudLayout=[
 [365,330,.55],[620,330,.65],
 [410,400,.50],[660,400,.55],
 [365,470,.60],[610,470,.50],
 [420,540,.55],[670,540,.50],
 [365,610,.50],[610,610,.60]
];
const cloudShape='M0 32C-10 10 12-6 30 5C38-13 65-14 78 3C103-11 125 9 115 30C112 45 89 48 77 37C61 50 40 49 29 38C15 48 1 46 0 32Z';
for(const [x,y,size] of cloudLayout){
 const row=node('g',{transform:`translate(0 ${y})`},sky);
 const mover=node('g',{'data-start-x':x},row);
 // Resize the path coordinates, not its group: stroke remains exactly 7.
 const shape=cloudShape.replace(/-?\d+(?:\.\d+)?/g,n=>(Number(n)*size).toFixed(3));
 node('path',{d:shape,fill:paper,stroke:ink.stroke,'stroke-width':ink['stroke-width'],'stroke-linecap':'round','stroke-linejoin':'round'},mover);
 cloudElements.push(mover);
}
const personClip=node('clipPath',{id:'person-area'},defs);node('rect',{x:-100000,y:-100000,width:200000,height:101030},personClip);
const characterClip=node('g',{'clip-path':'url(#person-area)'},art);
// Keep only the actual character silhouette from each compound export.
// The source's window/sill contours must never move with the character.
function characterMask(index,i){
 const contours=FIGMA_VECTORS[index].match(/M[^M]*/g),boundary=contours[9];
 let outline;
 if(i===0){
  const begin='H395.063',end='L712.937 1023';
  outline='M395.063 1022'+boundary.slice(boundary.indexOf(begin)+begin.length,boundary.indexOf(end)+end.length)+'Z';
 }else if(i===1){
  const begin='C296.66',end='V807.513';
  outline='M297 806.513'+boundary.slice(boundary.indexOf(begin),boundary.indexOf(end)+end.length)+'Z';
 }else{
  const begin='L315.454 806.877',end='L542.41 807.377';
  outline='M315.454 806.877'+boundary.slice(boundary.indexOf(begin)+begin.length,boundary.indexOf(end)+end.length)+'Z';
 }
 const id=`character-silhouette-${i}`;
 const mask=node('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:1127,height:1396},defs);
 node('path',{d:outline,fill:'white',stroke:'white','stroke-width':8,'stroke-linejoin':'round'},mask);
 // Preserve the chin and individual finger contours extending below the body.
 const details=i===0?[32,44]:[50];
 for(const c of details)node('path',{d:contours[c],fill:'white',stroke:'white','stroke-width':14,'stroke-linejoin':'round'},mask);
 return {id,contours};
}
const characterPoses=[3,4,5].map((index,i)=>{
 const g=node('g',{id:`character-${i+4}`,opacity:0,'data-figma-node':`430:${17817+index*2}`},characterClip);
 const offsets=[[0,0],[161.5,215.48687744140625],[162,215.623291015625]];
 const [x,y]=offsets[i],{id,contours}=characterMask(index,i);
 // Paper backing belongs to the isolated character silhouette. The fixed
 // bottom frame line remains visible in the sky, but not through her body.
 const backing=node('g',{transform:`translate(${x} ${y})`},g);
 for(const shape of document.getElementById(id).children){
  const copy=shape.cloneNode(true);copy.setAttribute('fill',paper);copy.setAttribute('stroke',paper);backing.append(copy);
 }
 node('path',{d:FIGMA_VECTORS[index],fill:'#010100','fill-rule':'evenodd',transform:`translate(${x} ${y})`,mask:`url(#${id})`},g);
 return g;
});
// Both leaves fit the exact inner opening. All frame, leaf and panel lines
// share the same stroke instead of scaling filled outlines to a new height.
const opening={x:344,y:290,width:442,height:740};
const openingClip=node('clipPath',{id:'sliding-opening'},defs);
node('rect',opening,openingClip);
const tracks=node('g',{'clip-path':'url(#sliding-opening)'},art);
const doorMotion={open:0};
const doorParts=[1,-1].map((side,i)=>{
 const width=opening.width/2,x=opening.x+i*width;
 const leaf=node('g',{'data-part':i===0?'left-shutter':'right-shutter',...ink},tracks);
 node('rect',{x,y:opening.y,width,height:opening.height},leaf);
 // @1's paired rectangular panel details, with one consistent 7-unit stroke.
 for(const y of [348,700]){
  node('rect',{x:x+50,y,width:123,height:282,fill:'none'},leaf);
  node('rect',{x:x+68,y:y+19,width:87,height:244,fill:'none'},leaf);
 }
 return {side,leaf};
});
function updateDoors(){
 for(const {side,leaf} of doorParts)leaf.setAttribute('transform',`translate(${-side*(opening.width/2+7)*doorMotion.open} 0)`);
}
updateDoors();
// Foreground jambs stay visible even when a sliding leaf passes underneath.
node('path',{d:'M304 254V1054 M344 290V1030 M786 290V1030 M820 254V1054 M344 290H786',...ink,fill:'none','data-part':'foreground-jambs'},art);
// Preserve the window's original sill outline and horizontal edge.
node('path',{d:'M274 1054H850L893 1080L881 1117H245L232 1080Z M232 1080H893',...ink},art);


for(const child of [...art.children])if(child!==frame&&child!==sky&&child!==characterClip&&child.getAttribute('data-part')!=='interior-sill-edge')frame.append(child);
const armRegion='M280 450H520V800L504.419 831.5L486.966 975.854H280Z';
const armCut=node('clipPath',{id:'arm-region'},defs);node('path',{d:armRegion},armCut);
const handRegion='M589 1045C585 1028 596 1009 611 999C633 987 658 994 671 1017L677 1034L665 1045Z';
const handCut=node('clipPath',{id:'left-hand-region'},defs);node('path',{d:handRegion},handCut);
const bodyCut=node('clipPath',{id:'body-region'},defs);
node('path',{d:'M-100000 -100000H100000V100000H-100000Z '+armRegion+' '+handRegion,'clip-rule':'evenodd'},bodyCut);
characterPoses.slice(0,2).forEach(g=>g.remove());
const sourcePose=characterPoses[2];sourcePose.setAttribute('opacity',1);
const body=node('g',{id:'character-body','clip-path':'url(#body-region)'},characterClip);
body.append(sourcePose);
const restingShoulder=node('path',{d:'M504.419 831.5C499 875 491 940 486.966 975.854',...ink,fill:'none','data-part':'resting-shoulder'},characterClip);
// The resting hand has its own wrist joint; its fingers may cover the sill edge.
const handSillCut=node('clipPath',{id:'hand-sill'},defs);
node('rect',{x:-100000,y:-100000,width:200000,height:101060},handSillCut);
const handStage=node('g',{'clip-path':'url(#hand-sill)'},art);
const leftHand=node('g',{id:'left-hand'},handStage);
const handJoint=node('g',{'clip-path':'url(#left-hand-region)'},leftHand);
const handPose=sourcePose.cloneNode(true);handPose.removeAttribute('id');handJoint.append(handPose);
// Balloon is never clipped to the window; only the limb uses the sill mask.
const upper=node('g',{id:'character-upper'},art);
upper.append(characterClip,handStage);
const armStage=node('g',{},$('#art'));
const armSillCut=node('clipPath',{id:'arm-sill',clipPathUnits:'userSpaceOnUse'},defs);
node('rect',{x:-100000,y:-100000,width:200000,height:101030},armSillCut);
const armBalloon=node('g',{id:'right-arm-balloon'},armStage);
const armSill=node('g',{'clip-path':'url(#arm-sill)'},armBalloon);
const armArt=node('g',{id:'character-arm','clip-path':'url(#arm-region)'},armSill);
const armPose=sourcePose.cloneNode(true);armPose.removeAttribute('id');armArt.append(armPose);
armBalloon.append($('#balloon-layer'));
// Only the sill is fixed in viewport coordinates. The entire raised arm now
// travels with the balloon; no counter-transform can cancel its second-stage lift.
function updateArmSill(){
 const upperValues=(upper.getAttribute('transform')||'matrix(1 0 0 1 0 0)').match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi);
 if(upperValues?.length===6){
  const m=new DOMMatrix(upperValues.map(Number)).inverse();
  const fixedSill=`matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`;
  personClip.setAttribute('transform',fixedSill);
  handSillCut.setAttribute('transform',fixedSill);
 }

 restingShoulder.setAttribute('opacity',1-Number(gsap.getProperty(armBalloon,'opacity')));
 const values=(armBalloon.getAttribute('transform')||'matrix(1 0 0 1 0 0)').match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi);
 if(!values||values.length!==6)return;
 const inverse=new DOMMatrix(values.map(Number)).inverse();
 armSillCut.setAttribute('transform',`matrix(${inverse.a} ${inverse.b} ${inverse.c} ${inverse.d} ${inverse.e} ${inverse.f})`);
}

$('#balloon-press > svg:nth-child(2)').setAttribute('id','balloon-head');
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const cloudTweens=cloudElements.map((el,i)=>{
 const t=gsap.fromTo(el,{x:830},{x:-140,duration:60+Math.floor(i/2)*4,repeat:-1,ease:'none',paused:true});
 t.progress((830-Number(el.getAttribute('data-start-x')))/970);
 return t;
});
const introBalloon=$('#balloon-intro'),idle=$('#balloon-idle'),pointer=$('#balloon-pointer'),press=$('#balloon-press');
[idle,pointer,press,introBalloon].forEach(el=>gsap.set(el,{svgOrigin:'434.5 815'}));
const balloonHead=$('#balloon-head');
function updateTether(){
 const y=Number(gsap.getProperty(balloonHead,'y'));
 $('#balloon-press > svg:first-child path').setAttribute('d',`M4.50083 131C10.6675 119.833 31.2008 91.4 26.0008 67C20.8008 42.6 30.8342 ${14.6667+y} 41.5008 ${4.50001+y}`);
}
const idleTween=gsap.to(balloonHead,{y:-5,duration:1.6,repeat:-1,yoyo:true,ease:'sine.inOut',paused:true,onUpdate:updateTether});

let hidden=false,cloudOn=true,idleOn=true,hovered=false,transportPaused=false;
function loops(){const allowed=!hidden&&!document.hidden&&!reduced.matches&&!transportPaused;cloudTweens.forEach(t=>allowed&&cloudOn?t.resume():t.pause());if(allowed&&idleOn&&timeline.time()>=3.65&&!window.scrollStoryActive)idleTween.resume();else idleTween.pause();}
function render(){updateDoors();updateArmSill();const t=timeline.time();$('#scrubber').value=t;$('#time').textContent=`${t.toFixed(2)} / 3.65s`;$('#state').textContent=t>=3.65?'Interactive idle':t<1.45?'Opening window':t<2.65?'Hello, Ivory':'Lifting balloon';if(t<3.65)idleTween.pause();}
const timeline=gsap.timeline({paused:true,onUpdate:render,onComplete:()=>{loops();}});
// One uninterrupted acceleration/deceleration: rigid leaves slide apart
// from the centre and disappear behind the stationary frame, like a lift.
timeline.fromTo('#composition, #window-frame',{opacity:0},{opacity:1,duration:.45,ease:'power2.out'},0);
timeline.fromTo(doorMotion,{open:0},{open:1,duration:1,ease:'power2.inOut',onUpdate:updateDoors},.45);
// Begin the cloud reveal at the explicitly requested 0.84-second mark.
timeline.fromTo('#clouds',{opacity:0},{opacity:1,duration:1.2,ease:'sine.inOut'},.84);
// Two distinct beats: peek and rest, then lift the balloon from inside.
gsap.set(upper,{y:120,opacity:0,force3D:true});
gsap.set([body,leftHand],{y:0,opacity:1});
gsap.set(handJoint,{y:8,rotation:-8,transformOrigin:'top left',force3D:true});
gsap.set(armBalloon,{y:160,opacity:0,scale:1,force3D:true});
gsap.set(introBalloon,{opacity:1,x:-23.5,y:-115,scale:1,rotation:0});
timeline.addLabel('peek',1.45)
 .to(upper,{y:0,opacity:1,duration:.9,ease:'back.out(1.2)'},'peek')
 .addLabel('lift','+=0.3')
 .to(armBalloon,{y:0,opacity:1,duration:1,ease:'power2.out'},'lift')
 .to(handJoint,{y:0,rotation:0,duration:.85,ease:'power2.out'},'peek+=0.05');
function final(){transportPaused=false;timeline.pause(3.65);gsap.set(introBalloon,{opacity:1,rotation:0,scale:1,x:-23.5,y:-115});$('#pause').textContent='Pause';render();loops();}
$('#replay').onclick=()=>{window.resetScrollStory?.();transportPaused=false;idleTween.pause(0);gsap.set(balloonHead,{y:0});updateTether();gsap.set(idle,{rotation:0,scale:1});timeline.restart();$('#pause').textContent='Pause';loops();};
$('#pause').onclick=()=>{transportPaused=!transportPaused;timeline.paused(transportPaused);$('#pause').textContent=transportPaused?'Resume':'Pause';loops();};
$('#skip').onclick=()=>{final();if(!reduced.matches&&idleOn&&!hidden)idleTween.resume();};
$('#scrubber').oninput=e=>{transportPaused=true;timeline.pause().time(+e.target.value);$('#pause').textContent='Resume';loops();};
$('#cloud-toggle').onchange=e=>{cloudOn=e.target.checked;loops();};$('#idle-toggle').onchange=e=>{idleOn=e.target.checked;loops();if(!idleOn)gsap.to(balloonHead,{y:0,duration:.4,onUpdate:updateTether});};
function response(over){hovered=over;if(reduced.matches)return;gsap.to(pointer,{rotation:over?-1:0,scale:over?1.03:1,duration:.45,ease:'power2.out',overwrite:true});}
listen($('#balloon-hit'),'pointerenter',()=>response(true));listen($('#balloon-hit'),'pointerleave',()=>response(false));listen($('#balloon-hit'),'pointermove',e=>{if(reduced.matches)return;const r=e.currentTarget.getBoundingClientRect();gsap.to(pointer,{rotation:((e.clientX-r.left)/r.width-.5)*3,duration:.5,overwrite:'auto'});});
function tap(){if(reduced.matches)return;gsap.timeline().to(press,{scale:.97,duration:.12,overwrite:true}).to(press,{scale:1,duration:.35,ease:'power2.out'});}
$('#balloon-hit').onclick=tap;$('#balloon-hit').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap();}};
const observer=new IntersectionObserver(([entry])=>{hidden=!entry.isIntersecting;loops();});observer.observe($('#art'));listen(document,'visibilitychange',loops);listen(reduced,'change',()=>{if(reduced.matches)final();loops();});
const seek=Number(new URLSearchParams(location.search).get('t'));
if(reduced.matches)final();else if(new URLSearchParams(location.search).has('t')&&Number.isFinite(seek)){transportPaused=true;timeline.pause().time(Math.max(0,Math.min(3.65,seek)));$('#pause').textContent='Resume';render();}else{timeline.play(0);loops();}
window.__ready=true;
window.prototype={timeline,cloudTweens,idleTween,final};

'use strict';

// Only the window/character leaves the frame. The existing sky remains in the
// same SVG scene, and the existing balloon gets one outer scroll transform.
const composition=$('#composition');
const windowScene=node('g',{id:'window-scene'},null);
for(const child of [...composition.children])if(child.id!=='clouds')windowScene.append(child);
composition.append(windowScene);
// Open frame paths sit above the artwork; no filled interior panel can mask a hand.
// The interior sill edge remains behind the resting fingers.
$('#art').append(frame);
frame.style.pointerEvents='none';
const skyBounds=$('#sky rect');
const balloonLayer=$('#balloon-layer');
const balloonString=$('#balloon-press > svg:first-child');
const homeDate=$('#home-date'),homeClock=$('#home-clock');
function updateClock(){const now=new Date();homeDate.textContent=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'America/Los_Angeles'}).format(now).toLowerCase().replace(/,/g,'');homeClock.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'America/Los_Angeles'}).format(now)+' @ california';}
updateClock();const clockInterval=setInterval(updateClock,60000);
let scrollTimeline,resetting=false;
const stageProgress={value:0};
function renderScrollBalloon(){
 const t=stageProgress.value,a=Math.max(0,Math.min(1,t/.34)),b=Math.max(0,Math.min(1,(t-.52)/.32));
 const sky=skyPosition(),about=aboutPosition();
 const x=sky.x*a+(about.x-sky.x)*b,y=sky.y*a+(about.y-sky.y)*b-260*Math.sin(Math.PI*a);
 const s=1+1.6*a+(about.scale-2.6)*b;
 balloonLayer.setAttribute('transform',`matrix(${s} 0 0 ${s} ${x+(1-s)*447.5} ${y+(1-s)*478})`);
 balloonString.querySelector('path').setAttribute('stroke-width',7/s);
}
window.scrollStoryActive=false;
function sceneUnit(){return $('#art').getBoundingClientRect().width/970;}
function pointAtViewport(x,y){const r=$('#art').getBoundingClientRect();return{x:80+(x-r.left)*970/r.width,y:140+(y-r.top)*1060/r.height};}
function skyPosition(){const p=pointAtViewport(innerWidth*.5,innerHeight*.43);return{x:p.x-447.5,y:p.y-478};}
function aboutPosition(){const p=pointAtViewport(innerWidth*.9,innerHeight*.51);return{x:p.x-447.5,y:p.y-478,scale:Math.max(innerWidth*.66,innerHeight*.70)/(106*sceneUnit())};}
function setActive(progress){window.scrollStoryActive=progress>.0001;if(window.scrollStoryActive){if(timeline.time()<3.65)final();idleTween.pause();gsap.set(balloonHead,{y:0});updateTether();gsap.set(idle,{rotation:0,scale:1});gsap.set(pointer,{rotation:0,scale:1});gsap.set(press,{scale:1});}else loops();$('#scroll-cue-text').textContent=progress>.64?'a little further':progress>.2?'keep scrolling':'keep scrolling';}
function buildStory(){
 scrollTimeline=gsap.timeline({defaults:{ease:'none'},onUpdate:renderScrollBalloon,scrollTrigger:{trigger:'main',start:'top top',end:()=>'+='+Math.max(innerHeight*2.8,1800),pin:true,scrub:.6,invalidateOnRefresh:true,anticipatePin:1,onUpdate:self=>{if(!resetting)setActive(self.progress);}}});
 renderScrollBalloon();
 scrollTimeline.addLabel('release',0)
 .to('#window-scene, #window-frame',{y:570,opacity:0,duration:.34},0)
 .to('#character-arm',{y:570,opacity:0,duration:.34},0)
 .to(skyBounds,{attr:{x:-500,y:-400,width:2200,height:2000},duration:.34},0)
 .to('#clouds > g',{x:i=>i%2?240:-210,y:i=>cloudLayout[i][1]+(cloudLayout[i][1]-480)*.8,duration:.34},0)
 .to(stageProgress,{value:1.1,duration:1.1},0)
 .addLabel('sky',.34)
 .to({}, {duration:.18},.34)
 .to(balloonString,{opacity:0,duration:.16},.52)
 .fromTo('#about-copy',{autoAlpha:0,y:24},{autoAlpha:1,y:0,duration:.16},.79)
 .to('.scroll-cue',{autoAlpha:0,duration:.12},.80)
 .addLabel('about',.95)
 .to({}, {duration:.15},.95);
}
if(!reduced.matches)buildStory();
else{gsap.set('#about-copy',{autoAlpha:1});$('#about-copy').style.position='relative';$('#about-copy').style.left='auto';$('#about-copy').style.top='auto';$('#about-copy').style.transform='none';$('main').style.height='auto';$('main').style.minHeight='100svh';$('main').style.display='flex';$('main').style.flexDirection='column';$('main').style.gap='40px';}
// The cue appears only when the auto intro has reached its final state.
const originalComplete=timeline.eventCallback('onComplete');
timeline.eventCallback('onComplete',()=>{originalComplete?.();if(!window.scrollStoryActive)gsap.to('.scroll-cue',{opacity:1,duration:.5});});
if(timeline.time()>=3.65&&!window.scrollStoryActive)gsap.set('.scroll-cue',{opacity:1});
window.resetScrollStory=()=>{resetting=true;window.scrollTo({top:0,behavior:'instant'});scrollTimeline?.pause(0);ScrollTrigger.update();window.scrollStoryActive=false;gsap.set('.scroll-cue',{opacity:0});resetting=false;};
$('#about-jump').onclick=()=>{if(reduced.matches){$('#about-copy').scrollIntoView({behavior:'instant'});return;}if(timeline.time()<3.65)final();window.scrollTo({top:scrollTimeline.scrollTrigger.start+(scrollTimeline.scrollTrigger.end-scrollTimeline.scrollTrigger.start)*.90,behavior:'smooth'});};
// Deterministic development preview of each scroll stage.
const preview=new URLSearchParams(location.search).get('story');
function readyScrollScene(){
 ScrollTrigger.refresh();
 if(preview!==null&&scrollTimeline){
  final();const p=Math.max(0,Math.min(1,Number(preview)||0));
  requestAnimationFrame(()=>{requestAnimationFrame(()=>{
   window.scrollTo(0,scrollTimeline.scrollTrigger.start+(scrollTimeline.scrollTrigger.end-scrollTimeline.scrollTrigger.start)*p);
   ScrollTrigger.update();scrollTimeline.scrollTrigger.getTween()?.progress(1);
   scrollTimeline.totalProgress(p);setActive(p);renderScrollBalloon();
  });});
 }
}
if(document.readyState==='complete')readyScrollScene();else listen(window,'load',readyScrollScene,{once:true});

return ()=>{gsap.killTweensOf(root.querySelectorAll('*'));observer.disconnect();listeners.forEach(off=>off());clearInterval(clockInterval);delete window.resetScrollStory;delete window.prototype;delete window.scrollPrototype;};
}
