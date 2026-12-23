import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#e98a3a', hair: '#e98a3a', nose: '#e96a2a', pupil: '#2a1710',
  hairStyle: 'feathered', cloth: '#b36a2a', detailColor: '#e96a2a', collar: true, bowtie: '#d43a5a'
};
export function makeZootTextures() { return makeMuppetTextures('zoot', C); }
