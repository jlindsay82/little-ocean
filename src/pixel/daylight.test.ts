import {describe,it,expect} from 'vitest';
import {daylight} from './HabitatScene';
describe('local aquarium lighting',()=>{
 it.each([[0,.72],[6,.72],[7,.86],[8,1],[12,1],[18,1],[19,.86],[20,.72],[23,.72]])('at hour %s brightness is %s',(hour,expected)=>expect(daylight(new Date(2026,0,1,hour))).toBeCloseTo(expected));
});
