import { createSafeContext, type GetStylesApi } from '@mantine/core';
import type { SceneFactory, SceneProps } from './Scene';

export interface SceneMousePosition {
  /** Mouse X as percentage (0-100) relative to the Scene container */
  x: number;
  /** Mouse Y as percentage (0-100) relative to the Scene container */
  y: number;
}

interface SceneContextValue {
  getStyles: GetStylesApi<SceneFactory>;
  /** Mouse position when `interactive` is true, null otherwise */
  mouse: SceneMousePosition | null;
  /** Whether the Scene is in fullscreen mode */
  fullscreen: boolean;
  /** `reducedMotion` of the Scene, for the layers a script animates: CSS cannot stop those */
  reducedMotion: SceneProps['reducedMotion'];
}

export const [SceneProvider, useSceneContext] = createSafeContext<SceneContextValue>(
  'Scene component was not found in tree'
);
