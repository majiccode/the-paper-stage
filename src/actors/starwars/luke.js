import { makeCharacterTextures } from './shared.js';

export function makeLukeTextures() {
  return makeCharacterTextures('luke', {
    skin: '#f0c8a0', hair: '#c29a50', cloth: '#eee3c8', trousers: '#c9b999', boots: '#826047'
  });
}
