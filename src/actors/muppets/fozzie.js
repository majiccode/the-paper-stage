import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#c98a5a', hair: '#c98a5a', nose: '#e98a3c', pupil: '#4a2a1a',
  hairStyle: 'mop', cloth: '#b34a3a', detailColor: '#c94a3a', collar: true, bowtie: '#ffd43a'
};
export function makeFozzieTextures() { return makeMuppetTextures('fozzie', C); }
