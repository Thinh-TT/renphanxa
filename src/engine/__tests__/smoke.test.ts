import { describe, expect, it } from 'vitest';
import { GENERATOR_MODES } from '../generators';

describe('engine scaffold', () => {
  it('exposes the 4 core MVP game modes', () => {
    expect(GENERATOR_MODES).toEqual([
      'subitizing',
      'number-bonds',
      'shape-grouping',
      'quick-math',
    ]);
  });
});
