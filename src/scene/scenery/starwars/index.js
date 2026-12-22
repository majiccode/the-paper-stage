import { makeTatooineScenery } from './tatooine.js';
import { makeDeathStarScenery } from './deathstar.js';
import { makeEndorScenery } from './endor.js';

export function makeStarWarsScenery() {
  return [...makeTatooineScenery(), ...makeDeathStarScenery(), ...makeEndorScenery()];
}
