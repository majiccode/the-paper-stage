import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#f9c7a0', hair: '#e98a3c', nose: '#e98a3c', pupil: '#4a2a1a',
  hairStyle: 'beehive', cloth: '#d43a5a', detailColor: '#c93a5a', blush: true, collar: true
};
export function makeMissPiggyTextures() { return makeMuppetTextures('missPiggy', C); }
