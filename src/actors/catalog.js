import { SPACE_CUTOUTS } from './starwars/spacecutouts.js';

export const ACTOR_CATALOG = [
  ['pip', 'Pip'], ['crow', 'Corvus'], ['amy', 'Amy Winehouse'], ['eltonjohn', 'Elton John'],
  ['jacko', 'Michael Jackson (Jacko)'],
  ['monalisa', 'Mona Lisa'],
  ['soulDancerRuby', 'Ruby'], ['soulDancerPearl', 'Pearl'],
  ['soulDancer', 'Soul Dancer'],
  ['soulDrummer', 'Drummer'], ['soulBassist', 'Double Bassist'],
  ['soulGuitarist', 'Guitarist'], ['soulKeyboardist', 'Keyboard Player'],
  ['luke', 'Luke'], ['vader', 'Darth Vader'], ['leia', 'Princess Leia'],
  ['han', 'Han Solo'], ['chewbacca', 'Chewbacca'], ['stormtrooper', 'Stormtrooper'],
  ['obiwan', 'Obi-Wan Kenobi'], ['yoda', 'Yoda'], ['r2d2', 'R2-D2'], ['c3po', 'C-3PO'],
  ['boba', 'Boba Fett'], ['emperor', 'Emperor Palpatine'],
  ['kermit', 'Kermit the Frog'], ['missPiggy', 'Miss Piggy'], ['fozzie', 'Fozzie Bear'],
  ['gonzo', 'Gonzo'], ['animal', 'Animal'], ['rowlf', 'Rowlf the Dog'],
  ['drTeeth', 'Dr. Teeth'], ['floyd', 'Floyd Pepper'], ['janice', 'Janice'],
  ['zoot', 'Zoot'], ['swedishChef', 'Swedish Chef'], ['statler', 'Statler'],
  ['waldorf', 'Waldorf'], ['scooter', 'Scooter'], ['beaker', 'Beaker'],
  ['bunsen', 'Dr. Bunsen Honeydew'], ['samEagle', 'Sam the Eagle'], ['lips', 'Lips']
].map(([character, name]) => ({ character, name, type: ['crow', 'statler', 'waldorf', 'monalisa'].includes(character) ? 'cutout' : 'marionette', ...(['statler', 'waldorf'].includes(character) ? { width: 1.2, y: 4.37, stickOnly: true } : {}), ...(character === 'monalisa' ? { width: 3.8, y: 3.1 } : {}), headScale: ['amy', 'eltonjohn'].includes(character) ? 2 : 1 })).concat(Object.entries(SPACE_CUTOUTS).map(([character, settings])=>({character,...settings,type:'cutout',stickOnly:true})));

export const PROP_CATALOG = ['letter', 'flower', 'lantern', 'crown', 'book', 'orb', 'key', 'box',
  'vintageMicrophone', 'drink', 'drumKit', 'doubleBass', 'guitar', 'stageKeyboard',
  'grandPiano', 'pianoBench', 'pianoMicrophone', 'rocketCutout', 'earthCutout', 'saturnCutout', 'spacemanCutout',
  'fedora', 'standingMirror', 'standingLamp', 'chicagoTable',
  'lightsaberBlue', 'lightsaberGreen', 'lightsaberRed', 'blaster', 'bowcaster', 'deathstarPlans',
  'banjo', 'saxophone', 'trumpet', 'electricBass', 'electricGuitar', 'muppetBanjo',
  'muppetSax', 'muppetTrumpet', 'trombone', 'mayhemDrums', 'mayhemKeyboard', 'muppetPiano', 'chefTable', 'labBench'];
