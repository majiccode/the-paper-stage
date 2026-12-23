import { makeKermitTextures } from './kermit.js';
import { makeMissPiggyTextures } from './missPiggy.js';
import { makeFozzieTextures } from './fozzie.js';
import { makeGonzoTextures } from './gonzo.js';
import { makeAnimalTextures } from './animal.js';
import { makeRowlfTextures } from './rowlf.js';
import { makeDrTeethTextures } from './drTeeth.js';
import { makeFloydTextures } from './floyd.js';
import { makeJaniceTextures } from './janice.js';
import { makeZootTextures } from './zoot.js';
import { makeSwedishChefTextures } from './swedishChef.js';
import { makeStatlerTextures } from './statler.js';
import { makeWaldorfTextures } from './waldorf.js';
import { makeScooterTextures } from './scooter.js';
import { makeBeakerTextures } from './beaker.js';
import { makeBunsenTextures } from './bunsen.js';
import { makeSamEagleTextures } from './samEagle.js';
import { makeLipsTextures } from './lips.js';

export function makeMuppetTextures() {
  return {
    kermit: makeKermitTextures(),
    missPiggy: makeMissPiggyTextures(),
    fozzie: makeFozzieTextures(),
    gonzo: makeGonzoTextures(),
    animal: makeAnimalTextures(),
    rowlf: makeRowlfTextures(),
    drTeeth: makeDrTeethTextures(),
    floyd: makeFloydTextures(),
    janice: makeJaniceTextures(),
    zoot: makeZootTextures(),
    lips: makeLipsTextures(),
    swedishChef: makeSwedishChefTextures(),
    statler: makeStatlerTextures(),
    waldorf: makeWaldorfTextures(),
    scooter: makeScooterTextures(),
    beaker: makeBeakerTextures(),
    bunsen: makeBunsenTextures(),
    samEagle: makeSamEagleTextures()
  };
}
