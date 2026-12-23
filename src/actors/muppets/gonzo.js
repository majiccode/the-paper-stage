import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#7a5ad6', hair: '#5a3ad6', nose: '#e98a3c', pupil: '#4a2a1a',
  hairStyle: 'spikes', cloth: '#d43a5a', detailColor: '#c93a5a', collar: true, vest: '#4a3ad6'
};
export function makeGonzoTextures() { return makeMuppetTextures('gonzo', C); }
