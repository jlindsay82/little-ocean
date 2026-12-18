import type {SpeciesId} from './species';
export type Mood='explore'|'rest'|'curious'|'happy';
export const personalities:Record<SpeciesId,{rest:number;curious:number;happy:number;activity:string}>={
 finn:{rest:.15,curious:.35,happy:.25,activity:'Exploring the reef'},
 bubbles:{rest:.35,curious:.30,happy:.20,activity:'Wandering along the floor'},
 nola:{rest:.35,curious:.30,happy:.20,activity:'Swimming with Bubblegum'},
 shelly:{rest:.45,curious:.15,happy:.15,activity:'Taking a gentle swim'},
 inky:{rest:.15,curious:.45,happy:.20,activity:'Looking for treasures'},
 jelly:{rest:.40,curious:.15,happy:.15,activity:'Floating peacefully'},
 sunny:{rest:.15,curious:.25,happy:.40,activity:'Dancing in the water'},
 cherry:{rest:.10,curious:.45,happy:.25,activity:'Searching for little snacks'},
 eli:{rest:.12,curious:.38,happy:.35,activity:'Gliding through the water'}
};
export function chooseMood(id:SpeciesId,roll:number):Mood{
 const p=personalities[id];return roll<p.rest?'rest':roll<p.rest+p.curious?'curious':roll<p.rest+p.curious+p.happy?'happy':'explore';
}
export function moodDuration(mood:Mood,roll:number):number{return mood==='rest'?5000+roll*4000:mood==='explore'?7000+roll*5000:2500+roll*2500;}
