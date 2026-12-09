
// Original Figma vectors become real SVG paths; no raster frame animation.
const NS='http://www.w3.org/2000/svg';
const $=s=>document.querySelector(s);
function node(tag,attrs,parent){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);parent?.append(el);return el;}
const art=$('#composition'),defs=$('#art defs');
const paper='#F6F6F4';
const ink={fill:paper,stroke:'#010100','stroke-width':7,'stroke-linejoin':'round','stroke-linecap':'round'};
const frame=node('g',ink,art);
node('path',{d:'M274 1054V220H850V1054 M304 1054V254H820V1054 M344 1030V290H786V1030 M344 1030H786',fill:'none'},frame);
node('path',{d:'M304 254L344 290 M820 254L786 290 M304 1054L344 1030 M820 1054L786 1030',fill:'none'},frame);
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
const personClip=node('clipPath',{id:'person-area'},defs);node('rect',{x:358,y:672,width:420,height:358},personClip);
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

