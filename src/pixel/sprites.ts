import { referenceSprite } from './referenceSprites';
import type { SpeciesId } from '../engine/species';
export function pixelSprite(id: SpeciesId): string {
  if (id === 'nola') {
    const uri = referenceSprite('bubbles');
    const svg = decodeURIComponent(uri.slice(uri.indexOf(',') + 1)).replace(
      /fill="(#[0-9a-f]{6})"/gi,
      (_, hex: string) => {
        const palette: Record<string, string> = {
          '300445': '#100e17',
          fcbdf1: '#45434f',
          fcb1ee: '#292833',
          f9bcf5: '#625d70',
          ecc0f6: '#55515f',
          fc8adc: '#393541',
          fc56b4: '#d52b45',
          f088d9: '#55505f',
          ae208c: '#a51d35',
          '5b0865': '#521323',
          '291a69': '#171620',
        };
        return 'fill="' + (palette[hex.slice(1).toLowerCase()] ?? hex) + '"';
      },
    );
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  return id === 'finn' ? finnAsset : referenceSprite(id);
}
// Finn extracted from the approved character sheet, sampled at native pixel scale.
const finnRows = [
  '..........................................................',
  '..............................FFFFFFFF....................',
  '............................FFENOONNOF....................',
  '...........................SFFEPPNOPPOR...................',
  '..........................FFFNMCCPPCCCCFF.................',
  '..........................FFNNMHHLMHHHCPO.................',
  '.................FFFFFFFFSFFNPHHHDJHHHCNOF................',
  '...............FFFFFFFFFFFONHHJJHDDHJDDHHP................',
  '..............QEENNPOOPPFFPPGHJJHDDHJHDDCP................',
  '.............TSFNNNNPPPNPNPNCHHJJHDDJHHDCOP...............',
  '.............ERNPPHHHHHDNNPNHHHDJHCDJHDDHPRFFFFF..........',
  '.............ENNCGJHHHHHGCPPCDHHJJGHJHHDCPPPOOOFF.........',
  '.............EPNCDJJDHHHHGPNMMMMJJAAAAAAAJMPNNPFFS........',
  '......EQLQLLEEONGHHHHJHGMNNNMMAAAAAAABBBBCCCCCCPOFF.......',
  '....EEEPNNPPEEOPCHHHHJMMMHGGJKAAAAAAAGHHHCCCCCCCCOOF......',
  '....ENNPMMMMPPFFNNJJHMNMMCHGAAAAAAABGHHHHDDHDDCCCNNFF.....',
  '....NNNNHHHHNPFFQQJJMJJHDDCGAAAAAACGHHHHHHHHHHHHHCCPFF....',
  '.EEENNMCDDDHCHNOEFNNNCDHHDBAAAAAAAGHHHHHHHHDDHHHHCCNFF....',
  '.EPONPMHHHHDDHPNEENMGDDDDDBAAAAAGHHHHHHHHDDDDHHHHDDJPOF...',
  '.EPPPJJJDDDDCAAANNJHDHHDCAAAAAAHHHHHDHHHDDDDHHHHHHDCPPF...',
  '.EPPPJJJJJJHCAAANNJHHHHHGAAAAAAGDHDGGGHDDDHHHHHDCHHCPPFFF.',
  '.EPPPDHHHHJJAAAANNCHHHHHJAAAAACDDDGPPPNCDDDDDHHCPNPHHHOOF.',
  '.EPPNDDDHHDCAAAANNCDHHHHGAAAAACHHHGNOOMGHHDDDDJPPRNPCCOPF.',
  '.EPPPJJJJJJJAAAANNCDHHHHGAAAAAGHDGPEALPPCDHDDCJONAEOCDPOF.',
  '.EPPPJJJJJJJAAAANNCDHHHHGAAAAAGHHGPEALPPCDDDDDJPNAEPCDOOF.',
  '.EPPOHHHHHHGAAAANNCDHHHHGAAAAAGHHGOOPPPPCHDDHHJPPPPPCDPOF.',
  '.EPPPHHHHHHGAAAANNGDDDHHGAAAAAGHHGPPPPPPCDDHDHJPPPPPCDPPF.',
  '.EPPODHHHHJJAAAAOPJJHJNMMLEAAACDHGPPPPPPCDHHHHJPPPPPCHOPF.',
  '.EPPOHHHJJJJAAAANNJJJMPPPPEAAAGHHGGPPPNCHPHGLHHCPPPIKGPPF.',
  '.ERPNNMJHHHHJAAENNJJNPCDHHHJAACGYYYYYGHHHPPPPCDHGEYYYBPPF.',
  '.EEENPMDDHDDJAEAAEJJNNCHHHHJAAGGYYYYYGHHHDDCCHDHGEYYYBOPF.',
  '...EPPMJGJJJJMPPEEJNNJJJJDDHGAAGBYYYYGDHHDDHHHHHCEYYPPF...',
  '...EEOOPJJJJPOOPEEJPPJJJJHHHJAAIGKEEHHHHDDDDHHHHDGBKNPF...',
  '....EEFPPPPPNFFPOJJPPCDHHHJJJAAAAJHHHHHDDDDDDHDHHHJOXF....',
  '.....EFPOPPPFFFOPJJPPDDHHHJJJAAAAJJCHDDDDHHHHDDDHJJOXF....',
  '......FFFFFFEPOJJJJPPJJJJHHHHMLAAAAJJJJJJJJJJJJJNPPFFF....',
  '............EPPCHHCJNNGHHHDJMPMEEEABBBJJJJJJNNNNPPPF......',
  '............FPPCDDDJNNCHHHDJNNXEEEAAEAJJJJJJPPPOFFF.......',
  '............EPOJJJJHJJPPONPPJJJJJJJJNNNPPOOPFFFFFQ........',
  '............EFFPOJJHJMPPPPPPJJJJJJJJNNOPOPPOFF............',
  '...............OOJJJJMPPPPPNGHJHJJJJOOFFFFFF..............',
  '...............FPPPOOPFFFFPPPNCDJJMPO.....................',
  '................SSSSSSFFSFPPONCHJJNPF.....................',
  '..................FF.......FOPPPPORS......................',
  '...........................FOPPOOPR.......................',
  '...........................XFFFFF.........................',
  '..........................................................',
];
const finnPalette = [
  '#fdfcfb',
  '#fcbf64',
  '#fc8b03',
  '#fe8b00',
  '#bddade',
  '#4bdbf1',
  '#fd8803',
  '#fd8800',
  '#fd8019',
  '#fd6408',
  '#f9751b',
  '#976e48',
  '#4e1711',
  '#110518',
  '#0b0718',
  '#0a0113',
  '#032f6f',
  '#040f2b',
  '#013574',
  '#012d6c',
  '#012a6a',
  '#012867',
  '#012764',
  '#012156',
  '#ff8bdc',
];
const finnAsset = (() => {
  const rects = finnRows
    .flatMap((row, y) =>
      {return [...row].map((c, x) => {
        const i = c.charCodeAt(0) - 65;
        return i >= 0 && i < finnPalette.length
          ? '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + finnPalette[i] + '"/>'
          : '';
      })},
    )
    .join('');
  return (
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="58" height="47" viewBox="0 0 58 47" shape-rendering="crispEdges">' +
        rects +
        '</svg>',
    )
  );
})();
