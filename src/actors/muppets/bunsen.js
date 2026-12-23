import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#f9e0b0', hair: '#e9d46a', nose: '#e98a3c', pupil: '#4a2a1a',
  hairStyle: 'sidepart', cloth: '#6a9ad6', detailColor: '#5a7ad6', collar: true, vest: '#d4a35a', buttons: true
};
export function makeBunsenTextures() { return makeMuppetTextures('bunsen', C); }
