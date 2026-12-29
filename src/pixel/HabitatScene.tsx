import { useEffect, useState } from 'react';
import type { Habitat } from '../engine/species';
import './habitat.css';
const palettes = {
  reef: {
    top: '#238cba',
    bottom: '#123f79',
    far: '#23618a',
    rock: '#456f93',
    edge: '#709ab0',
    sand: '#e5b97d',
    shadow: '#b58a62',
    plant: '#36b49a',
    tip: '#83dfb1',
    coral: '#e46c9e',
  },
  fresh: {
    top: '#3b9988',
    bottom: '#164c51',
    far: '#286b62',
    rock: '#536e59',
    edge: '#84936b',
    sand: '#b6a57a',
    shadow: '#807854',
    plant: '#368a50',
    tip: '#9bc85d',
    coral: '#719e48',
  },
  ocean: {
    top: '#315da1',
    bottom: '#141d4d',
    far: '#263969',
    rock: '#414a78',
    edge: '#6573a0',
    sand: '#8c91b3',
    shadow: '#62678e',
    plant: '#427ca0',
    tip: '#7bd5dd',
    coral: '#9c79cf',
  },
};
function Rock({ x, y, s, c, e }: { x: number; y: number; s: number; c: string; e: string }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <path d="M0 16V9H4V4H10V0H21V3H28V8H32V16Z" fill={c} />
      <path d="M4 9V5H11V2H21V5H26V8H16V6H10V9Z" fill={e} />
      <path d="M8 12H14V14H8ZM23 10H27V13H23Z" fill="#172b49" opacity=".3" />
    </g>
  );
}
function Plant({ x, y, s, c, t }: { x: number; y: number; s: number; c: string; t: string }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <g className="scene-sway">
        <path
          d="M10 0V-12H6V-20H2V-30H6V-24H10V-17H14V-35H18V-43H22V-33H18V-17H22V-25H26V-31H30V-22H26V-13H22V0Z"
          fill={c}
        />
        <path d="M14 -35H18V-18H14ZM2 -30H6V-24H2ZM26 -31H30V-24H26Z" fill={t} />
      </g>
    </g>
  );
}
function Coral({ x, y, s, c }: { x: number; y: number; s: number; c: string }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <g className="scene-coral">
        <path
          d="M12 0V-10H4V-17H0V-27H5V-20H9V-15H12V-33H17V-39H22V-31H18V-18H23V-24H28V-32H33V-22H28V-13H22V0Z"
          fill={c}
        />
        <path
          d="M0 -27H5V-23H0ZM17 -39H22V-35H17ZM28 -32H33V-28H28Z"
          fill="#ffd1df"
          opacity=".65"
        />
      </g>
    </g>
  );
}
export function daylight(date: Date): number {
  const hour = date.getHours() + date.getMinutes() / 60;
  if (hour >= 6 && hour < 8) return 0.72 + (hour - 6) * 0.14;
  if (hour >= 8 && hour < 18) return 1;
  if (hour >= 18 && hour < 20) return 1 - (hour - 18) * 0.14;
  return 0.72;
}
export default function HabitatScene({ habitat }: { habitat: Habitat }) {
  const p = palettes[habitat];
  const [light, setLight] = useState(() => {return daylight(new Date())});
  useEffect(() => {
    const timer = window.setInterval(() => {return setLight(daylight(new Date()))}, 30000);
    return () => {return window.clearInterval(timer)};
  }, []);
  return (
    <div
      className={'habitat-scene scene-' + habitat}
      aria-hidden="true"
      style={{
        background: 'linear-gradient(' + p.top + ',' + p.bottom + ')',
        filter: 'brightness(' + light + ')',
        transition: 'filter 30s linear',
      }}
    >
      <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges">
        <g opacity=".35" fill={p.far}>
          <path d="M0 130V75H12V61H28V49H48V63H60V91H75V130ZM320 130V55H301V40H281V50H266V70H249V98H232V130Z" />
          <path d="M95 146V115H109V99H124V88H152V99H167V119H182V146H164V120H150V110H128V120H116V146Z" />
        </g>
        <g className="scene-rays" fill="#d9ffff" opacity=".10">
          <path d="M35 0H55L130 145H96ZM132 0H149L192 150H165ZM242 0H260L238 140H211Z" />
        </g>
        <path d="M0 151H35V147H82V150H124V145H180V149H230V146H277V150H320V180H0Z" fill={p.sand} />
        <path
          d="M0 169H55V165H97V170H151V164H203V168H260V164H320V180H0Z"
          fill={p.shadow}
          opacity=".45"
        />
        {Array.from({ length: 45 }, (_, i) => {return (
          <rect
            key={i}
            x={(i * 73 + 11) % 320}
            y={153 + ((i * 17) % 25)}
            width={(i % 3) + 1}
            height="1"
            fill={i % 2 ? p.shadow : '#fff1cc'}
            opacity=".55"
          />
        )})}
        <Rock x={4} y={139} s={1.3} c={p.rock} e={p.edge} />
        <Rock x={270} y={141} s={1.4} c={p.rock} e={p.edge} />
        <Rock x={91} y={150} s={0.65} c={p.rock} e={p.edge} />
        <Rock x={222} y={151} s={0.7} c={p.rock} e={p.edge} />
        {habitat === 'fresh' ? (
          <>
            <path
              d="M31 156V148H48V140H65V132H81V124H89V130H83V139H70V147H54V155Z"
              fill="#69533d"
            />
            <path d="M40 148H53V143H66V135H80V129H84V133H73V142H60V150H40Z" fill="#a28758" />
            <Plant x={46} y={150} s={1.2} c={p.plant} t={p.tip} />
            <Plant x={238} y={155} s={1.5} c={p.plant} t={p.tip} />
          </>
        ) : habitat === 'reef' ? (
          <>
            <Coral x={38} y={151} s={1.1} c={p.coral} />
            <Coral x={258} y={152} s={1.3} c="#f39a83" />
            <path
              d="M186 159H190V154H194V159H200V163H195V169H191V165H185V162H181V159Z"
              fill="#ed936d"
            />
          </>
        ) : (
          <>
            <Coral x={35} y={151} s={0.9} c={p.coral} />
            <Coral x={264} y={153} s={1.1} c={p.coral} />
            {[45, 63, 275, 290].map((x, i) => {return (
              <rect
                className="scene-glow"
                key={x}
                x={x}
                y={125 + (i % 2) * 9}
                width="3"
                height="3"
                fill="#a9fff4"
              />
            )})}
          </>
        )}
        <Plant x={0} y={155} s={1.5} c={p.plant} t={p.tip} />
        <Plant x={296} y={155} s={1.4} c={p.plant} t={p.tip} />
        <Plant x={75} y={153} s={0.6} c={p.plant} t={p.tip} />
      </svg>
      {Array.from({ length: 12 }, (_, i) => {return (
        <i
          className="scene-bubble"
          key={i}
          style={{
            left: ((i * 29 + 7) % 100) + '%',
            width: 4 + (i % 3) * 2,
            height: 4 + (i % 3) * 2,
            animationDelay: -i * 1.7 + 's',
            animationDuration: 9 + (i % 4) * 2 + 's',
          }}
        />
      )})}
    </div>
  );
}
