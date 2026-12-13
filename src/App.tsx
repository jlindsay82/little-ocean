import {useEffect,useState,useRef} from 'react';
import Aquarium,{type AquariumHandle} from './Aquarium';
import {advance,care,newCreature,type Creature,type Care} from './engine/creature';
const KEY='little-ocean-v1';
function load():Creature{try{const raw=localStorage.getItem(KEY);if(raw){const c=JSON.parse(raw) as Creature;if(c.id==='finn'&&[c.health,c.nutrition,c.happiness,c.friendship,c.updatedAt].every(Number.isFinite))return advance(c,Date.now());}}catch{}return newCreature();}
const messages:Record<Care,string>={feed:'Yummy! Thanks for the snack.',pet:'Finn loves spending time with you!',clean:'Lovely sparkling water!',play:'That was fun!'};
export default function App(){
 const controls=useRef<AquariumHandle|null>(null);
 const [creature,setCreature]=useState(load);const [message,setMessage]=useState('Finn is happy to see you!');const [saveError,setSaveError]=useState(false);
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(creature));setSaveError(false)}catch{setSaveError(true)}},[creature]);
 useEffect(()=>{const timer=setInterval(()=>setCreature(c=>advance(c,Date.now())),60000);return()=>clearInterval(timer)},[]);
 function interact(action:Care){setCreature(c=>care(c,action));setMessage(messages[action]);controls.current?.react(action);}
 return <main><header><h1>Little Ocean</h1><p>A little ocean of kindness</p></header><Aquarium controls={controls} onPet={()=>interact('pet')}/><section className="panel"><div className="summary"><h2>Finn · Clownfish</h2><span>⭐ {creature.friendship}</span></div><p role="status">{message}</p>{(['health','nutrition','happiness'] as const).map(key=><div className="stat" key={key}><label htmlFor={key}>{key}</label><progress id={key} max={100} value={creature[key]}/><span>{Math.round(creature[key])}%</span></div>)}<div className="actions">{(['feed','pet','clean','play'] as const).map((a,i)=><button key={a} onClick={()=>interact(a)}>{['🍤','💗','🫧','⚽'][i]} {a}</button>)}</div>{saveError&&<p role="alert">Progress could not be saved on this device.</p>}<small>Your ocean friends are always safe.</small></section></main>;
}