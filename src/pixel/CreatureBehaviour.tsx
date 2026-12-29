import { playSound } from '../engine/audio';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ToyPoint } from './Playtime';
import AnimatedCreature, { mouthAnchor } from './AnimatedCreature';
import { chooseMood, moodDuration, personalities, type Mood } from '../engine/behaviour';
import { species, type SpeciesId } from '../engine/species';
import type { Care, Creature } from '../engine/creature';
import './behaviour.css';
import './family.css';
type Props = {
  id: SpeciesId;
  chaseId?: string;
  name: string;
  hungry?: boolean;
  partner?: Creature;
  babies?: boolean;
  hearts?: boolean;
  onPartnerPet?: () => void;
  index: number;
  selected: boolean;
  toy?: ToyPoint;
  effect?: { action: Care; seq: number; id?: SpeciesId };
  onPet: () => void;
};
export default function CreatureBehaviour({
  id,
  chaseId,
  name,
  hungry = false,
  partner,
  babies = false,
  hearts = false,
  onPartnerPet,
  index,
  selected,
  toy,
  effect,
  onPet,
}: Props) {
  const [mood, setMood] = useState<Mood>('explore');
  const [tick, setTick] = useState(0);
  const [reaction, setReaction] = useState<Care>();
  const [food, setFood] = useState<'fall' | 'bite' | null>(null);
  const [facing, setFacing] = useState(1);
  const [target, setTarget] = useState({ left: 0, top: 0 });
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const statusLabelRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!selected) return;
    let frame = 0;
    let previous = 0;
    const sync = () => {
      const el = hostRef.current,
        label = statusLabelRef.current;
      if (el && label) {
        const transform = getComputedStyle(el).transform;
        const direction =
          transform === 'none' ? 1 : Math.sign(new DOMMatrixReadOnly(transform).a) || 1;
        if (direction !== previous) {
          label.style.transform = 'scaleX(' + direction + ')';
          previous = direction;
        }
      }
      frame = requestAnimationFrame(sync);
    };
    frame = requestAnimationFrame(sync);
    return () => {return cancelAnimationFrame(frame)};
  }, [selected]);
  const lastRef = useRef<number | undefined>(effect?.seq);
  useEffect(() => {
    if (reaction) return;
    const timer = window.setTimeout(
      () => {
        setMood(chooseMood(id, Math.random()));
        setTick((t) => {return t + 1});
      },
      moodDuration(mood, Math.random()),
    );
    return () => {return window.clearTimeout(timer)};
  }, [id, mood, reaction, tick]);
  useEffect(() => {
    if (!effect) {
      // Intentional reset when there is no active care effect.
      /* eslint-disable @eslint-react/set-state-in-effect */
      setReaction(undefined);
      setFood(null);
      setPosition(null);
      /* eslint-enable @eslint-react/set-state-in-effect */
      return;
    }
    if (lastRef.current === effect.seq) return;
    lastRef.current = effect.seq;
    setMood('happy');
    setReaction(effect.action);
    const timers: number[] = [];
    setFood(null);
    setPosition(null);
    if (effect.action === 'feed') {
      const el = hostRef.current,
        parent = el?.parentElement;
      if (el && parent) {
        const r = el.getBoundingClientRect(),
          p = parent.getBoundingClientRect();
        setPosition({ left: r.left - p.left, top: r.top - p.top + r.height / 2 });
        setFood('fall');
        const button = el.querySelector('button')!;
        const b = button.getBoundingClientRect();
        const [u, v] = mouthAnchor(id);
        const direction = r.left + r.width / 2 < p.left + p.width / 2 === u >= 0.5 ? 1 : -1;
        setFacing(direction);
        timers.push(
          // eslint-disable-next-line @eslint-react/web-api-no-leaked-timeout -- pushed to `timers`, cleared in the effect cleanup below
          window.setTimeout(
            () =>
              {return setPosition({
                left: Math.max(
                  0,
                  Math.min(
                    p.width - r.width,
                    p.width * 0.5 - r.width * (direction === 1 ? 0.68 : 0.32),
                  ),
                ),
                top: p.height * 0.5 + b.height * 0.5 - b.height * 0.62,
              })},
            900,
          ),
        );
        timers.push(
          // eslint-disable-next-line @eslint-react/web-api-no-leaked-timeout -- pushed to `timers`, cleared in the effect cleanup below
          window.setTimeout(() => {
            const img = el.querySelector(
              effect.id === 'nola' ? '.axolotl-partner img' : '.sprite-button img',
            );
            if (img) {
              const box = img.getBoundingClientRect();
              setTarget({
                left:
                  box.left - p.left - parent.clientLeft + box.width * (direction === 1 ? u : 1 - u),
                top: box.top - p.top - parent.clientTop + box.height * v,
              });
            }
            playSound('bite');
            setFood('bite');
          }, 3900),
        );
        // eslint-disable-next-line @eslint-react/web-api-no-leaked-timeout -- pushed to `timers`, cleared in the effect cleanup below
        timers.push(window.setTimeout(() => {return setFood(null)}, 4650));
      }
    }
    const timer = window.setTimeout(
      () => {
        setReaction(undefined);
        setFood(null);
        setPosition(null);
      },
      effect.action === 'feed' ? 5100 : 1500,
    );
    return () => {
      window.clearTimeout(timer);
      timers.forEach((t) => {return window.clearTimeout(t)});
    };
    // Deliberately keyed on `seq` only: this runs exactly once per care action.
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [effect?.seq]);
  const following = !!toy && (!reaction || !!chaseId);
  const chaseButton =
    chaseId &&
    hostRef.current?.querySelector<HTMLElement>(
      chaseId === 'nola' && partner ? '.axolotl-partner' : '.sprite-button',
    );
  const chaseOffset = chaseButton ? chaseButton.offsetLeft + chaseButton.offsetWidth / 2 : 65;
  const chaseVertical =
    chaseButton && hostRef.current
      ? chaseButton.offsetTop + chaseButton.offsetHeight / 2 - hostRef.current.offsetHeight / 2
      : 0;
  const status =
    reaction === 'feed'
      ? 'Snack time!'
      : reaction
        ? 'Enjoying your company'
        : hungry
          ? 'Feeling hungry'
          : mood === 'rest'
            ? 'Resting peacefully'
            : mood === 'curious'
              ? 'Feeling curious'
              : mood === 'happy'
                ? 'Feeling happy'
                : personalities[id].activity;
  const style: CSSProperties & { '--rest-left': string; '--feed-facing'?: number } = {
    '--rest-left': 5 + index * 30 + '%',
    top: position
      ? position.top
      : following && toy
        ? chaseId
          ? 'calc(' + toy.y + '% - ' + chaseVertical + 'px)'
          : toy.y + '%'
        : Math.min(76, species[id].depth * 100 + index * 3) + '%',
    animationDuration: 1800 / species[id].speed + 5 + 's',
    animationDelay: -index * 3 + 's',
    ...(position
      ? { left: position.left, '--feed-facing': facing }
      : following && toy
        ? {
            left: chaseId
              ? 'calc(' + toy.x + '% - ' + chaseOffset + 'px)'
              : 'clamp(0px, calc(' + toy.x + '% - 65px), calc(100% - min(144px,34%)))',
            '--feed-facing': 1,
          }
        : {}),
  };
  return (
    <>
      {food && (
        <span
          key={effect?.seq}
          className={'creature-food food-' + food}
          style={
            { '--mouth-x': target.left + 'px', '--mouth-y': target.top + 'px' } as CSSProperties
          }
          aria-hidden="true"
        >
          <i />
        </span>
      )}
      <div
        ref={hostRef}
        data-creature={id}
        className={
          'swimmer swimmer-' +
          id +
          ' mood-' +
          mood +
          (position ? ' approaching' : following ? ' toy-follow' : '')
        }
        style={style}
      >
        {id === 'bubbles' && partner && (
          <div className="axolotl-family" aria-label="Axolotl family">
            <button
              data-creature="nola"
              className="axolotl-partner"
              aria-label={'Pet ' + partner.name}
              onClick={onPartnerPet}
            >
              <AnimatedCreature
                id="nola"
                sad={partner.nutrition < 50}
                biting={effect?.id === 'nola' && food === 'bite'}
                resting={mood === 'rest'}
              />
            </button>
            {babies &&
              [0, 1, 2].map((i) => {return (
                <span key={i} className={'axolotl-baby baby-' + i}>
                  <AnimatedCreature id={i === 1 ? 'nola' : 'bubbles'} resting={mood === 'rest'} />
                </span>
              )})}
            {hearts && (
              <div className="family-hearts" aria-label="Three babies arrived!">
                {[0, 1, 2, 3, 4].map((i) => {return (
                  <span key={i} style={{ animationDelay: i * 0.25 + 's', left: 20 + i * 14 + '%' }}>
                    ♥
                  </span>
                )})}
              </div>
            )}
          </div>
        )}
        <button
          className={'sprite-button ' + (selected ? 'chosen' : '')}
          aria-label={'Pet ' + name + ' — ' + status}
          onClick={onPet}
        >
          <AnimatedCreature
            id={id}
            action={reaction === 'feed' ? undefined : reaction}
            sad={hungry && !reaction}
            biting={food === 'bite' && effect?.id !== 'nola'}
            sequence={effect?.seq}
            resting={mood === 'rest' && !reaction}
          />
          {reaction && (reaction !== 'feed' || !food) ? (
            <span key={effect?.seq} className="pixel-effect">
              {{ feed: '✦', pet: '♥', clean: '✧', play: '○' }[reaction]}
            </span>
          ) : hungry ? (
            <span className="mood-symbol" aria-hidden="true">
              ☹
            </span>
          ) : mood === 'rest' ? (
            <span className="mood-symbol">z z</span>
          ) : mood === 'curious' ? (
            <span className="mood-symbol">?</span>
          ) : mood === 'happy' ? (
            <span className="mood-symbol">♥</span>
          ) : null}
        </button>
        {selected && (
          <small ref={statusLabelRef} className="creature-status">
            {status}
          </small>
        )}
      </div>
    </>
  );
}
