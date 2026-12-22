import { makeLightsaberTexture } from './lightsaber.js';
import { makeBlasterTexture } from './blaster.js';
import { makePlansTexture } from './plans.js';

export const STAR_WARS_PROPS = {
  lightsaberblue: { width: 0.24, grip: true, make: () => makeLightsaberTexture('#56b8ff') },
  lightsabergreen: { width: 0.24, grip: true, make: () => makeLightsaberTexture('#66ef9c') },
  lightsaberred: { width: 0.24, grip: true, make: () => makeLightsaberTexture('#ff5268') },
  blaster: { width: 0.6, make: () => makeBlasterTexture() },
  bowcaster: { width: 0.75, make: () => makeBlasterTexture(true) },
  deathstarplans: { width: 0.42, make: () => makePlansTexture() }
};
