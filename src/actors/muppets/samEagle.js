import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#e9c7a0', hair: '#e9c7a0', nose: '#e98a3c', pupil: '#4a2a1a',
  hairStyle: 'spikes', cloth: '#6a4a2a', detailColor: '#c98a5a', collar: true, bowtie: '#d43a5a'
};
export function makeSamEagleTextures() { return makeMuppetTextures('samEagle', C); }
