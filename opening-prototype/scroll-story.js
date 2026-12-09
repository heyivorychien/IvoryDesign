
'use strict';
gsap.registerPlugin(ScrollTrigger);
// Only the window/character leaves the frame. The existing sky remains in the
// same SVG scene, and the existing balloon gets one outer scroll transform.
const composition=$('#composition');
const windowScene=node('g',{id:'window-scene'},null);
for(const child of [...composition.children])if(child.id!=='clouds')windowScene.append(child);
composition.append(windowScene);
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
function setActive(progress){window.scrollStoryActive=progress>.0001;if(window.scrollStoryActive){if(timeline.time()<3.6)final();idleTween.pause();gsap.set(idle,{rotation:0,scale:1});gsap.set(pointer,{rotation:0,scale:1});gsap.set(press,{scale:1});}else loops();$('#scroll-cue-text').textContent=progress>.64?'a little further':progress>.2?'keep scrolling':'keep scrolling';}
function buildStory(){
 scrollTimeline=gsap.timeline({defaults:{ease:'none'},onUpdate:renderScrollBalloon,scrollTrigger:{trigger:'main',start:'top top',end:()=>'+='+Math.max(innerHeight*2.8,1800),pin:true,scrub:.6,invalidateOnRefresh:true,anticipatePin:1,onUpdate:self=>{if(!resetting)setActive(self.progress);}}});
 renderScrollBalloon();
 scrollTimeline.addLabel('release',0)
 .to('#window-scene',{y:570,opacity:0,duration:.34},0)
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
if(timeline.time()>=3.6&&!window.scrollStoryActive)gsap.set('.scroll-cue',{opacity:1});
window.resetScrollStory=()=>{resetting=true;window.scrollTo({top:0,behavior:'instant'});scrollTimeline?.pause(0);ScrollTrigger.update();window.scrollStoryActive=false;gsap.set('.scroll-cue',{opacity:0});resetting=false;};
$('#about-jump').onclick=()=>{if(reduced.matches){$('#about-copy').scrollIntoView({behavior:'instant'});return;}if(timeline.time()<3.6)final();window.scrollTo({top:scrollTimeline.scrollTrigger.start+(scrollTimeline.scrollTrigger.end-scrollTimeline.scrollTrigger.start)*.90,behavior:'smooth'});};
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
if(document.readyState==='complete')readyScrollScene();else window.addEventListener('load',readyScrollScene,{once:true});
window.addEventListener('pagehide',()=>{scrollTimeline?.scrollTrigger?.kill();scrollTimeline?.kill();clearInterval(clockInterval);},{once:true});
window.scrollPrototype={get timeline(){return scrollTimeline;}};

