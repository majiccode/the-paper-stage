import { makeMuppetTextures } from './shared.js';

const C = {
  skin: '#4aad62', hair: null, nose: '#c96a42', pupil: '#2a1710',
  hairStyle: 'none', cloth: '#3d8a53', detailColor: '#b34a3a'
};
export function makeKermitTextures() { return makeMuppetTextures('kermit', C); }
