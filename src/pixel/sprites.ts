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
 if(id==='finn')return finnAsset;
 const colors=Object.fromEntries([... 'oawkhpmrg'].map((key,i)=>[key,palettes[id][i]]));
 const pixels=art[id].flatMap((row,y)=>[...row].map((c,x)=>colors[c]?'<rect x="'+(x+1)+'" y="'+(y+1)+'" width="1" height="1" fill="'+colors[c]+'"/>':'')).join('');
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 16" shape-rendering="crispEdges">'+pixels+'</svg>');
}


// Finn extracted from the approved character sheet, sampled at native pixel scale.
const finnRows=["..........................................................","..............................FFFFFFFF....................","............................FFENOONNOF....................","...........................SFFEPPNOPPOR...................","..........................FFFNMCCPPCCCCFF.................","..........................FFNNMHHLMHHHCPO.................",".................FFFFFFFFSFFNPHHHDJHHHCNOF................","...............FFFFFFFFFFFONHHJJHDDHJDDHHP................","..............QEENNPOOPPFFPPGHJJHDDHJHDDCP................",".............TSFNNNNPPPNPNPNCHHJJHDDJHHDCOP...............",".............ERNPPHHHHHDNNPNHHHDJHCDJHDDHPRFFFFF..........",".............ENNCGJHHHHHGCPPCDHHJJGHJHHDCPPPOOOFF.........",".............EPNCDJJDHHHHGPNMMMMJJAAAAAAAJMPNNPFFS........","......EQLQLLEEONGHHHHJHGMNNNMMAAAAAAABBBBCCCCCCPOFF.......","....EEEPNNPPEEOPCHHHHJMMMHGGJKAAAAAAAGHHHCCCCCCCCOOF......","....ENNPMMMMPPFFNNJJHMNMMCHGAAAAAAABGHHHHDDHDDCCCNNFF.....","....NNNNHHHHNPFFQQJJMJJHDDCGAAAAAACGHHHHHHHHHHHHHCCPFF....",".EEENNMCDDDHCHNOEFNNNCDHHDBAAAAAAAGHHHHHHHHDDHHHHCCNFF....",".EPONPMHHHHDDHPNEENMGDDDDDBAAAAAGHHHHHHHHDDDDHHHHDDJPOF...",".EPPPJJJDDDDCAAANNJHDHHDCAAAAAAHHHHHDHHHDDDDHHHHHHDCPPF...",".EPPPJJJJJJHCAAANNJHHHHHGAAAAAAGDHDGGGHDDDHHHHHDCHHCPPFFF.",".EPPPDHHHHJJAAAANNCHHHHHJAAAAACDDDGPPPNCDDDDDHHCPNPHHHOOF.",".EPPNDDDHHDCAAAANNCDHHHHGAAAAACHHHGNOOMGHHDDDDJPPRNPCCOPF.",".EPPPJJJJJJJAAAANNCDHHHHGAAAAAGHDGPEALPPCDHDDCJONAEOCDPOF.",".EPPPJJJJJJJAAAANNCDHHHHGAAAAAGHHGPEALPPCDDDDDJPNAEPCDOOF.",".EPPOHHHHHHGAAAANNCDHHHHGAAAAAGHHGOOPPPPCHDDHHJPPPPPCDPOF.",".EPPPHHHHHHGAAAANNGDDDHHGAAAAAGHHGPPPPPPCDDHDHJPPPPPCDPPF.",".EPPODHHHHJJAAAAOPJJHJNMMLEAAACDHGPPPPPPCDHHHHJPPPPPCHOPF.",".EPPOHHHJJJJAAAANNJJJMPPPPEAAAGHHGGPPPNCHPHGLHHCPPPIKGPPF.",".ERPNNMJHHHHJAAENNJJNPCDHHHJAACGYYYYYGHHHPPPPCDHGEYYYBPPF.",".EEENPMDDHDDJAEAAEJJNNCHHHHJAAGGYYYYYGHHHDDCCHDHGEYYYBOPF.","...EPPMJGJJJJMPPEEJNNJJJJDDHGAAGBYYYYGDHHDDHHHHHCEYYPPF...","...EEOOPJJJJPOOPEEJPPJJJJHHHJAAIGKEEHHHHDDDDHHHHDGBKNPF...","....EEFPPPPPNFFPOJJPPCDHHHJJJAAAAJHHHHHDDDDDDHDHHHJOXF....",".....EFPOPPPFFFOPJJPPDDHHHJJJAAAAJJCHDDDDHHHHDDDHJJOXF....","......FFFFFFEPOJJJJPPJJJJHHHHMLAAAAJJJJJJJJJJJJJNPPFFF....","............EPPCHHCJNNGHHHDJMPMEEEABBBJJJJJJNNNNPPPF......","............FPPCDDDJNNCHHHDJNNXEEEAAEAJJJJJJPPPOFFF.......","............EPOJJJJHJJPPONPPJJJJJJJJNNNPPOOPFFFFFQ........","............EFFPOJJHJMPPPPPPJJJJJJJJNNOPOPPOFF............","...............OOJJJJMPPPPPNGHJHJJJJOOFFFFFF..............","...............FPPPOOPFFFFPPPNCDJJMPO.....................","................SSSSSSFFSFPPONCHJJNPF.....................","..................FF.......FOPPPPORS......................","...........................FOPPOOPR.......................","...........................XFFFFF.........................",".........................................................."];
const finnPalette=["#fdfcfb","#fcbf64","#fc8b03","#fe8b00","#bddade","#4bdbf1","#fd8803","#fd8800","#fd8019","#fd6408","#f9751b","#976e48","#4e1711","#110518","#0b0718","#0a0113","#032f6f","#040f2b","#013574","#012d6c","#012a6a","#012867","#012764","#012156","#ff8bdc"];
const finnAsset=(()=>{const rects=finnRows.flatMap((row,y)=>[...row].map((c,x)=>{const i=c.charCodeAt(0)-65;return i>=0&&i<finnPalette.length?'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+finnPalette[i]+'"/>':''})).join('');return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="58" height="47" viewBox="0 0 58 47" shape-rendering="crispEdges">'+rects+'</svg>');})();
