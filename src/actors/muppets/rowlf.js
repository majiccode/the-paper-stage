import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#c98a5a', hair: '#8a5a2a', nose: '#e98a3c', pupil: '#4a2a1a',
  hairStyle: 'mop', cloth: '#5a3a2a', detailColor: '#c98a5a', collar: true, bowtie: '#d4a33a'
};
export function makeRowlfTextures() { return makeMuppetTextures('rowlf', C); }
