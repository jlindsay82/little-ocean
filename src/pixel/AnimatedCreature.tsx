import {useEffect,useState} from 'react';
import {pixelSprite} from './sprites';
import type {SpeciesId} from '../engine/species';
import type {Care} from '../engine/creature';
import './motion.css';
const timing:Record<SpeciesId,number>={finn:180,bubbles:230,shelly:320,inky:220,jelly:300,sunny:260,cherry:140};
// Local pixel displacement, preserving the original face and palette.
function frame(id:SpeciesId,phase:number):string{
 const uri=pixelSprite(id),svg=decodeURIComponent(uri.slice(uri.indexOf(',')+1));
 const dims=svg.match(/viewBox="0 0 (\d+) (\d+)"/);if(!dims)return uri;
 const w=Number(dims[1]),h=Number(dims[2]),wave=[0,1,0,-1][phase%4];
 const result=svg.replace(/<rect x="(\d+)" y="(\d+)" width="1" height="1" fill="([^"]+)"\/>/g,(_match:string,xs:string,ys:string,color:string)=>{
  let x=Number(xs),y=Number(ys);const u=x/w,v=y/h;
  switch(id){
   case 'finn':if(u<.23)y+=Math.round(wave*(1-u/.23)*2);break;
   case 'bubbles':if(v<.62&&(u<.25||u>.75))y+=Math.round(wave*(u<.25?1:-1)*Math.abs(u-.5)*3);else if(v>.8)y+=Math.round(wave*(u<.5?1:-1));break;
   case 'shelly':if(v>.68)y+=Math.round(wave*(u<.55?2:-1));break;
   case 'inky':if(v>.66)x+=Math.round(wave*Math.sin(u*19)*(v-.66)*6);break;
   case 'jelly':if(v>.55)x+=Math.round(wave*Math.sin(u*15)*(v-.55)*6);else if(v<.45)y+=Math.round(wave*(.45-v)*3);break;
   case 'sunny':if(u>.72&&v>.38&&v<.7)x+=wave;else if(v>.8)x+=Math.round(wave*(v-.8)*7);break;
   case 'cherry':if(v<.24&&u<.55)y+=wave;else if(v>.67&&u<.6)x+=Math.round(wave*Math.sin(u*20));break;
  }
  return '<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+color+'"/>';
 });
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(result.replace(/viewBox="0 0 \d+ \d+"/,'viewBox="-2 -2 '+(w+4)+' '+(h+4)+'"'));
}
const cache=new Map<SpeciesId,string[]>();
export function animationFrames(id:SpeciesId):string[]{let frames=cache.get(id);if(!frames){frames=[0,1,2,3].map(p=>frame(id,p));cache.set(id,frames);}return frames;}
export default function AnimatedCreature({id,action,sequence,resting=false}:{id:SpeciesId;action?:Care;sequence?:number;resting?:boolean}){
 const [phase,setPhase]=useState(0);
 useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');let timer:number|undefined;function sync(){if(timer!==undefined)window.clearInterval(timer);timer=undefined;setPhase(0);if(!media.matches&&!resting)timer=window.setInterval(()=>setPhase(p=>(p+1)%4),timing[id]);}sync();media.addEventListener('change',sync);return()=>{if(timer!==undefined)window.clearInterval(timer);media.removeEventListener('change',sync);};},[id,resting]);
 return <span className={'creature-motion motion-'+id}><span key={sequence??0} className={'creature-reaction '+(action?'react-'+action:'')}><img src={animationFrames(id)[phase]} alt="" draggable={false}/></span></span>;
}
