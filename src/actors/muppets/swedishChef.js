import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#f9e0b0', hair: '#e9d46a', nose: '#e98a3c', pupil: '#4a2a1a',
  hairStyle: 'sidepart', cloth: '#d4a35a', detailColor: '#c98a3a', collar: true, vest: '#4a3ad6'
};
export function makeSwedishChefTextures() { return makeMuppetTextures('swedishChef', C); }
