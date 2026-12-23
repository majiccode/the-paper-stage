import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#e96a3a', hair: '#c93a2a', nose: '#e98a3c', pupil: '#2a1710',
  hairStyle: 'spikes', cloth: '#b32a2a', detailColor: '#e93a2a', collar: false
};
export function makeAnimalTextures() { return makeMuppetTextures('animal', C); }
