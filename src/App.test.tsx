// @vitest-environment jsdom
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import App from './App';
vi.mock('./engine/audio', () => {return {
  unlockAudio: vi.fn(),
  stopAudio: vi.fn(),
  setAudioVolumes: vi.fn(),
  setAudioHabitat: vi.fn(),
  setGameMusic: vi.fn(),
  playSound: vi.fn(),
}});
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => {return { matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }}),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
function discover(name: string) {
  fireEvent.click(screen.getByRole('button', { name: 'Discover a new friend' }));
  fireEvent.click(screen.getByRole('button', { name: 'Pop the mysterious bubble' }));
  fireEvent.change(
    screen.getByLabelText('Name', { exact: true, selector: '.magical-discovery input' }),
    { target: { value: name } },
  );
  fireEvent.click(screen.getByRole('button', { name: 'Welcome friend' }));
  fireEvent.click(screen.getByRole('button', { name: 'Enter aquarium' }));
}
describe('aquarium journeys', () => {
  it('discovers and persists a custom named friend', () => {
    const view = render(<App />);
    discover('Pebble');
    expect(screen.getByText('Friends · 2/9')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('little-ocean-v2')!).bubbles.name).toBe('Pebble');
    view.unmount();
    render(<App />);
    expect(screen.getByText('Friends · 2/9')).toBeTruthy();
  });
  it('cancels reset without losing progress, then resets on confirmation', () => {
    render(<App />);
    discover('Pebble');
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    fireEvent.click(screen.getByRole('button', { name: 'Reset Game', hidden: true }));
    expect(screen.getByText('Friends · 2/9')).toBeTruthy();
    confirm.mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: 'Reset Game', hidden: true }));
    expect(screen.getByText('Friends · 1/9')).toBeTruthy();
    expect(Object.keys(JSON.parse(localStorage.getItem('little-ocean-v2')!))).toEqual(['finn']);
  });
  it('recovers from invalid saved JSON', () => {
    localStorage.setItem('little-ocean-v2', '{');
    render(<App />);
    expect(screen.getByText('Friends · 1/9')).toBeTruthy();
  });
  it('rewards five player bubble pops', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Bubble Pop' }));
    for (let i = 1; i <= 5; i++)
      fireEvent.click(screen.getByRole('button', { name: 'Pop bubble ' + i }));
    expect(screen.getByText('Together: 5 · Friends: 0')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('little-ocean-v2')!).finn.friendship).toBe(1);
  });
});
