import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#5aa3a3', hair: '#4a7a7a', nose: '#e98a3c', pupil: '#4a2a1a',
  hairStyle: 'mop', cloth: '#6a9ad6', detailColor: '#5a7ad6', collar: true
};
export function makeFloydTextures() { return makeMuppetTextures('floyd', C); }
