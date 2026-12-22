import { makeLukeTextures } from './luke.js';
import { makeVaderTextures } from './vader.js';
import { makeChewbaccaTextures } from './chewbacca.js';
import { makeHanTextures } from './han.js';
import { makeLeiaTextures } from './leia.js';
import { makeEnsembleTextures } from './ensemble.js';
import { makeSpaceCutoutTextures } from './spacecutouts.js';

export function makeStarWarsTextures() {
  return {
    ...makeEnsembleTextures(),
    ...makeSpaceCutoutTextures(),
    luke: makeLukeTextures(),
    vader: makeVaderTextures(),
    chewbacca: makeChewbaccaTextures(),
    han: makeHanTextures(),
    leia: makeLeiaTextures()
  };
}
