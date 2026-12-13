import {useEffect,useState,type CSSProperties} from 'react';
import AnimatedCreature from './pixel/AnimatedCreature';
import {advance,care,newCreature,type Creature,type Care} from './engine/creature';
import {habitats,species,speciesIds,type Habitat,type SpeciesId} from './engine/species';
import {pixelSprite} from './pixel/sprites';
import './pixel/pixel.css';
const KEY='little-ocean-v2';
type Collection=Partial<Record<SpeciesId,Creature>>;
function load():Collection{
 try{const raw=localStorage.getItem(KEY);if(raw){const parsed=JSON.parse(raw);const result:Collection={};for(const id of speciesIds){const c=parsed[id];if(c?.id===id&&typeof c.name==='string'&&[c.health,c.nutrition,c.happiness,c.friendship,c.updatedAt].every(Number.isFinite))result[id]=advance(c,Date.now());}if(result.finn)return result;}
 const legacy=JSON.parse(localStorage.getItem('little-ocean-v1')||'null');if(legacy?.id==='finn'&&[legacy.health,legacy.nutrition,legacy.happiness,legacy.friendship,legacy.updatedAt].every(Number.isFinite))return {finn:advance(legacy,Date.now())};
 }catch{}return {finn:newCreature()};
}
export default function App(){
 const [collection,setCollection]=useState(load);
 const [habitat,setHabitat]=useState<Habitat>('reef');
 const [selected,setSelected]=useState<SpeciesId>('finn');
 const [message,setMessage]=useState('Welcome to your little ocean!');
 const [effect,setEffect]=useState<{action:Care;id:SpeciesId;seq:number}|null>(null);
 const [saveError,setSaveError]=useState(false);
 const [discovery,setDiscovery]=useState<SpeciesId|null>(null);
 const creature=collection[selected];
 const visible=speciesIds.filter(id=>collection[id]&&species[id].habitat===habitat);
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(collection));setSaveError(false)}catch{setSaveError(true)}},[collection]);
 useEffect(()=>{const timer=setInterval(()=>setCollection(prev=>Object.fromEntries(Object.entries(prev).map(([id,c])=>[id,advance(c,Date.now())]))),60000);return()=>clearInterval(timer)},[]);
 function chooseHabitat(h:Habitat){setHabitat(h);setDiscovery(null);const first=speciesIds.find(id=>collection[id]&&species[id].habitat===h);if(first)setSelected(first);setMessage(habitats[h].name);}
 function interact(action:Care,id=selected){if(!collection[id])return;setSelected(id);setCollection(prev=>({...prev,[id]:care(prev[id]!,action)}));setEffect(prev=>({action,id,seq:(prev?.seq??0)+1}));setMessage(({feed:'Yummy!',pet:'Feeling loved!',clean:'Sparkling clean!',play:'That was fun!'})[action]);}
 function adopt(id:SpeciesId){setCollection(prev=>prev[id]?prev:{...prev,[id]:{...newCreature(),id,name:species[id].name}});setHabitat(species[id].habitat);setSelected(id);setDiscovery(null);setMessage('Welcome, '+species[id].name+'!');}
 const next=speciesIds.find(id=>!collection[id]);
 return <main className="pixel"><header><h1>LITTLE OCEAN</h1><p>A little ocean of kindness</p></header>
 <nav className="habitats" aria-label="Habitats">{(Object.keys(habitats) as Habitat[]).map(h=><button key={h} aria-pressed={habitat===h} onClick={()=>chooseHabitat(h)}>{habitats[h].name}</button>)}</nav>
 <div className={'pixel-tank '+habitat} style={{backgroundColor:habitats[habitat].color}}>
 <div className="pixel-sand" style={{backgroundColor:habitats[habitat].sand}}/>
 {Array.from({length:8},(_,i)=><i key={i} className="pixel-bubble" style={{left:(i*13+3)+'%',animationDelay:-i*1.1+'s'}}/>)}
 {Array.from({length:5},(_,i)=><i key={i} className="pixel-plant" style={{left:(i*22+4)+'%',height:(35+i%3*17)+'px'}}/>)}
 {visible.map((id,i)=><div key={id} className={'swimmer swimmer-'+id} style={{'--rest-left':(5+i*30)+'%',top:Math.min(76,species[id].depth*100+i*3)+'%',animationDuration:(1800/species[id].speed+5)+'s',animationDelay:-i*3+'s'} as CSSProperties}><button className={'sprite-button '+(selected===id?'chosen':'')} aria-label={'Pet '+collection[id]!.name} onClick={()=>interact('pet',id)}><AnimatedCreature id={id} action={effect?.id===id?effect.action:undefined} sequence={effect?.id===id?effect.seq:undefined}/>{effect?.id===id&&<span key={effect.seq} className="pixel-effect">{({feed:'✦',pet:'♥',clean:'✧',play:'○'})[effect.action]}</span>}</button></div>)}
 {!visible.length&&<p className="empty-tank">A peaceful home for a new friend.</p>}
 {discovery&&<div className="discovery"><img src={pixelSprite(discovery)} alt=""/><p>A new friend! {species[discovery].name}</p><button onClick={()=>adopt(discovery)}>Adopt</button><button onClick={()=>setDiscovery(null)}>Later</button></div>}
 </div>
 <section className="panel"><p role="status">{message}</p>
 {creature&&species[selected].habitat===habitat&&<><div className="summary"><h2>{creature.name} · {species[selected].label}</h2><span>★ {creature.friendship}</span></div><label>Name <input maxLength={24} value={creature.name} onChange={e=>{const name=e.target.value;setCollection(prev=>({...prev,[selected]:{...prev[selected]!,name}}))}}/></label>
 {(['health','nutrition','happiness'] as const).map(key=><div className="stat" key={key}><label htmlFor={key}>{key}</label><progress id={key} max={100} value={creature[key]}/><span>{Math.round(creature[key])}%</span></div>)}
 <div className="actions">{(['feed','pet','clean','play'] as const).map(a=><button key={a} onClick={()=>interact(a)}>{a}</button>)}</div></>}
 <h2>Friends · {Object.keys(collection).length}/7</h2><div className="collection">{speciesIds.map(id=><button key={id} disabled={!collection[id]} aria-label={collection[id]?.name??'Undiscovered friend'} onClick={()=>{setHabitat(species[id].habitat);setSelected(id);setDiscovery(null)}}>{collection[id]?<img src={pixelSprite(id)} alt=""/>:<span>?</span>}<small>{collection[id]?.name??'???'}</small></button>)}</div>
 {next&&<button className="discover" onClick={()=>{setHabitat(species[next].habitat);setDiscovery(next)}}>Discover a new friend</button>}
 {saveError&&<p role="alert">Progress could not be saved.</p>}<small>Your ocean friends are always safe.</small></section></main>;
}
