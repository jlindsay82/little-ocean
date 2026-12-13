import {useEffect,useState} from 'react';
import Playtime,{type Game,type ToyPoint} from './pixel/Playtime';
import Discovery from './pixel/Discovery';
import HabitatScene from './pixel/HabitatScene';
import CreatureBehaviour from './pixel/CreatureBehaviour';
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
 const [game,setGame]=useState<Game|null>(null);
 const [toy,setToy]=useState<ToyPoint>({x:50,y:50});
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
 function chooseHabitat(h:Habitat){setGame(null);setHabitat(h);setDiscovery(null);const first=speciesIds.find(id=>collection[id]&&species[id].habitat===h);if(first)setSelected(first);setMessage(habitats[h].name);}
 function interact(action:Care,id=selected){if(!collection[id])return;setSelected(id);setCollection(prev=>({...prev,[id]:care(prev[id]!,action)}));setEffect(prev=>({action,id,seq:(prev?.seq??0)+1}));setMessage(({feed:'Yummy!',pet:'Feeling loved!',clean:'Sparkling clean!',play:'That was fun!'})[action]);}
 function adopt(id:SpeciesId,name=species[id].name){setCollection(prev=>prev[id]?prev:{...prev,[id]:{...newCreature(),id,name}});setHabitat(species[id].habitat);setSelected(id);setDiscovery(null);setMessage('Welcome, '+name+'!');}
 const next=speciesIds.find(id=>!collection[id]);
 return <main className="pixel"><header><h1>LITTLE OCEAN</h1><p>A little ocean of kindness</p></header>
 <nav className="habitats" aria-label="Habitats">{(Object.keys(habitats) as Habitat[]).map(h=><button key={h} aria-pressed={habitat===h} onClick={()=>chooseHabitat(h)}>{habitats[h].name}</button>)}</nav>
 <div className={'pixel-tank '+habitat} style={{backgroundColor:habitats[habitat].color}}>
 <HabitatScene habitat={habitat}/>
 {visible.map((id,i)=><CreatureBehaviour key={id} id={id} name={collection[id]!.name} index={i} selected={selected===id} toy={game==='toy'&&selected===id?toy:undefined} effect={effect?.id===id?effect:undefined} onPet={()=>interact('pet',id)}/>)}
 {game&&!discovery&&<Playtime key={game} game={game} toy={toy} onToy={setToy} onReward={()=>{setCollection(prev=>prev[selected]?{...prev,[selected]:care(prev[selected]!,'play')}:prev);setMessage('Lovely playtime!')}} onClose={()=>setGame(null)}/>}
 {!visible.length&&<p className="empty-tank">A peaceful home for a new friend.</p>}
 {discovery&&<Discovery key={discovery} id={discovery} onAdopt={name=>adopt(discovery,name)} onClose={()=>setDiscovery(null)}/>}
 </div>
 <section className="panel"><p role="status">{message}</p>
 {creature&&species[selected].habitat===habitat&&<><div className="summary"><h2>{creature.name} · {species[selected].label}</h2><span>★ {creature.friendship}</span></div><label>Name <input maxLength={24} value={creature.name} onChange={e=>{const name=e.target.value;setCollection(prev=>({...prev,[selected]:{...prev[selected]!,name}}))}}/></label>
 {(['health','nutrition','happiness'] as const).map(key=><div className="stat" key={key}><label htmlFor={key}>{key}</label><progress id={key} max={100} value={creature[key]}/><span>{Math.round(creature[key])}%</span></div>)}
 <div className="actions">{(['feed','pet','clean','play'] as const).map(a=><button key={a} onClick={()=>{setGame(null);interact(a)}}>{a}</button>)}</div><div className="actions"><button onClick={()=>{setDiscovery(null);setGame('bubbles')}}>Bubble Pop</button><button onClick={()=>{setDiscovery(null);setGame('toy')}}>Follow the Toy</button></div></>}
 <h2>Friends · {Object.keys(collection).length}/7</h2><div className="collection">{speciesIds.map(id=><button key={id} disabled={!collection[id]} aria-label={collection[id]?.name??'Undiscovered friend'} onClick={()=>{setGame(null);setHabitat(species[id].habitat);setSelected(id);setDiscovery(null)}}>{collection[id]?<img src={pixelSprite(id)} alt=""/>:<span>?</span>}<small>{collection[id]?.name??'???'}</small></button>)}</div>
 {next&&<button className="discover" onClick={()=>{setGame(null);setHabitat(species[next].habitat);setDiscovery(next)}}>Discover a new friend</button>}
 {saveError&&<p role="alert">Progress could not be saved.</p>}<small>Your ocean friends are always safe.</small></section></main>;
}
