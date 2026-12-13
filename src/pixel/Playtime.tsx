import {playSound} from '../engine/audio';
import {useState,type PointerEvent} from 'react';
import './playtime.css';
export type ToyPoint={x:number;y:number};
export type Game='bubbles'|'toy';
export default function Playtime({game,toy,onToy,onReward,onClose}:{game:Game;toy:ToyPoint;onToy:(p:ToyPoint)=>void;onReward:()=>void;onClose:()=>void}){
 const [popped,setPopped]=useState(0);
 const [round,setRound]=useState(0);
 const [gone,setGone]=useState<number[]>([]);
 function move(e:PointerEvent<HTMLDivElement>){const r=e.currentTarget.getBoundingClientRect();onToy({x:Math.max(8,Math.min(92,(e.clientX-r.left)/r.width*100)),y:Math.max(12,Math.min(85,(e.clientY-r.top)/r.height*100))});}
 function pop(i:number){if(gone.includes(i))return;playSound('pop');setGone(g=>[...g,i]);setPopped(n=>n+1);if(gone.length===4){onReward();setRound(n=>n+1);setGone([]);}}
 return <div className={'playtime game-'+game} onPointerDown={game==='toy'?e=>{if((e.target as HTMLElement).closest('button'))return;e.currentTarget.setPointerCapture(e.pointerId);move(e)}:undefined} onPointerMove={game==='toy'?e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))move(e)}:undefined} onPointerUp={game==='toy'?e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){e.currentTarget.releasePointerCapture(e.pointerId);playSound('toy');onReward()}}:undefined}>
 <div className="game-hud"><span>{game==='bubbles'?'Bubble Pop · '+popped:'Drag the toy!'}</span><button onClick={onClose}>Done</button></div>
 {game==='bubbles'?Array.from({length:5},(_,i)=>gone.includes(i)?null:<button key={round+'-'+i} className="play-bubble" aria-label={'Pop bubble '+(i+1)} style={{left:(12+(i*19+round*7)%76)+'%',top:(25+i%3*20)+'%',animationDelay:-i*.7+'s',backgroundColor:['#d68edc','#76e5d2','#ffd284'][i%3]}} onClick={()=>pop(i)}>✧</button>):<><span className="ocean-toy" style={{left:toy.x+'%',top:toy.y+'%'}} aria-hidden="true">★</span><button className="toy-keyboard" onClick={()=>{onToy({x:15+Math.random()*70,y:20+Math.random()*60});onReward()}}>Move toy</button></>}
 </div>;
}
