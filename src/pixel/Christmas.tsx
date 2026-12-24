import {useEffect,useRef,useState} from 'react';
import {pixelSprite} from './sprites';
import {santaVisit,type ChristmasBiome,type GiftKind} from '../engine/christmas';
import type {SpeciesId} from '../engine/species';
import './christmas.css';
export default function Christmas({biome,now,preview,onGift}:{biome:ChristmasBiome;now:Date;preview:boolean;onGift:(id:SpeciesId,kind:GiftKind)=>void}){
 const visit=santaVisit(now,preview),host=useRef<HTMLDivElement>(null);
 const [opened,setOpened]=useState<string[]>([]);const seen=useRef(new Set<string>());
 const latest=useRef(onGift);latest.current=onGift;
 const gifts=[{x:22,y:45},{x:52,y:66},{x:78,y:35}];
 useEffect(()=>{if(visit.biome!==biome)return;const timer=window.setInterval(()=>{const root=host.current;if(!root)return;for(const gift of root.querySelectorAll<HTMLElement>('[data-gift]')){const key=gift.dataset.gift!;if(seen.current.has(key))continue;const g=gift.getBoundingClientRect();for(const sprite of root.parentElement!.querySelectorAll<HTMLElement>('[data-creature]')){const img=sprite.querySelector(':scope > .sprite-button img')??(sprite.matches('.axolotl-partner')?sprite.querySelector('img'):null);if(!img)continue;const r=img.getBoundingClientRect();if(r.right>=g.left&&r.left<=g.right&&r.bottom>=g.top&&r.top<=g.bottom){seen.current.add(key);setOpened(old=>[...old.slice(-30),key]);const kinds:GiftKind[]=['stars','candy cane','happiness'];latest.current(sprite.dataset.creature as SpeciesId,kinds[Math.floor(Math.random()*3)]);break;}}}},150);return()=>window.clearInterval(timer);},[biome,visit.slot,visit.biome]);
 return <div ref={host} className="christmas-layer" aria-hidden="true"><div className="festive-lights">{Array.from({length:18},(_,i)=><i key={i} style={{background:['#ff5a65','#ffe46b','#70f5a8','#70dfff'][i%4],animationDelay:i*.24+'s'}}/>)}</div>{biome==='festive'&&<div className="christmas-tree">⭐<div>🎄</div><span>🍬 🎁 🍬</span></div>}{visit.biome===biome&&<><div className="santa-octopus"><span>Santa Octopus</span><div className="creature-motion"><img src={pixelSprite('inky')} alt=""/></div></div>{gifts.map((g,i)=>{const key=visit.slot+'-'+i;return opened.includes(key)?null:<span key={key} data-gift={key} className="christmas-gift" style={{left:g.x+'%',top:g.y+'%'}}>🎁</span>})}</>}</div>;
}
