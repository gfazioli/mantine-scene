import { Scene } from '@gfazioli/mantine-scene';
import { Box } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import React from 'react';
import { sceneCode } from './scene-code';

const code = `
import { Scene } from '@gfazioli/mantine-scene';
import { Box } from '@mantine/core';

function Demo() {
  return (
    <Box pos="relative" h={350} style={{ borderRadius: 'var(--mantine-radius-md)', overflow: 'hidden', background: 'var(--mantine-color-body)' }}>
      <Scene lazy lazyThreshold={0.1}{{scene}}>
        <Scene.Glow{{props}} />
      </Scene>
    </Box>
  );
}
`;

function Wrapper({ interactive, interactiveEasing, ...props }: any) {
  return (
    <Box
      pos="relative"
      h={350}
      style={{
        borderRadius: 'var(--mantine-radius-md)',
        overflow: 'hidden',
        background: 'var(--mantine-color-body)',
      }}
    >
      <Scene
        lazy
        lazyThreshold={0.1}
        interactive={interactive}
        interactiveEasing={interactiveEasing}
      >
        <Scene.Glow {...props} />
      </Scene>
    </Box>
  );
}

export const glowConfigurator: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code: sceneCode(code),
  controls: [
    {
      type: 'color',
      prop: 'color',
      initialValue: 'violet',
      libraryValue: 'violet',
    },
    {
      type: 'number',
      prop: 'size',
      initialValue: 400,
      libraryValue: 400,
      step: 50,
      min: 50,
      max: 800,
    },
    {
      type: 'number',
      prop: 'blur',
      initialValue: 120,
      libraryValue: 120,
      step: 10,
      min: 0,
      max: 300,
    },
    {
      type: 'number',
      prop: 'opacity',
      initialValue: 0.5,
      libraryValue: 0.5,
      step: 0.05,
      min: 0,
      max: 1,
    },
    {
      type: 'select',
      prop: 'top',
      data: ['0%', '10%', '25%', '50%', '75%', '90%', '100%'],
      initialValue: '50%',
      libraryValue: '10%',
    },
    {
      type: 'select',
      prop: 'left',
      data: ['0%', '10%', '25%', '50%', '75%', '90%', '100%'],
      initialValue: '50%',
      libraryValue: '50%',
    },
    {
      type: 'boolean',
      prop: 'animate',
      initialValue: true,
      libraryValue: true,
    },
    {
      type: 'select',
      prop: 'animationType',
      initialValue: 'float',
      libraryValue: 'float',
      data: [
        { value: 'float', label: 'Float' },
        { value: 'pulse', label: 'Pulse' },
        { value: 'breathe', label: 'Breathe' },
      ],
    },
    {
      type: 'number',
      prop: 'duration',
      initialValue: 8,
      libraryValue: 8,
      step: 1,
      min: 1,
      max: 30,
    },
    {
      type: 'number',
      prop: 'delay',
      initialValue: 0,
      libraryValue: 0,
      step: 0.5,
      min: 0,
      max: 10,
    },
    {
      type: 'select',
      prop: 'driftX',
      data: ['0px', '10px', '20px', '30px', '60px', '100px'],
      initialValue: '30px',
      libraryValue: '30px',
    },
    {
      type: 'select',
      prop: 'driftY',
      data: ['0px', '10px', '20px', '30px', '60px', '100px'],
      initialValue: '20px',
      libraryValue: '20px',
    },
    {
      type: 'boolean',
      prop: 'interactive',
      initialValue: false,
      libraryValue: false,
    },
    {
      type: 'number',
      prop: 'interactiveEasing',
      initialValue: 0.12,
      libraryValue: 0.12,
      step: 0.01,
      min: 0.01,
      max: 1,
    },
  ],
};
