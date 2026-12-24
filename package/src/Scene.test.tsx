import { render } from '@mantine-tests/core';
import React from 'react';
import { Scene } from './Scene';

describe('Scene', () => {
  it('renders without crashing', () => {
    const { container } = render(<Scene />);
    expect(container).toBeTruthy();
  });

  it('forwards ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Scene ref={ref} />);
    expect(ref.current).toBeTruthy();
  });

  it('applies fullscreen data attribute when fullscreen is true', () => {
    const { container } = render(<Scene fullscreen />);
    const root = container.querySelector('[data-fullscreen]');
    expect(root).toBeTruthy();
  });

  it('does not apply fullscreen data attribute by default', () => {
    const { container } = render(<Scene />);
    const root = container.querySelector('[data-fullscreen]');
    expect(root).toBeFalsy();
  });

  it('has aria-hidden attribute', () => {
    const { container } = render(<Scene />);
    const root = container.querySelector('[aria-hidden="true"]');
    expect(root).toBeTruthy();
  });

  it('applies reduced-motion data attribute', () => {
    const { container } = render(<Scene reducedMotion="always" />);
    const root = container.querySelector('[data-reduced-motion="always"]');
    expect(root).toBeTruthy();
  });

  it('defaults reduced-motion to auto', () => {
    const { container } = render(<Scene />);
    const root = container.querySelector('[data-reduced-motion="auto"]');
    expect(root).toBeTruthy();
  });

  it('renders Gradient sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.Gradient colors={['red 0%', 'blue 100%']} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders DotGrid sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.DotGrid color="white" spacing={20} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Glow sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.Glow color="purple" size={300} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Mesh sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.Mesh stops={[{ color: 'red', position: '50% 50%' }]} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Noise sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.Noise opacity={0.05} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders StarField sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.StarField count={50} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders ShootingStar sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.ShootingStar count={2} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Snow sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.Snow count={20} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders StarWarp sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.StarWarp count={20} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Aurora sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.Aurora />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Rain sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.Rain count={10} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Rain sub-component with splash', () => {
    const { container } = render(
      <Scene>
        <Scene.Rain count={10} splash splashCount={5} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Confetti sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.Confetti count={10} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Waves sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.Waves count={3} />
      </Scene>
    );
    // Waves renders one <svg> per layer
    const svgs = container.querySelectorAll('svg');
    expect(svgs.length).toBeGreaterThanOrEqual(3);
  });

  it('renders Waves with array of colors', () => {
    const { container } = render(
      <Scene>
        <Scene.Waves count={2} colors={['violet', 'pink']} position="top" />
      </Scene>
    );
    expect(container.querySelectorAll('svg').length).toBeGreaterThanOrEqual(2);
  });

  it('renders Waves with a single non-palette CSS color (regression: white was black)', () => {
    const { container } = render(
      <Scene>
        <Scene.Waves count={2} colors="white" />
      </Scene>
    );
    const paths = container.querySelectorAll('svg path');
    expect(paths.length).toBeGreaterThanOrEqual(2);
    paths.forEach((p) => {
      const fill = p.getAttribute('fill') ?? '';
      // Must not have leaked through as the invalid 'white.9' literal.
      expect(fill).not.toMatch(/\.[0-9]+$/);
      expect(fill.length).toBeGreaterThan(0);
    });
  });

  describe('Waves order and opacity (#55)', () => {
    const renderWaves = (props: React.ComponentProps<typeof Scene.Waves>) => {
      const { container } = render(
        <Scene>
          <Scene.Waves height={240} {...props} />
        </Scene>
      );
      return Array.from(container.querySelectorAll('svg'));
    };
    /** Mean distance of a wave from the edge its layer is anchored to */
    const reach = (svg: SVGSVGElement, position: string) => {
      const d = svg.querySelector('path')!.getAttribute('d')!;
      const ys = [...d.matchAll(/[ML] [\d.]+ (-?[\d.]+)/g)].slice(0, -2).map((m) => Number(m[1]));
      const mean = ys.reduce((sum, y) => sum + y, 0) / ys.length;
      return position === 'bottom' ? 240 - mean : mean;
    };

    it.each(['bottom', 'top'] as const)(
      'each wave reaches further than the one in front of it, %s',
      (position) => {
        for (let count = 2; count <= 8; count++) {
          const reaches = renderWaves({ count, position }).map((svg) => reach(svg, position));
          expect(reaches).toHaveLength(count);
          for (let i = 1; i < count; i++) {
            expect(reaches[i]).toBeLessThan(reaches[i - 1] - 1);
          }
        }
      }
    );

    it('leaves a single wave where it was, on the edge', () => {
      expect(reach(renderWaves({ count: 1 })[0], 'bottom')).toBeCloseTo(0, 0);
    });

    it('is translucent only behind, unless the colours are not shades of one palette', () => {
      const opacities = (colors: React.ComponentProps<typeof Scene.Waves>['colors']) =>
        renderWaves({ count: 4, colors }).map((svg) =>
          Number(Number(svg.style.opacity).toFixed(2))
        );
      expect(opacities('blue')).toEqual([0.6, 1, 1, 1]);
      expect(opacities('white')).toEqual([0.6, 0.7, 0.8, 0.9]);
      expect(opacities(['blue', 'red'])).toEqual([0.6, 0.7, 0.8, 0.9]);
    });
  });

  describe('the still picture of reduced motion (#54)', () => {
    it('spreads the rings of the radar evenly, short of its size', () => {
      const shares = (count: number) => {
        const { container } = render(
          <Scene>
            <Scene.Radar count={count} />
          </Scene>
        );
        return Array.from(container.querySelectorAll('span')).map((ring) =>
          Number(Number(ring.style.getPropertyValue('--scene-radar-still')).toFixed(3))
        );
      };
      expect(shares(1)).toEqual([0.333]);
      expect(shares(4)).toEqual([0.167, 0.333, 0.5, 0.667]);
    });

    it('gives every twinkling star its brightness, and moves none of them', () => {
      const stars = (twinkle: boolean) => {
        const { container } = render(
          <Scene>
            <Scene.StarField count={20} twinkle={twinkle} />
          </Scene>
        );
        return Array.from(container.querySelectorAll<HTMLElement>('[style*="left"]'));
      };
      const still = stars(true).map((star) =>
        star.style.getPropertyValue('--scene-starfield-still')
      );
      expect(still).toHaveLength(20);
      still.forEach((value) => {
        expect(Number(value)).toBeGreaterThanOrEqual(0);
        expect(Number(value)).toBeLessThanOrEqual(1);
      });
      expect(new Set(still).size).toBeGreaterThan(10);
      stars(false).forEach((star) =>
        expect(star.style.getPropertyValue('--scene-starfield-still')).toBe('')
      );
      // Where seed 42 has always put its first star
      expect(parseFloat(stars(true)[0].style.left)).toBeCloseTo(60.11038, 3);
      expect(parseFloat(stars(true)[0].style.top)).toBeCloseTo(44.829, 3);
    });
  });

  it('renders Radar sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.Radar count={3} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Radar with circle shape and custom origin', () => {
    const { container } = render(
      <Scene>
        <Scene.Radar shape="circle" origin="calc(50% - 20px) 100%" count={2} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Beams sub-component', () => {
    const { container } = render(
      <Scene>
        <Scene.Beams count={4} />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Beams with single color (type widening regression)', () => {
    const { container } = render(
      <Scene>
        <Scene.Beams count={2} colors="blue" />
      </Scene>
    );
    expect(container.querySelector('div div')).toBeTruthy();
  });

  it('renders Globe sub-component (canvas placeholder when cobe absent or before mount)', () => {
    const { container } = render(
      <Scene>
        <Scene.Globe size={300} />
      </Scene>
    );
    // The canvas element renders synchronously; cobe init runs in useEffect.
    expect(container.querySelector('canvas')).toBeTruthy();
  });

  it('fires Confetti onComplete in burst mode', async () => {
    jest.useFakeTimers();
    const onComplete = jest.fn();
    render(
      <Scene>
        <Scene.Confetti count={5} burst duration={1} speed={1} seed={1} onComplete={onComplete} />
      </Scene>
    );
    jest.advanceTimersByTime(5000);
    expect(onComplete).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });

  it('renders multiple sub-components together', () => {
    const { container } = render(
      <Scene>
        <Scene.Gradient />
        <Scene.Glow />
        <Scene.DotGrid />
        <Scene.Mesh />
        <Scene.Noise />
        <Scene.StarField />
        <Scene.ShootingStar />
        <Scene.StarWarp />
        <Scene.Snow />
        <Scene.Rain />
        <Scene.Confetti />
        <Scene.Waves count={2} />
        <Scene.Aurora />
        <Scene.Radar count={2} />
        <Scene.Beams count={2} />
      </Scene>
    );
    const root = container.querySelector('[class]');
    const layers = root?.querySelectorAll(':scope > div');
    expect(layers?.length).toBe(15);
  });
});
