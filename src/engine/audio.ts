import type { ChristmasBiome as Habitat } from './christmas';
type Sound =
  'feed' | 'bite' | 'pet' | 'clean' | 'play' | 'pop' | 'discover' | 'adopt' | 'switch' | 'toy';
let ctx: AudioContext | undefined,
  music: GainNode | undefined,
  fx: GainNode | undefined,
  timer: number | undefined,
  step = 0,
  habitat: Habitat = 'reef';
type GameMusic = 'bubbles' | 'toy' | null;
let game: GameMusic = null;
const gameTunes = {
  bubbles: [72, 76, 79, 76, 74, 77, 81, 77, 76, 79, 84, 79, 74, 77, 79, 0],
  toy: [67, 72, 76, 79, 76, 72, 74, 76, 69, 72, 77, 81, 79, 77, 74, 0],
};
const gameBass = { bubbles: [48, 53, 52, 55], toy: [48, 48, 53, 55] };
let musicVolume = 0.25,
  fxVolume = 0.45;
// Public-domain melodies, arranged in eighth-note steps; zero is a rest.
const carols = [
  {
    name: 'Jingle Bells',
    notes: [
      64, 64, 64, 0, 64, 64, 64, 0, 64, 67, 60, 62, 64, 0, 0, 0, 65, 65, 65, 65, 65, 64, 64, 64, 64,
      62, 62, 64, 62, 0, 67, 0, 64, 64, 64, 0, 64, 64, 64, 0, 64, 67, 60, 62, 64, 0, 0, 0, 65, 65,
      65, 65, 65, 64, 64, 64, 67, 67, 65, 62, 60, 0, 0, 0,
    ],
    root: 48,
  },
  {
    name: 'Deck the Halls',
    notes: [
      67, 0, 65, 64, 62, 60, 62, 64, 60, 62, 64, 65, 62, 64, 62, 60, 0, 0, 67, 0, 65, 64, 62, 60,
      62, 64, 60, 62, 64, 65, 62, 64, 62, 60, 0, 0, 62, 0, 64, 65, 62, 64, 0, 65, 67, 62, 64, 66,
      67, 69, 71, 72, 0, 0, 72, 0, 71, 69, 67, 65, 64, 62, 60, 62, 64, 65, 62, 64, 62, 60, 0, 0,
    ],
    root: 48,
  },
  {
    name: 'Silent Night',
    notes: [
      67, 0, 0, 69, 67, 0, 64, 0, 0, 0, 0, 0, 67, 0, 0, 69, 67, 0, 64, 0, 0, 0, 0, 0, 74, 0, 0, 74,
      0, 0, 71, 0, 0, 0, 0, 0, 72, 0, 0, 72, 0, 0, 67, 0, 0, 0, 0, 0, 69, 0, 0, 69, 0, 0, 72, 0, 71,
      69, 67, 0, 0, 69, 67, 0, 64, 0, 0, 0, 0, 0, 69, 0, 0, 69, 0, 0, 72, 0, 71, 69, 67, 0, 0, 69,
      67, 0, 64, 0, 0, 0, 0, 0, 74, 0, 0, 74, 0, 0, 77, 0, 74, 71, 72, 0, 0, 0, 0, 0, 76, 0, 0, 72,
      0, 0, 67, 0, 64, 67, 65, 0, 62, 60, 0, 0, 0, 0, 0,
    ],
    root: 48,
  },
  {
    name: 'We Wish You a Merry Christmas',
    notes: [
      67, 72, 72, 74, 72, 71, 69, 69, 69, 74, 74, 76, 74, 72, 71, 67, 67, 76, 76, 77, 76, 74, 72,
      69, 67, 67, 69, 74, 71, 72, 0, 0, 67, 72, 72, 72, 71, 0, 71, 72, 71, 69, 67, 0, 74, 76, 74,
      72, 67, 67, 67, 69, 74, 71, 72, 0, 0,
    ],
    root: 48,
  },
];
const carol = carols[0].notes;
const carolCycle = carols.flatMap((song) => {return [
  ...song.notes.map((note, i) => {return { note, root: song.root, beat: i }}),
  ...Array.from({ length: 6 }, () => {return { note: 0, root: 0, beat: 1 }}),
]});
const tunes: Record<Habitat, number[]> = {
  festive: carol,
  reef: [60, 64, 67, 72, 69, 67, 64, 62, 60, 64, 67, 74, 72, 67, 64, 0],
  fresh: [57, 60, 64, 67, 64, 60, 62, 0, 55, 59, 62, 67, 69, 64, 59, 0],
  ocean: [50, 57, 62, 65, 0, 62, 57, 53, 48, 55, 60, 64, 67, 60, 55, 0],
};
const effects: Record<Sound, number[]> = {
  feed: [76, 72, 67],
  bite: [48, 43, 50],
  pet: [72, 76, 79],
  clean: [79, 84, 88, 91],
  play: [67, 72, 76, 72],
  pop: [88, 60],
  discover: [60, 64, 67, 72, 76, 79],
  adopt: [72, 76, 79, 84, 79, 84],
  switch: [67, 64, 60],
  toy: [72, 79],
};
function tone(
  note: number,
  at: number,
  duration: number,
  level: number,
  bus: GainNode,
  type: OscillatorType = 'sine',
  end?: number,
) {
  if (!ctx || !note) return;
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(440 * 2 ** ((note - 69) / 12), at);
  if (end) o.frequency.exponentialRampToValueAtTime(440 * 2 ** ((end - 69) / 12), at + duration);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(level, at + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  o.connect(g);
  g.connect(bus);
  o.start(at);
  o.stop(at + duration + 0.01);
  o.onended = () => {
    o.disconnect();
    g.disconnect();
  };
}
function scheduleMusic() {
  if (timer !== undefined) window.clearInterval(timer);
  timer = window.setInterval(
    () => {
      if (!ctx || !music || ctx.state !== 'running' || document.hidden) return;
      const at = ctx.currentTime + 0.03;
      if (game) {
        const n = gameTunes[game][step % 16],
          root = gameBass[game][Math.floor(step / 4) % 4];
        tone(n, at, 0.19, 0.13, music, 'triangle');
        if (step % 2 === 0) tone(root + (step % 4 === 2 ? 12 : 0), at, 0.23, 0.11, music, 'sine');
        else tone(root + 19, at, 0.12, 0.045, music, 'sine');
      } else if (habitat === 'festive') {
        const { note, root, beat } = carolCycle[step % carolCycle.length];
        tone(note, at, 0.28, 0.13, music, 'triangle');
        if (root && beat % 4 === 0) tone(root, at, 0.55, 0.07, music, 'sine');
      } else {
        const n = tunes[habitat][step % 16];
        tone(n, at, 0.8, 0.12, music, 'sine');
        if (step % 4 === 0) {
          const root = n || tunes[habitat][0];
          tone(root - 12, at, 2.1, 0.1, music, 'sine');
          tone(root - 5, at, 1.8, 0.045, music, 'triangle');
        }
      }
      step++;
    },
    game === 'bubbles'
      ? 240
      : game === 'toy'
        ? 285
        : habitat === 'festive'
          ? 310
          : habitat === 'ocean'
            ? 650
            : 520,
  );
}
export function setGameMusic(next: GameMusic) {
  if (next === game) return;
  game = next;
  step = 0;
  if (timer !== undefined) scheduleMusic();
}
export function unlockAudio() {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      music = ctx.createGain();
      fx = ctx.createGain();
      music.gain.value = musicVolume;
      fx.gain.value = fxVolume;
      music.connect(ctx.destination);
      fx.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    if (timer === undefined) scheduleMusic();
  } catch {
    /* Audio is optional. */
  }
}
export function setAudioVolumes(m: number, s: number) {
  musicVolume = m;
  fxVolume = s;
  if (ctx && music && fx) {
    music.gain.setTargetAtTime(m, ctx.currentTime, 0.08);
    fx.gain.setTargetAtTime(s, ctx.currentTime, 0.04);
  }
}
export function setAudioHabitat(h: Habitat) {
  if (h !== habitat) {
    habitat = h;
    if (!game) {
      step = 0;
      if (timer !== undefined) scheduleMusic();
    }
  }
}
export function playSound(sound: Sound) {
  if (!ctx || !fx || ctx.state !== 'running' || document.hidden) return;
  const at = ctx.currentTime + 0.01;
  effects[sound].forEach((n, i) =>
    {return tone(
      n,
      at + i * (sound === 'adopt' ? 0.14 : 0.085),
      sound === 'bite' ? 0.12 : 0.23,
      0.13,
      fx!,
      sound === 'bite' ? 'triangle' : 'sine',
      sound === 'pop' ? n - 18 : undefined,
    )},
  );
}
export function stopAudio() {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  if (timer !== undefined) {
    window.clearInterval(timer);
    timer = undefined;
  }
  if (ctx && ctx.state === 'running') void ctx.suspend().catch(() => {});
}

