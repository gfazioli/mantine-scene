import { render } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import React from 'react';
import { Scene } from '../Scene';
import { hexToRgbTuple } from './SceneGlobe';

const mockUpdate = jest.fn();
jest.mock('./load-cobe', () => ({
  loadCobe: () => Promise.resolve(() => ({ update: mockUpdate, destroy: () => {} })),
}));

describe('SceneGlobe hexToRgbTuple', () => {
  it('reads hex, rgb() and rgba() colours as 0..1 tuples', () => {
    expect(hexToRgbTuple('#ff0000')).toEqual([1, 0, 0]);
    expect(hexToRgbTuple('#0f0')).toEqual([0, 1, 0]);
    expect(hexToRgbTuple('rgb(255, 0, 0)')).toEqual([1, 0, 0]);
    expect(hexToRgbTuple('rgba(0 255 0 / 50%)')).toEqual([0, 1, 0]);
    expect(hexToRgbTuple('rgb(100%, 0%, 0%)')).toEqual([1, 0, 0]);
    // The alpha is ignored, functional or not.
    expect(hexToRgbTuple('rgba(255, 0, 0, calc(0.5))')).toEqual([1, 0, 0]);
  });

  it('falls back to white on what it cannot parse', () => {
    expect(hexToRgbTuple('var(--mantine-color-blue-6)')).toEqual([1, 1, 1]);
    expect(hexToRgbTuple('rgb(var(--x))')).toEqual([1, 1, 1]);
  });

  it('parses in linear time, however many "rgb(" a value carries', () => {
    // CodeQL js/polynomial-redos: with /rgba?\(([^)]+)\)/ each "rgb(" scanned to the end.
    const start = performance.now();
    expect(hexToRgbTuple('rgb('.repeat(50000))).toEqual([1, 1, 1]);
    expect(performance.now() - start).toBeLessThan(500);
  });
});

describe('SceneGlobe under reduced motion (#53)', () => {
  const originalMatchMedia = window.matchMedia;
  let frames: FrameRequestCallback[] = [];

  const setSystemReducedMotion = (reduced: boolean) => {
    window.matchMedia = ((query: string) => ({
      matches: reduced && query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    })) as unknown as typeof window.matchMedia;
  };

  const runFrames = (count: number) => {
    for (let i = 0; i < count; i++) {
      const due = frames;
      frames = [];
      due.forEach((frame) => frame(0));
    }
  };

  const renderGlobe = async (
    reducedMotion: 'auto' | 'always' | 'never',
    props?: { followCursor?: boolean }
  ) => {
    // Not JSX: in a file with a mock, esbuild-jest drops the React import only JSX uses
    const { container } = render(
      React.createElement(Scene, { reducedMotion }, React.createElement(Scene.Globe, props))
    );
    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });
    });
    expect(frames.length).toBeGreaterThan(0);
    return container.querySelector('canvas')!;
  };

  beforeEach(() => {
    frames = [];
    mockUpdate.mockClear();
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(frame));
    HTMLCanvasElement.prototype.setPointerCapture = () => {};
    HTMLCanvasElement.prototype.hasPointerCapture = () => false;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    window.matchMedia = originalMatchMedia;
  });

  it.each([
    ['never', true, true],
    ['auto', false, true],
    ['auto', true, false],
    ['always', false, false],
  ] as const)('reducedMotion="%s", system setting %s: turns %s', async (mode, system, turns) => {
    setSystemReducedMotion(system);
    await renderGlobe(mode);
    runFrames(10);
    expect(mockUpdate).toHaveBeenCalledTimes(turns ? 10 : 0);
  });

  it('does not follow the cursor', async () => {
    setSystemReducedMotion(false);
    await renderGlobe('always', { followCursor: true });
    fireEvent.pointerMove(document, { clientX: 500, clientY: 500 });
    runFrames(10);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('turns with the drag and stops with it', async () => {
    setSystemReducedMotion(false);
    const canvas = await renderGlobe('always');
    // jsdom has no PointerEvent, and its fallback drops the coordinates
    const pointer = (type: string, clientX: number) =>
      act(() => {
        canvas.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX, clientY: 0 }));
      });
    pointer('pointerdown', 0);
    pointer('pointermove', 60);
    runFrames(1);
    expect(mockUpdate).toHaveBeenCalledTimes(1);
    expect(mockUpdate.mock.calls[0][0].phi).toBeCloseTo(0.4);
    pointer('pointerup', 60);
    runFrames(10);
    expect(mockUpdate).toHaveBeenCalledTimes(1);
  });
});
