import { hexToRgbTuple } from './SceneGlobe';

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