// Prefer a locally installed speech voice; no network service required.
export function playSantaLaugh(): boolean {
  if (!ctx || !fx || ctx.state !== 'running' || document.hidden) return false;
  if (fxVolume === 0) return true;
  if (typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined') {
    const voices = speechSynthesis
      .getVoices()
      .filter((v) => {return v.localService && v.lang.toLowerCase().startsWith('en')});
    const voice = voices.find((v) => {return /david|george|mark|daniel|male/i.test(v.name)}) ?? voices[0];
    if (voice) {
      const utterance = new SpeechSynthesisUtterance('Ho! Ho! Ho!');
      utterance.voice = voice;
      utterance.pitch = 0.55;
      utterance.rate = 0.78;
      utterance.volume = fxVolume;
      speechSynthesis.speak(utterance);
      return true;
    }
  }
  // Offline fallback: resonant voiced syllables with vowel formants and echo.
  const audio = ctx,
    bus = fx;
  for (let i = 0; i < 3; i++) {
    const at = audio.currentTime + 0.03 + i * 0.43;
    const source = audio.createOscillator(),
      gain = audio.createGain(),
      echo = audio.createDelay(),
      wet = audio.createGain();
    source.type = 'sawtooth';
    source.frequency.setValueAtTime(108 - i * 6, at);
    source.frequency.linearRampToValueAtTime(89 - i * 5, at + 0.33);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.32, at + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);
    const filters = [450, 850, 2300].map((f, j) => {
      const b = audio.createBiquadFilter();
      b.type = 'bandpass';
      b.frequency.value = f;
      b.Q.value = 5 + j * 2;
      source.connect(b);
      b.connect(gain);
      return b;
    });
    echo.delayTime.value = 0.15;
    wet.gain.value = 0.23;
    gain.connect(bus);
    gain.connect(echo);
    echo.connect(wet);
    wet.connect(bus);
    source.start(at);
    source.stop(at + 0.36);
    source.onended = () => {
      window.setTimeout(() => {
        source.disconnect();
        filters.forEach((f) => {return f.disconnect()});
        gain.disconnect();
        echo.disconnect();
        wet.disconnect();
      }, 200);
    };
  }
  return true;
}
