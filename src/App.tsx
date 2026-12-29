import { useEffect, useMemo, useState } from 'react';
import {
  unlockAudio,
  stopAudio,
  setAudioVolumes,
  setAudioHabitat,
  setGameMusic,
  playSound,
} from './engine/audio';
import Playtime, { type Game, type ToyPoint } from './pixel/Playtime';
import Discovery from './pixel/Discovery';
import HabitatScene from './pixel/HabitatScene';
import CreatureBehaviour from './pixel/CreatureBehaviour';
import { advance, care, newCreature, type Creature, type Care } from './engine/creature';
import { habitats, species, speciesIds, type Habitat, type SpeciesId } from './engine/species';
import { pixelSprite } from './pixel/sprites';
import './pixel/pixel.css';
import Christmas from './pixel/Christmas';
import { christmasActive, giftReward, santaVisit, type ChristmasBiome } from './engine/christmas';
const KEY = 'little-ocean-v2';
type Collection = Partial<Record<SpeciesId, Creature>>;
function load(): Collection {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const result: Collection = {};
      for (const id of speciesIds) {
        const c = parsed[id];
        if (
          c?.id === id &&
          typeof c.name === 'string' &&
          [c.health, c.nutrition, c.happiness, c.friendship, c.updatedAt].every(Number.isFinite)
        )
          result[id] = advance(c, Date.now());
      }
      if (result.bubbles?.name === 'Bubbles')
        result.bubbles = { ...result.bubbles, name: 'Bubblegum' };
      if (result.finn) return result;
    }
    const legacy = JSON.parse(localStorage.getItem('little-ocean-v1') || 'null');
    if (
      legacy?.id === 'finn' &&
      [
        legacy.health,
        legacy.nutrition,
        legacy.happiness,
        legacy.friendship,
        legacy.updatedAt,
      ].every(Number.isFinite)
    )
      return { finn: advance(legacy, Date.now()) };
  } catch {
    /* ignore corrupt or unavailable saved data */
  }
  return { finn: newCreature() };
}
export default function App() {
  const [audio, setAudio] = useState(() => {
    try {
      const a = JSON.parse(localStorage.getItem('little-ocean-audio') || 'null');
      if (a && typeof a.enabled === 'boolean' && Number.isFinite(a.music) && Number.isFinite(a.fx))
        return {
          enabled: a.enabled,
          music: Math.max(0, Math.min(1, a.music)),
          fx: Math.max(0, Math.min(1, a.fx)),
        };
    } catch {
      /* ignore corrupt or unavailable saved audio settings */
    }
    return { enabled: true, music: 0.25, fx: 0.45 };
  });
  const [resetVersion, setResetVersion] = useState(0);
  const [game, setGame] = useState<Game | null>(null);
  const [chase, setChase] = useState<{ id: string; point: ToyPoint } | null>(null);
  const [toy, setToy] = useState<ToyPoint>({ x: 50, y: 50 });
  const [collection, setCollection] = useState(load);
  const [habitat, setHabitat] = useState<ChristmasBiome>('reef');
  const [now, setNow] = useState(() => {return new Date()});
  const [preview, setPreview] = useState(false);
  const [giftChase, setGiftChase] = useState<{ id: SpeciesId; point: ToyPoint } | null>(null);
  const festive = preview || christmasActive(now);
  useEffect(() => {
    const t = window.setInterval(() => {return setNow(new Date())}, 1000);
    return () => {return window.clearInterval(t)};
  }, []);
  useEffect(() => {
    // Correct an invalid state combination once the festive window closes.
    /* eslint-disable @eslint-react/set-state-in-effect */
    if (!festive && habitat === 'festive') {
      setHabitat('reef');
      setSelected('finn');
      setGame(null);
    }
    /* eslint-enable @eslint-react/set-state-in-effect */
  }, [festive, habitat]);
  const [selected, setSelected] = useState<SpeciesId>('finn');
  const [message, setMessage] = useState('Welcome to your little ocean!');
  const [effect, setEffect] = useState<{ action: Care; id: SpeciesId; seq: number } | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [discovery, setDiscovery] = useState<SpeciesId | null>(null);
  useEffect(() => {
    setAudioVolumes(audio.music, audio.fx);
    try {
      localStorage.setItem('little-ocean-audio', JSON.stringify(audio));
    } catch {
      /* ignore storage write failures (e.g. quota or private mode) */
    }
    if (audio.enabled) unlockAudio();
    else stopAudio();
  }, [audio]);
  useEffect(() => {
    setAudioHabitat(habitat);
  }, [habitat]);
  useEffect(() => {
    setGameMusic(game);
  }, [game]);
  useEffect(() => {return () => {return stopAudio()}}, []);
  const creature = collection[selected];
  const visible = useMemo(() => {
    return speciesIds.filter(
      (id) => {return collection[id] && (habitat === 'festive' || species[id].habitat === habitat)},
    );
  }, [collection, habitat]);
  useEffect(() => {
    // Persisting to storage and flagging the outcome; identical values bail out without a re-render.
    /* eslint-disable @eslint-react/set-state-in-effect */
    try {
      localStorage.setItem(KEY, JSON.stringify(collection));
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
    /* eslint-enable @eslint-react/set-state-in-effect */
  }, [collection]);
  useEffect(() => {
    const timer = setInterval(
      () =>
        {return setCollection((prev) =>
          {return Object.fromEntries(Object.entries(prev).map(([id, c]) => {return [id, advance(c, Date.now())]}))},
        )},
      60000,
    );
    return () => {return clearInterval(timer)};
  }, []);
  function resetGame() {
    if (
      !window.confirm(
        'Reset Little Ocean? All discovered friends, names, friendship, creature progress and sound settings will be erased. This cannot be undone.',
      )
    )
      return;
    try {
      localStorage.removeItem('little-ocean-v1');
      localStorage.removeItem(KEY);
      localStorage.removeItem('little-ocean-audio');
    } catch {
      setMessage('Could not clear saved data. Please check browser storage permissions.');
      return;
    }
    setGame(null);
    setChase(null);
    setToy({ x: 50, y: 50 });
    setDiscovery(null);
    setEffect(null);
    setCollection({ finn: newCreature() });
    setHabitat('reef');
    setSelected('finn');
    setAudio({ enabled: true, music: 0.25, fx: 0.45 });
    setResetVersion((v) => {return v + 1});
    setMessage('A fresh start! Welcome to your little ocean.');
  }
  function chooseHabitat(h: ChristmasBiome) {
    playSound('switch');
    setGame(null);
    setHabitat(h);
    setDiscovery(null);
    const first = speciesIds.find(
      (id) => {return collection[id] && (h === 'festive' || species[id].habitat === h)},
    );
    if (first) setSelected(first);
    setMessage(h === 'festive' ? 'Welcome to Festive Lagoon!' : habitats[h].name);
  }
  function interact(action: Care, id = selected) {
    if (!collection[id]) return;
    playSound(action);
    setSelected(id);
    setCollection((prev) => {return { ...prev, [id]: care(prev[id]!, action) }});
    setEffect((prev) => {return { action, id, seq: (prev?.seq ?? 0) + 1 }});
    setMessage(
      { feed: 'Yummy!', pet: 'Feeling loved!', clean: 'Sparkling clean!', play: 'That was fun!' }[
        action
      ],
    );
  }
  function adopt(id: SpeciesId, name: string = species[id].name) {
    playSound('adopt');
    setCollection((prev) =>
      {return prev[id] ? prev : { ...prev, [id]: { ...newCreature(), id, name, adoptedAt: Date.now() } }},
    );
    setHabitat(species[id].habitat);
    setSelected(id);
    setDiscovery(null);
    setMessage('Welcome, ' + name + '!');
  }
  const paired = !!collection.bubbles && !!collection.nola;
  const nolaAdoptedAt = collection.nola?.adoptedAt ?? 0;
  const [babies, setBabies] = useState(false);
  const [hearts, setHearts] = useState(false);
  useEffect(() => {
    // Intentional reset before the birth timer re-establishes the real values.
    /* eslint-disable-next-line @eslint-react/set-state-in-effect */
    setBabies(false);
    /* eslint-disable-next-line @eslint-react/set-state-in-effect */
    setHearts(false);
    if (!paired) return;
    const delay = Math.max(0, nolaAdoptedAt + 10000 - Date.now());
    let end: number | undefined;
    const timer = window.setTimeout(() => {
      setBabies(true);
      if (delay > 0) {
        setHearts(true);
        end = window.setTimeout(() => {return setHearts(false)}, 4000);
      }
    }, delay);
    return () => {
      window.clearTimeout(timer);
      if (end !== undefined) window.clearTimeout(end);
    };
  }, [paired, nolaAdoptedAt, resetVersion]);
  const visit = santaVisit(now, preview);
  useEffect(() => {
    // Intentional reset before the interval re-establishes the gift chase.
    /* eslint-disable-next-line @eslint-react/set-state-in-effect */
    setGiftChase(null);
    if (!festive || visit.biome !== habitat || game || discovery) return;
    let turn = 0;
    const timer = window.setInterval(() => {
      const gifts = Array.from(document.querySelectorAll<HTMLElement>('.christmas-gift'));
      const ids = visible.filter((id) => {return !paired || id !== 'nola'});
      if (!gifts.length || !ids.length) {
        setGiftChase(null);
        return;
      }
      const gift = gifts[0];
      setGiftChase({
        id: ids[turn++ % ids.length],
        point: { x: parseFloat(gift.style.left) + 2, y: parseFloat(gift.style.top) + 3 },
      });
    }, 2500);
    return () => {return window.clearInterval(timer)};
  }, [festive, visit.slot, visit.biome, habitat, game, discovery, visible, paired]);
  const next = speciesIds.find((id) => {return !collection[id]});
  return (
    <main
      className="pixel"
      onPointerDownCapture={() => {
        if (audio.enabled) unlockAudio();
      }}
      onKeyDownCapture={() => {
        if (audio.enabled) unlockAudio();
      }}
    >
      <header>
        <h1>LITTLE OCEAN</h1>
        <p>A little ocean of kindness</p>
      </header>
      <details className="audio-settings">
        <summary>Sound settings</summary>
        <button
          aria-pressed={audio.enabled}
          onClick={() => {
            if (!audio.enabled) unlockAudio();
            setAudio((a) => {return { ...a, enabled: !a.enabled }});
          }}
        >
          {audio.enabled ? 'Sound on' : 'Sound off'}
        </button>
        <label>
          {' '}
          Music{' '}
          <input
            type="range"
            min="0"
            max="1"
            step=".05"
            value={audio.music}
            onChange={(e) => {return setAudio((a) => {return { ...a, music: Number(e.target.value) }})}}
          />
        </label>
        <label>
          {' '}
          Effects{' '}
          <input
            type="range"
            min="0"
            max="1"
            step=".05"
            value={audio.fx}
            onChange={(e) => {return setAudio((a) => {return { ...a, fx: Number(e.target.value) }})}}
          />
        </label>
      </details>
      <nav className="habitats" aria-label="Habitats">
        {(Object.keys(habitats) as Habitat[]).map((h) => {return (
          <button key={h} aria-pressed={habitat === h} onClick={() => {return chooseHabitat(h)}}>
            {habitats[h].name}
          </button>
        )})}
        {festive && (
          <button
            className="festive-tab"
            aria-pressed={habitat === 'festive'}
            onClick={() => {return chooseHabitat('festive')}}
          >
            Festive Lagoon
          </button>
        )}
      </nav>
      <div
        key={resetVersion}
        className={'pixel-tank ' + habitat + (festive ? ' christmas' : '')}
        style={{ backgroundColor: habitat === 'festive' ? '#164b62' : habitats[habitat].color }}
      >
        <HabitatScene habitat={habitat === 'festive' ? 'ocean' : habitat} />
        {festive && (
          <Christmas
            key={resetVersion}
            biome={habitat}
            now={now}
            preview={preview}
            onGift={(id, kind) => {
              if (!collection[id]) return;
              setCollection((prev) =>
                {return prev[id] ? { ...prev, [id]: giftReward(prev[id]!, kind) } : prev},
              );
              playSound('adopt');
              setMessage(
                collection[id]!.name +
                  ' opened a gift: ' +
                  (kind === 'stars'
                    ? '5 friendship stars'
                    : kind === 'candy cane'
                      ? 'a candy cane!'
                      : 'happiness boost!'),
              );
            }}
          />
        )}
        {visible
          .filter((id) => {return !paired || id !== 'nola'})
          .map((id, i) => {return (
            <CreatureBehaviour
              key={id}
              id={id}
              name={collection[id]!.name}
              hungry={collection[id]!.nutrition < 50}
              index={i}
              partner={id === 'bubbles' && paired ? collection.nola : undefined}
              babies={babies}
              hearts={hearts}
              onPartnerPet={() => {return interact('pet', 'nola')}}
              selected={selected === id}
              chaseId={
                game === 'bubbles' ? chase?.id : !game && giftChase?.id === id ? id : undefined
              }
              toy={
                game === 'toy' &&
                (selected === id || (id === 'bubbles' && paired && selected === 'nola'))
                  ? toy
                  : game === 'bubbles' &&
                      (chase?.id === id || (id === 'bubbles' && paired && chase?.id === 'nola'))
                    ? chase?.point
                    : !game && giftChase?.id === id
                      ? giftChase.point
                      : undefined
              }
              effect={
                effect?.id === id || (id === 'bubbles' && paired && effect?.id === 'nola')
                  ? (effect ?? undefined)
                  : undefined
              }
              onPet={() => {return interact('pet', id)}}
            />
          )})}
        {game && !discovery && (
          <Playtime
            key={game}
            game={game}
            players={visible}
            onChase={(id, point) => {return setChase({ id, point })}}
            toy={toy}
            onToy={setToy}
            onReward={() => {
              playSound('play');
              setCollection((prev) =>
                {return prev[selected] ? { ...prev, [selected]: care(prev[selected]!, 'play') } : prev},
              );
              setMessage('Lovely playtime!');
            }}
            onClose={() => {return setGame(null)}}
          />
        )}
        {!visible.length && <p className="empty-tank">A peaceful home for a new friend.</p>}
        {discovery && (
          <Discovery
            key={discovery}
            id={discovery}
            onAdopt={(name) => {return adopt(discovery, name)}}
            onClose={() => {return setDiscovery(null)}}
          />
        )}
      </div>
      <section className="panel">
        <p role="status">{message}</p>
        {creature && (habitat === 'festive' || species[selected].habitat === habitat) && (
          <>
            <div className="summary">
              <h2>
                {creature.name} · {species[selected].label}
              </h2>
              <span>★ {creature.friendship}</span>
            </div>
            <label>
              Name{' '}
              <input
                maxLength={24}
                value={creature.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setCollection((prev) => {return { ...prev, [selected]: { ...prev[selected]!, name } }});
                }}
              />
            </label>
            {(['health', 'nutrition', 'happiness'] as const).map((key) => {return (
              <div className="stat" key={key}>
                <label htmlFor={key}>{key === 'nutrition' ? 'Hunger' : key}</label>
                <progress id={key} max={100} value={creature[key]} />
                <span>{Math.round(creature[key])}%</span>
              </div>
            )})}
            <div className="actions">
              {(['feed', 'pet', 'clean', 'play'] as const).map((a) => {return (
                <button
                  key={a}
                  onClick={() => {
                    setGame(null);
                    interact(a);
                  }}
                >
                  {a}
                </button>
              )})}
            </div>
            <div className="actions">
              <button
                onClick={() => {
                  setDiscovery(null);
                  setChase(null);
                  setGame('bubbles');
                }}
              >
                Bubble Pop
              </button>
              <button
                onClick={() => {
                  setDiscovery(null);
                  setGame('toy');
                }}
              >
                Follow the Toy
              </button>
            </div>
          </>
        )}
        <h2>
          Friends · {Object.keys(collection).length}/{speciesIds.length}
        </h2>
        <div className="collection">
          {speciesIds.map((id) => {return (
            <button
              key={id}
              disabled={!collection[id]}
              aria-label={collection[id]?.name ?? 'Undiscovered friend'}
              onClick={() => {
                setGame(null);
                setHabitat(species[id].habitat);
                setSelected(id);
                setDiscovery(null);
              }}
            >
              {collection[id] ? <img src={pixelSprite(id)} alt="" /> : <span>?</span>}
              <small>{collection[id]?.name ?? '???'}</small>
            </button>
          )})}
        </div>
        {next && (
          <button
            className="discover"
            onClick={() => {
              setGame(null);
              setHabitat(species[next].habitat);
              setDiscovery(next);
            }}
          >
            Discover a new friend
          </button>
        )}
        {saveError && <p role="alert">Progress could not be saved.</p>}
        <small>Your ocean friends are always safe.</small>
        <details className="game-settings">
          <summary>Game settings</summary>
          {import.meta.env.DEV && (
            <button aria-pressed={preview} onClick={() => {return setPreview((v) => {return !v})}}>
              Christmas preview {preview ? 'on' : 'off'}
            </button>
          )}
          <p>
            Start again with Finn. This permanently clears your saved progress and preferences on
            this device.
          </p>
          <button type="button" className="reset-game" onClick={resetGame}>
            Reset Game
          </button>
        </details>
      </section>
    </main>
  );
}
