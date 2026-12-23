import { makeMuppetCutout } from './shared.js';

const C = {
  skin: '#e9c7a0', hair: '#e9a04a', nose: '#c98a5a', pupil: '#4a2a1a',
  hairStyle: 'bald', detailColor: '#b34a3a'
};
export function makeStatlerTextures() { return makeMuppetCutout('statler', C); }
