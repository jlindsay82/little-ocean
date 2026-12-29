import { playSound } from '../engine/audio';
import { useState } from 'react';
import { species, type SpeciesId } from '../engine/species';
import { pixelSprite } from './sprites';
import './discovery.css';
const greetings: Record<SpeciesId, string> = {
  finn: 'Shall we explore together?',
  bubbles: 'Hello! I love a peaceful little home.',
  nola: 'I cannot wait to meet Bubblegum!',
  shelly: 'There is no need to hurry, friend.',
  inky: 'Want to find some treasures?',
  jelly: 'Let us float together!',
  sunny: 'Would you like to dance?',
  cherry: 'I am ready for a little adventure!',
  eli: 'Hello, friend! I am positively buzzing to meet you!',
};
export default function Discovery({
  id,
  onAdopt,
  onClose,
}: {
  id: SpeciesId;
  onAdopt: (name: string) => void;
  onClose: () => void;
}) {
  const [stage, setStage] = useState<'bubble' | 'reveal' | 'welcome'>('bubble');
  const [name, setName] = useState<string>(species[id].name);
  return (
    <div className="discovery magical-discovery">
      {stage === 'bubble' ? (
        <>
          <p>A mysterious bubble appeared!</p>
          <button
            className="mystery-bubble"
            aria-label="Pop the mysterious bubble"
            onClick={() => {
              playSound('discover');
              setStage('reveal');
            }}
          >
            ?
          </button>
          <p>Tap to discover a friend</p>
        </>
      ) : (
        <>
          <div className="reveal-art">
            <span aria-hidden="true">✦ ✧ ✦</span>
            <img src={pixelSprite(id)} alt={species[id].label} />
          </div>
          <strong>
            {stage === 'welcome'
              ? 'Welcome, ' + (name.trim() || species[id].name) + '!'
              : 'Meet ' + species[id].name + '!'}
          </strong>
          {stage === 'reveal' ? (
            <>
              <p>{greetings[id]}</p>
              <label>
                Name <input value={name} maxLength={24} onChange={(e) => {return setName(e.target.value)}} />
              </label>
              <button onClick={() => {return setStage('welcome')}}>Welcome friend</button>
            </>
          ) : (
            <button onClick={() => {return onAdopt(name.trim() || species[id].name)}}>Enter aquarium</button>
          )}
        </>
      )}
      <button onClick={onClose}>Later</button>
    </div>
  );
}
