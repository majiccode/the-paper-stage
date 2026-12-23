import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#5ad67a', hair: null, nose: '#c98a3a', pupil: '#2a1710',
  hairStyle: 'none', cloth: '#d4a33a', detailColor: '#b36a2a', collar: true, bowtie: '#d43a5a', vest: '#4a3ad6', buttons: true
};
export function makeDrTeethTextures() { return makeMuppetTextures('drTeeth', C); }
