import {useEffect,useRef,useState,type CSSProperties} from 'react';
import AnimatedCreature from './AnimatedCreature';
import {chooseMood,moodDuration,personalities,type Mood} from '../engine/behaviour';
import {species,type SpeciesId} from '../engine/species';
import type {Care} from '../engine/creature';
import './behaviour.css';
type Props={id:SpeciesId;name:string;index:number;selected:boolean;effect?:{action:Care;seq:number};onPet:()=>void};
export default function CreatureBehaviour({id,name,index,selected,effect,onPet}:Props){
 const [mood,setMood]=useState<Mood>('explore');
 const [reaction,setReaction]=useState<Care>();
 const [food,setFood]=useState(false);
 const [position,setPosition]=useState<{left:number;top:number}|null>(null);
 const host=useRef<HTMLDivElement>(null);
 const last=useRef<number|undefined>(effect?.seq);
 useEffect(()=>{if(reaction)return;const timer=window.setTimeout(()=>setMood(chooseMood(id,Math.random())),moodDuration(mood,Math.random()));return()=>window.clearTimeout(timer)},[id,mood,reaction]);
 useEffect(()=>{
  if(!effect||last.current===effect.seq)return;
  last.current=effect.seq;setMood('happy');setReaction(effect.action);
  let approach:number|undefined;
  if(effect.action==='feed'){
   const el=host.current,parent=el?.parentElement;
   if(el&&parent){const r=el.getBoundingClientRect(),p=parent.getBoundingClientRect();setPosition({left:r.left-p.left,top:r.top-p.top+r.height/2});setFood(true);approach=window.setTimeout(()=>setPosition({left:Math.max(0,p.width*.5-r.width*.5),top:p.height*.5}),60);}
  }
  const timer=window.setTimeout(()=>{setReaction(undefined);setFood(false);setPosition(null)},effect.action==='feed'?2300:1500);
  return()=>{window.clearTimeout(timer);if(approach!==undefined)window.clearTimeout(approach);};
 },[effect?.seq]);
 const status=reaction==='feed'?'Snack time!':reaction?'Enjoying your company':mood==='rest'?'Resting peacefully':mood==='curious'?'Feeling curious':mood==='happy'?'Feeling happy':personalities[id].activity;
 const style={'--rest-left':(5+index*30)+'%',top:Math.min(76,species[id].depth*100+index*3)+'%',animationDuration:(1800/species[id].speed+5)+'s',animationDelay:-index*3+'s',...(position?{left:position.left,top:position.top}: {})} as CSSProperties;
 return <>{food&&<span className="creature-food" aria-hidden="true">▪ ▪</span>}<div ref={host} className={'swimmer swimmer-'+id+' mood-'+mood+(position?' approaching':'')} style={style}><button className={'sprite-button '+(selected?'chosen':'')} aria-label={'Pet '+name+' — '+status} onClick={onPet}><AnimatedCreature id={id} action={reaction} sequence={effect?.seq} resting={mood==='rest'&&!reaction}/>{reaction?<span key={effect?.seq} className="pixel-effect">{({feed:'✦',pet:'♥',clean:'✧',play:'○'})[reaction]}</span>:mood==='rest'?<span className="mood-symbol">z z</span>:mood==='curious'?<span className="mood-symbol">?</span>:mood==='happy'?<span className="mood-symbol">♥</span>:null}</button>{selected&&<small className="creature-status">{status}</small>}</div></>;
}
