import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#f9e0b0', hair: '#e0e0e0', nose: '#e98a3c', pupil: '#4a2a1a',
  hairStyle: 'mop', cloth: '#d4a35a', detailColor: '#c98a3a', collar: true, vest: '#4a3ad6'
};
export function makeBeakerTextures() { return makeMuppetTextures('beaker', C); }
