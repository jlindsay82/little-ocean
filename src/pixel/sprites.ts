import type {SpeciesId} from '../engine/species';
// Original hand-authored pixel sprites. Each character uses a limited palette.
const art:Record<SpeciesId,string[]>={
finn:[
'.......ooo........','......oaaao.......','..oo.oaaaaao......','.oaaowwaaaaao.....','oaaowwwaoaaoao....','oaaowwwaakaoao....','oaaowwwaahaaoo....','.oaaowwaapamao....','..oo.oaaoaaaao....','......oaaaao......','.......oooo.......'],
bubbles:[
'..pp.........pp...','.prrp.......prrp..','..prrp.....prrp...','pp.prppppppprp.pp.','prppaaaaaaaaapprp.','.prpaaakaaakaapr..','..ppaaahaaahaapp..','...paapammapaap...','...paaaaaaaaaap...','..pppppppppppppp..','..paap....paap....','...pp......pp.....'],
shelly:[
'............oooo..','...........oggggo.','....oooo..ogkgkgo.','..ooaaaaoogghghgo.','.oawaaawaogpgmgo..','oaaawaaaaooggggo..','oawaaawaaaoooo....','.oaaaaaaaooggo....','..ooooooooggo.....','...oggo.oggo......','....oo...oo.......'],
inky:[
'.....oooooo.......','...ooaaaaaaoo.....','..oawaaaaaaaao....','..oaaaaaaaaaao....','..oaakaaakaaao....','..oaahaaahaaao....','..oaapamma pao....','...oaaaaaaaao.....','.ooaaoaoaoaaoo....','oaaaoaaoaaoaaao...','.ooo.oo.oo.ooo....'],
jelly:[
'.....oooooo.......','...ooaaaaaaoo.....','..oawwaaaaaaao....','.oawaaaaaaaaaao...','.oaakaaaakaaaao...','.oaahaaaahaaaao...','.oaapamma paaao...','..oooooooooooo....','...a.a.a.a.a......','..a..a..a..a......','..a...a..a..a.....','...a..a...a.......'],
sunny:[
'......oooo........','.....oaaaao.......','....oawakaao......','..oooaaahaao......','.oaaaaaapmao......','..ooooaaaao.......','.....oaaaooo......','.....owaaaoao.....','.....owaaaoao.....','......oaaaoo......','.......oaao.......','....oo.oaao.......','...oaaoaao........','....ooooo.........'],
cherry:[
'..oo..............','.o..o..oo.........','.....oo..o........','....oooooo........','...oaaawaaoo......','..oakaaawaaao.....','..oahkapaawaoo....','...oahmaaawaaao...','....oooooawaao....','.....a.a.oaaao....','....a.a.oaaoo.....','........ooo.......']
};
const palettes:Record<SpeciesId,string[]>={
finn:['#402038','#ff9d22','#fff3db','#15152d','#ffffff','#ff83a8','#703344','#ffb54b','#ff9d22'],
bubbles:['#7c285d','#ffb8e4','#ffe2f2','#281633','#ffffff','#c94792','#793454','#e855a8','#ffb8e4'],
shelly:['#214c40','#c88036','#ffe29a','#172c30','#ffffff','#ff9db7','#244a32','#b67b39','#9de56b'],
inky:['#432568','#bc59ee','#eab5ff','#221534','#ffffff','#ff8dd6','#53246c','#a03cc5','#bc59ee'],
jelly:['#31539a','#a9a0ff','#e7eaff','#201d45','#ffffff','#ff9ddd','#503d80','#9d85f4','#a9a0ff'],
sunny:['#684326','#ffcf38','#fff4a5','#282036','#ffffff','#ff9bb1','#8c5228','#f5a928','#ffcf38'],
cherry:['#702b49','#ff637d','#ffd7d9','#29172b','#ffffff','#ff9db9','#78324b','#e64b68','#ff637d']
};
export function pixelSprite(id:SpeciesId):string{
 if(id==='finn')return detailedFinn();
 const colors=Object.fromEntries([... 'oawkhpmrg'].map((key,i)=>[key,palettes[id][i]]));
 const pixels=art[id].flatMap((row,y)=>[...row].map((c,x)=>colors[c]?'<rect x="'+(x+1)+'" y="'+(y+1)+'" width="1" height="1" fill="'+colors[c]+'"/>':'')).join('');
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 16" shape-rendering="crispEdges">'+pixels+'</svg>');
}

// 48 x 32 native pixel canvas. Rasterize shapes at native resolution, not at display size.
function detailedFinn():string {
 const W=48,H=32, pixels=Array.from({length:H},()=>Array<string>(W).fill(''));
 const ink='#291d38',orange='#ff9820',shade='#e45a16',light='#ffc34b',white='#fff7e6',cream='#e0d9df';
 function ellipse(cx:number,cy:number,rx:number,ry:number,color:string){for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)pixels[y][x]=color;}
 function poly(points:number[][],color:string){for(let y=0;y<H;y++)for(let x=0;x<W;x++){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [a,b]=points[i],[c,d]=points[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;}if(inside)pixels[y][x]=color;}}
 poly([[15,13],[3,6],[1,8],[1,25],[4,27],[15,20]],ink);
 poly([[13,15],[4,9],[3,10],[3,24],[5,24],[13,19]],shade);
 poly([[10,14],[4,11],[4,21],[10,18]],orange);
 ellipse(23,7,9,6,ink);ellipse(23,7,7,4,orange);ellipse(22,5,5,2,light);
 ellipse(27,17,19,13,ink);ellipse(27,17,17,11,orange);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(pixels[y][x]===orange&&y>=22)pixels[y][x]=shade;
 for(let y=7;y<=27;y++)for(let x=9;x<39;x++){
  if(![orange,shade].includes(pixels[y][x]))continue;
  const a=x-(13+Math.floor(Math.abs(y-17)/4)),b=x-(26-Math.floor(Math.abs(y-17)/3));
  if((a>=0&&a<=5)||(b>=0&&b<=7))pixels[y][x]=(a===0||a===5||b===0||b===7)?ink:y>22?cream:white;
 }
 ellipse(37,13,5,6,ink);ellipse(36,11,2,2,'#ffffff');ellipse(39,16,1,1,'#b7b0df');
 ellipse(40,20,3,2,'#ff859b');
 poly([[34,21],[35,23],[38,23],[40,21],[39,24],[35,24]],ink);
 poly([[24,19],[15,23],[16,29],[21,30],[28,24],[28,21]],ink);
 poly([[24,21],[17,24],[18,28],[21,28],[26,24],[26,22]],orange);
 poly([[22,23],[18,25],[19,27],[23,25]],light);
 const rects=pixels.flatMap((row,y)=>row.map((c,x)=>c?'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+c+'"/>':'')).join('');
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="32" viewBox="0 0 48 32" shape-rendering="crispEdges">'+rects+'</svg>');
}
