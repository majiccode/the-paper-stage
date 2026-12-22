import { makeLukeTextures } from './luke.js';
import { makeVaderTextures } from './vader.js';
import { makeChewbaccaTextures } from './chewbacca.js';
import { makeHanTextures } from './han.js';
import { makeLeiaTextures } from './leia.js';

export function makeStarWarsTextures() {
  return {
    luke: makeLukeTextures(),
    vader: makeVaderTextures(),
    chewbacca: makeChewbaccaTextures(),
    han: makeHanTextures(),
    leia: makeLeiaTextures()
  };
}
