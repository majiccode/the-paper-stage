import { makeCharacterTextures } from './shared.js';

export function makeVaderTextures() {
  return makeCharacterTextures('vader', {
    skin: '#202735', hair: '#11151d', cloth: '#252c39', trousers: '#191e28', boots: '#10151e'
  });
}
