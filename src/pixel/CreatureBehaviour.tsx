import {playSound} from '../engine/audio';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import type {ToyPoint} from './Playtime';
import AnimatedCreature,{mouthAnchor} from './AnimatedCreature';
import {chooseMood,moodDuration,personalities,type Mood} from '../engine/behaviour';
import {species,type SpeciesId} from '../engine/species';
import type {Care} from '../engine/creature';
import './behaviour.css';
import './family.css';
type Props={id:SpeciesId;name:string;hungry?:boolean;index:number;selected:boolean;toy?:ToyPoint;effect?:{action:Care;seq:number};onPet:()=>void};
export default function CreatureBehaviour({id,name,hungry=false,index,selected,toy,effect,onPet}:Props){
 const [mood,setMood]=useState<Mood>('explore');
 const [tick,setTick]=useState(0);
 const [reaction,setReaction]=useState<Care>();
 const [food,setFood]=useState<'fall'|'bite'|null>(null);
 const [facing,setFacing]=useState(1);
 const [target,setTarget]=useState({left:0,top:0});
 const [position,setPosition]=useState<{left:number;top:number}|null>(null);
 const host=useRef<HTMLDivElement>(null);
 const last=useRef<number|undefined>(effect?.seq);
 useEffect(()=>{if(reaction)return;const timer=window.setTimeout(()=>{setMood(chooseMood(id,Math.random()));setTick(t=>t+1)},moodDuration(mood,Math.random()));return()=>window.clearTimeout(timer)},[id,mood,reaction,tick]);
 useEffect(()=>{
  if(!effect){setReaction(undefined);setFood(null);setPosition(null);return;}if(last.current===effect.seq)return;
  last.current=effect.seq;setMood('happy');setReaction(effect.action);
  const timers:number[]=[];
  setFood(null);setPosition(null);
  if(effect.action==='feed'){
   const el=host.current,parent=el?.parentElement;
   if(el&&parent){const r=el.getBoundingClientRect(),p=parent.getBoundingClientRect();setPosition({left:r.left-p.left,top:r.top-p.top+r.height/2});setFood('fall');const button=el.querySelector('button')!;const b=button.getBoundingClientRect();const [u,v]=mouthAnchor(id);const direction=(r.left+r.width/2<p.left+p.width/2)===(u>=.5)?1:-1;setFacing(direction);timers.push(window.setTimeout(()=>setPosition({left:Math.max(0,Math.min(p.width-r.width,p.width*.5-r.width*(direction===1?.68:.32))),top:p.height*.5+b.height*.5-b.height*.62}),900));timers.push(window.setTimeout(()=>{const img=el.querySelector('img');if(img){const box=img.getBoundingClientRect();setTarget({left:box.left-p.left-parent.clientLeft+box.width*(direction===1?u:1-u),top:box.top-p.top-parent.clientTop+box.height*v});}playSound('bite');setFood('bite');},3900));timers.push(window.setTimeout(()=>setFood(null),4650));}
  }
  const timer=window.setTimeout(()=>{setReaction(undefined);setFood(null);setPosition(null)},effect.action==='feed'?5100:1500);
  return()=>{window.clearTimeout(timer);timers.forEach(t=>window.clearTimeout(t));};
 },[effect?.seq]);
 const following=!!toy&&!reaction;
 const status=reaction==='feed'?'Snack time!':reaction?'Enjoying your company':hungry?'Feeling hungry':mood==='rest'?'Resting peacefully':mood==='curious'?'Feeling curious':mood==='happy'?'Feeling happy':personalities[id].activity;
 const style:CSSProperties & {'--rest-left':string;'--feed-facing'?:number}={
  '--rest-left':(5+index*30)+'%',
  top:position?position.top:following&&toy?toy.y+'%':Math.min(76,species[id].depth*100+index*3)+'%',
  animationDuration:(1800/species[id].speed+5)+'s',
  animationDelay:-index*3+'s',
  ...(position?{left:position.left,'--feed-facing':facing}:following&&toy?{left:'clamp(0px, calc('+toy.x+'% - 65px), calc(100% - min(144px,34%)))','--feed-facing':1}:{})
 };
 return <>{food&&<span key={effect?.seq} className={"creature-food food-"+food} style={{"--mouth-x":target.left+"px","--mouth-y":target.top+"px"} as CSSProperties} aria-hidden="true"><i/></span>}<div ref={host} data-creature={id} className={'swimmer swimmer-'+id+' mood-'+mood+(position?' approaching':following?' toy-follow':'')} style={style}>{id==='bubbles'&&<div className="axolotl-family" aria-label="Nola, Bubblegum's partner, and their three babies"><span className="axolotl-partner" title="Nola (boy)"><AnimatedCreature id="bubbles" resting={mood==='rest'}/></span>{[0,1,2].map(i=><span key={i} className={'axolotl-baby baby-'+i}><AnimatedCreature id="bubbles" resting={mood==='rest'}/></span>)}</div>}<button className={'sprite-button '+(selected?'chosen':'')} aria-label={'Pet '+name+' — '+status} onClick={onPet}><AnimatedCreature id={id} action={reaction==='feed'?undefined:reaction} sad={hungry&&!reaction} biting={food==='bite'} sequence={effect?.seq} resting={mood==='rest'&&!reaction}/>{reaction&&(reaction!=='feed'||(!food))?<span key={effect?.seq} className="pixel-effect">{({feed:'✦',pet:'♥',clean:'✧',play:'○'})[reaction]}</span>:hungry?<span className="mood-symbol" aria-hidden="true">☹</span>:mood==='rest'?<span className="mood-symbol">z z</span>:mood==='curious'?<span className="mood-symbol">?</span>:mood==='happy'?<span className="mood-symbol">♥</span>:null}</button>{selected&&<small className="creature-status">{status}</small>}</div></>;
}
