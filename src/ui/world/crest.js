// The Crests of Mastery: eight paintings, each made by its own town. One you have not won is only its outline.
import { asset } from '../core.js';
export const crestPic = (id, got = true, cls = '') => `<img class="crest ${got ? '' : 'not'} ${cls}" src="${asset('table', 'crest-' + id)}" alt="">`;
