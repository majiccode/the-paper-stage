import { makeCharacterTextures } from './shared.js';

export function makeHanTextures() {
  return makeCharacterTextures('han', {
    skin: '#ebc09a', hair: '#62402b', cloth: '#f0e8d2', trousers: '#425777', boots: '#302d32'
  });
}
