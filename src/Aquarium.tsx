import {useEffect,useRef} from 'react';
import {Application,Graphics,Container} from 'pixi.js';
export default function Aquarium({onPet}:{onPet:()=>void}){
 const host=useRef<HTMLDivElement>(null);
 const pet=useRef(onPet);pet.current=onPet;
 useEffect(()=>{
  const el=host.current!; const app=new Application(); let disposed=false;
  async function start(){
   await app.init({resizeTo:el,backgroundAlpha:0,antialias:true,resolution:Math.min(devicePixelRatio,2),autoDensity:true});
   if(disposed){app.destroy(true,{children:true});return;}
   el.appendChild(app.canvas);
   const fish=new Container();
   const g=new Graphics().moveTo(-35,0).lineTo(-72,-28).lineTo(-72,28).closePath().fill(0xffa64d)
    .ellipse(0,0,49,32).fill(0xffa64d)
    .roundRect(-20,-29,12,58,6).fill(0xfff4dd)
    .roundRect(12,-29,12,58,6).fill(0xfff4dd)
    .ellipse(0,14,15,8).fill(0xe98336)
    .circle(32,-8,6).fill(0x243b49).circle(34,-10,2).fill(0xffffff)
    .moveTo(33,8).quadraticCurveTo(39,15,44,7).stroke({color:0x874c32,width:2});
   fish.addChild(g);fish.eventMode='static';fish.cursor='pointer';fish.on('pointertap',()=>pet.current());app.stage.addChild(fish);
   const bubbles=Array.from({length:15},(_,i)=>{const b=new Graphics().circle(0,0,3+i%6).stroke({color:0xffffff,alpha:.5,width:1.5});app.stage.addChildAt(b,0);return b});
   let t=0;app.ticker.add(ticker=>{t+=ticker.deltaMS/1000;const w=app.screen.width,h=app.screen.height;const span=Math.max(0,w/2-85);fish.x=w/2+Math.sin(t*.38)*span;fish.y=h*.48+Math.sin(t*.8)*h*.12;fish.scale.x=Math.cos(t*.38)>=0?1:-1; bubbles.forEach((b,i)=>{b.x=w*(i+.5)/15;b.y=h-((t*(15+i%4*5)+i*49)%(h+20));});});
  }
  start().catch(()=>{if(!disposed)el.textContent='Aquarium graphics unavailable. You can still care for Finn below.'});
  return()=>{disposed=true;if(app.renderer)app.destroy(true,{children:true});};
 },[]);
 return <div className="tank" ref={host} aria-label="Animated aquarium with Finn the clownfish"/>;
}