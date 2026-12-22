import { makeCharacterTextures } from './shared.js';

const COSTUMES = {
  stormtrooper: { skin:'#17222c', hair:'#f0f4ee', cloth:'#e7ede8', trousers:'#e6ede8', boots:'#f0f3e9' },
  obiwan: { skin:'#e0bc9b', hair:'#bcb9aa', cloth:'#c9b99b', trousers:'#a89372', boots:'#65513c' },
  yoda: { skin:'#8fa575', hair:'#819665', cloth:'#bcb397', trousers:'#91856e', boots:'#758157' },
  r2d2: { skin:'#bbcbd0', hair:'#bbcbd0', cloth:'#e9eadd', trousers:'#d7dedd', boots:'#cdd8d8' },
  c3po: { skin:'#d6b76b', hair:'#d6b76b', cloth:'#d4ae59', trousers:'#c9a353', boots:'#b99b59' },
  boba: { skin:'#4b715e', hair:'#4b715e', cloth:'#9ca68c', trousers:'#a5a991', boots:'#687062' },
  emperor: { skin:'#bcb19c', hair:'#17151e', cloth:'#24212d', trousers:'#282331', boots:'#15131e' }
};
export function makeEnsembleTextures() { return Object.fromEntries(Object.entries(COSTUMES).map(([key,costume])=>[key,makeCharacterTextures(key,costume)])); }
