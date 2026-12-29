import { playSound } from '../engine/audio';
import { useState, useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import './playtime.css';
export type ToyPoint = { x: number; y: number };
export type Game = 'bubbles' | 'toy';
export default function Playtime({
  game,
  toy,
  onToy,
  onReward,
  onClose,
  onChase,
  players,
}: {
  game: Game;
  toy: ToyPoint;
  onToy: (p: ToyPoint) => void;
  onReward: () => void;
  onClose: () => void;
  onChase: (id: string, point: ToyPoint) => void;
  players: string[];
}) {
  const [targetBubble, setTargetBubble] = useState<number | null>(null);
  const [popped, setPopped] = useState(0);
  const [round, setRound] = useState(0);
  const [gone, setGone] = useState<number[]>([]);
  const [splashes, setSplashes] = useState<{ id: number; x: number; y: number; color: string }[]>(
    [],
  );
  const [friendPops, setFriendPops] = useState(0);
  const hostRef = useRef<HTMLDivElement>(null),
    goneRef = useRef<number[]>([]),
    serialRef = useRef(0),
    turnRef = useRef(0);
  const latestRef = useRef({ onChase, onReward, players });
  latestRef.current = { onChase, onReward, players };
  const colors = ['#d68edc', '#76e5d2', '#ffd284'];
  function locate(i: number) {
    const el = hostRef.current,
      b = el?.querySelector<HTMLElement>('[data-bubble="' + i + '"]');
    if (!el || !b) return;
    const r = el.getBoundingClientRect(),
      q = b.getBoundingClientRect();
    return {
      x: ((q.left + q.width / 2 - r.left) / r.width) * 100,
      y: ((q.top + q.height / 2 - r.top) / r.height) * 100,
    };
  }
  useEffect(() => {
    if (game !== 'bubbles') return;
    let chase: number | undefined;
    const timer = window.setInterval(() => {
      const ids = latestRef.current.players;
      if (!ids.length) return;
      const i = [0, 1, 2, 3, 4].find((n) => {return !goneRef.current.includes(n)});
      if (i === undefined) return;
      const point = locate(i);
      if (!point) return;
      const id = ids[turnRef.current++ % ids.length];
      setTargetBubble(i);
      latestRef.current.onChase(id, point);
      chase = window.setTimeout(() => {
        setTargetBubble(null);
        if (goneRef.current.includes(i)) return;
        const bubble = hostRef.current?.querySelector('[data-bubble="' + i + '"]'),
          creature = hostRef.current?.parentElement?.querySelector(
            id === 'nola'
              ? '[data-creature="nola"] img'
              : '[data-creature="' + id + '"] > .sprite-button img',
          );
        if (!bubble || !creature) return;
        const b = bubble.getBoundingClientRect(),
          c = creature.getBoundingClientRect();
        if (
          b.left < c.right + 12 &&
          b.right > c.left - 12 &&
          b.top < c.bottom + 12 &&
          b.bottom > c.top - 12
        )
          pop(i, true);
      }, 1200);
    }, 3200);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(chase);
    };
    // `pop` is recreated each render; the effect reads live state through refs instead.
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [game, round]);
  function move(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    onToy({
      x: Math.max(8, Math.min(92, ((e.clientX - r.left) / r.width) * 100)),
      y: Math.max(12, Math.min(85, ((e.clientY - r.top) / r.height) * 100)),
    });
  }
  function pop(i: number, friend = false) {
    if (goneRef.current.includes(i)) return;
    const point = locate(i);
    if (point)
      setSplashes((s) =>
        {return [...s, { id: ++serialRef.current, ...point, color: colors[i % 3] }].slice(-20)},
      );
    playSound('pop');
    const next = [...goneRef.current, i];
    goneRef.current = next;
    setGone(next);
    setPopped((n) => {return n + 1});
    if (friend) setFriendPops((n) => {return n + 1});
    if (next.length === 5) {
      latestRef.current.onReward();
      setRound((n) => {return n + 1});
      goneRef.current = [];
      setGone([]);
    }
  }
  return (
    <div
      ref={hostRef}
      className={'playtime game-' + game}
      onPointerDown={
        game === 'toy'
          ? (e) => {
              if ((e.target as HTMLElement).closest('button')) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              move(e);
            }
          : undefined
      }
      onPointerMove={
        game === 'toy'
          ? (e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
            }
          : undefined
      }
      onPointerUp={
        game === 'toy'
          ? (e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
                playSound('toy');
                onReward();
              }
            }
          : undefined
      }
    >
      <div className="game-hud">
        <span>
          {game === 'bubbles'
            ? 'Together: ' + popped + ' · Friends: ' + friendPops
            : 'Drag the toy!'}
        </span>
        <button onClick={onClose}>Done</button>
      </div>
      {game === 'bubbles' ? (
        Array.from({ length: 5 }, (_, i) =>
          {return gone.includes(i) ? null : (
            <button
              key={round + '-' + i}
              data-bubble={i}
              className="play-bubble"
              aria-label={'Pop bubble ' + (i + 1)}
              style={{
                left: 12 + ((i * 19 + round * 7) % 76) + '%',
                top: 25 + (i % 3) * 20 + '%',
                animationDelay: -i * 0.7 + 's',
                animationPlayState: targetBubble === i ? 'paused' : 'running',
                backgroundColor: ['#d68edc', '#76e5d2', '#ffd284'][i % 3],
              }}
              onClick={() => {return pop(i)}}
            >
              ✧
            </button>
          )},
        )
      ) : (
        <>
          <span
            className="ocean-toy"
            style={{ left: toy.x + '%', top: toy.y + '%' }}
            aria-hidden="true"
          >
            ★
          </span>
          <button
            className="toy-keyboard"
            onClick={() => {
              onToy({ x: 15 + Math.random() * 70, y: 20 + Math.random() * 60 });
              onReward();
            }}
          >
            Move toy
          </button>
        </>
      )}
      {splashes.map((s) => {return (
        <span
          key={s.id}
          className="bubble-splash"
          style={{ left: s.x + '%', top: s.y + '%', color: s.color }}
          onAnimationEnd={() => {return setSplashes((old) => {return old.filter((v) => {return v.id !== s.id})})}}
          aria-hidden="true"
        >
          {Array.from({ length: 8 }, (_, i) => {return (
            <i
              key={i}
              style={
                {
                  '--dx': Math.cos((i * Math.PI) / 4) * 34 + 'px',
                  '--dy': Math.sin((i * Math.PI) / 4) * 34 + 'px',
                } as CSSProperties
              }
            />
          )})}
        </span>
      )})}
    </div>
  );
}
