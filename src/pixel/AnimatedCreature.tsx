import { useEffect, useState } from 'react';
import { pixelSprite } from './sprites';
import type { SpeciesId } from '../engine/species';
import type { Care } from '../engine/creature';
import './motion.css';
const timing: Record<SpeciesId, number> = {
  finn: 180,
  bubbles: 230,
  nola: 230,
  shelly: 320,
  inky: 220,
  jelly: 300,
  sunny: 260,
  cherry: 140,
  eli: 150,
};
// Local pixel displacement, preserving the original face and palette.
function frame(id: SpeciesId, phase: number): string {
  const uri = pixelSprite(id),
    svg = decodeURIComponent(uri.slice(uri.indexOf(',') + 1));
  const dims = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
  if (!dims) return uri;
  const w = Number(dims[1]),
    h = Number(dims[2]),
    wave = [0, 1, 0, -1][phase % 4];
  const result = svg.replace(
    /<rect x="(\d+)" y="(\d+)" width="1" height="1" fill="([^"]+)"\/>/g,
    (_match: string, xs: string, ys: string, color: string) => {
      let x = Number(xs),
        y = Number(ys);
      const u = x / w,
        v = y / h;
      switch (id) {
        case 'eli':
          if (u < 0.7)
            y += Math.round(Math.sin(u * 10 - (phase * Math.PI) / 2) * (1 - u / 0.7) * 2);
          break;
        case 'finn':
          if (u < 0.23) y += Math.round(wave * (1 - u / 0.23) * 2);
          break;
        case 'nola':
        case 'bubbles':
          if (v < 0.62 && (u < 0.25 || u > 0.75))
            y += Math.round(wave * (u < 0.25 ? 1 : -1) * Math.abs(u - 0.5) * 3);
          else if (v > 0.8) y += Math.round(wave * (u < 0.5 ? 1 : -1));
          break;
        case 'shelly':
          if (v > 0.68) y += Math.round(wave * (u < 0.55 ? 2 : -1));
          break;
        case 'inky':
          if (v > 0.66) x += Math.round(wave * Math.sin(u * 19) * (v - 0.66) * 6);
          break;
        case 'jelly':
          if (v > 0.55) x += Math.round(wave * Math.sin(u * 15) * (v - 0.55) * 6);
          else if (v < 0.45) y += Math.round(wave * (0.45 - v) * 3);
          break;
        case 'sunny':
          if (u > 0.72 && v > 0.38 && v < 0.7) x += wave;
          else if (v > 0.8) x += Math.round(wave * (v - 0.8) * 7);
          break;
        case 'cherry':
          if (v < 0.24 && u < 0.55) y += wave;
          else if (v > 0.67 && u < 0.6) x += Math.round(wave * Math.sin(u * 20));
          break;
      }
      return '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + color + '"/>';
    },
  );
  return (
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      result.replace(/viewBox="0 0 \d+ \d+"/, 'viewBox="-2 -2 ' + (w + 4) + ' ' + (h + 4) + '"'),
    )
  );
}
const cache = new Map<SpeciesId, string[]>();
export function animationFrames(id: SpeciesId): string[] {
  let frames = cache.get(id);
  if (!frames) {
    frames = [0, 1, 2, 3].map((p) => {return frame(id, p)});
    cache.set(id, frames);
  }
  return frames;
}
const mouth: Record<SpeciesId, [number, number]> = {
  finn: [0.7, 0.6],
  bubbles: [0.5, 0.59],
  nola: [0.5, 0.59],
  shelly: [0.79, 0.47],
  inky: [0.5, 0.5],
  jelly: [0.51, 0.36],
  sunny: [0.43, 0.43],
  cherry: [14 / 38, 18 / 33],
  eli: [0.9, 0.6],
};
export function mouthAnchor(id: SpeciesId): [number, number] {
  const svg = decodeURIComponent(animationFrames(id)[0].split(',')[1]);
  const m = svg.match(/viewBox="-2 -2 (\d+) (\d+)"/);
  if (!m) return mouth[id];
  const w = Number(m[1]),
    h = Number(m[2]),
    [u, v] = mouth[id];
  return id === 'cherry'
    ? [16.5 / w, 21 / h]
    : [(Math.round((w - 4) * u) + 3) / w, (Math.round((h - 4) * v) + 3) / h];
}
const bites = new Map<SpeciesId, string>();
function biteFrame(id: SpeciesId): string {
  const old = bites.get(id);
  if (old) return old;
  const uri = animationFrames(id)[0],
    svg = decodeURIComponent(uri.slice(uri.indexOf(',') + 1)),
    m = svg.match(/viewBox="-2 -2 (\d+) (\d+)"/);
  if (!m) return uri;
  const [u, v] = mouth[id],
    x = Math.round((Number(m[1]) - 4) * u),
    y = Math.round((Number(m[2]) - 4) * v);
  const patch =
    id === 'cherry'
      ? '<path d="M12 17H17V20H16V21H13V20H12Z" fill="#fc566f"/><path d="M13 18H16V20H13Z" fill="#29162e"/><rect x="14" y="19" width="1" height="1" fill="#f88ba6"/>'
      : '<path d="M' +
        (x - 1) +
        ' ' +
        (y - 1) +
        'h3v1h1v2h-1v1h-3v-1h-1v-2h1z" fill="#29162e"/><rect x="' +
        x +
        '" y="' +
        (y + 1) +
        '" width="2" height="1" fill="#f88ba6"/>';
  const result =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(svg.replace('</svg>', patch + '</svg>'));
  bites.set(id, result);
  return result;
}
export default function AnimatedCreature({
  id,
  action,
  sequence,
  resting = false,
  biting = false,
  sad = false,
}: {
  id: SpeciesId;
  action?: Care;
  sequence?: number;
  resting?: boolean;
  biting?: boolean;
  sad?: boolean;
}) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    function sync() {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
      setPhase(0);
      if (!media.matches && !resting)
        timer = window.setInterval(() => {return setPhase((p) => {return (p + 1) % 4})}, timing[id]);
    }
    // `sync` resets to frame 0 synchronously; intentional on mount and on media/resting change.
    /* eslint-disable-next-line @eslint-react/set-state-in-effect */
    sync();
    media.addEventListener('change', sync);
    return () => {
      if (timer !== undefined) window.clearInterval(timer);
      media.removeEventListener('change', sync);
    };
  }, [id, resting]);
  return (
    <span className={'creature-motion motion-' + id + (sad ? ' creature-sad' : '')}>
      <span
        key={sequence ?? 0}
        className={'creature-reaction ' + (action ? 'react-' + action : '')}
      >
        <img src={biting ? biteFrame(id) : animationFrames(id)[phase]} alt="" draggable={false} />
      </span>
    </span>
  );
}
