import { makeMuppetCutout } from './shared.js';

const C = {
  skin: '#e9c7a0', hair: '#e0e0e0', nose: '#c98a5a', pupil: '#4a2a1a',
  hairStyle: 'bald', detailColor: '#c94a3a'
};
export function makeWaldorfTextures() { return makeMuppetCutout('waldorf', C); }
