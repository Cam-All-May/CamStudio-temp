import { DEFAULT_CHAIN } from '@/constants/defaults';
import type { Preset, Chain } from '@/types/project';

/**
 * NoteLab Vocal Lab factory presets adapted to CAM Studio's native Chain schema.
 * Artist names describe broad tonal direction only; these are not artists' actual settings,
 * recordings, plugin chains, or endorsements. Always adjust for the voice, mic and room.
 *
 * NoteLab's de-esser and pitch modules are not represented in CAM Studio's current Chain type.
 * These presets intentionally preserve the supported EQ, compressor, delay and reverb values
 * without falsely claiming that de-essing or pitch correction has been applied.
 */
type VocalSpec = {
  id: string;
  name: string;
  category: string;
  inspiredBy?: string;
  description: string;
  eq: [number, number, number];
  comp: [number, number, number, number];
  delay?: [number, number, number];
  reverb: [number, number];
};

function makeChain(spec: VocalSpec): Chain {
  const chain = structuredClone(DEFAULT_CHAIN);
  chain.bypass = false;
  chain.eq = true;
  chain.bands[1].gain = spec.eq[0];
  chain.bands[3].gain = spec.eq[1];
  chain.bands[4].gain = spec.eq[2];
  chain.compressor = true;
  chain.threshold = spec.comp[0];
  chain.ratio = spec.comp[1];
  chain.attack = spec.comp[2];
  chain.release = spec.comp[3];
  chain.knee = 12;
  const [delayTime, feedback, delayMix] = spec.delay ?? [0.2, 0.2, 0];
  chain.delay = delayMix > 0;
  chain.delayTime = delayTime;
  chain.feedback = feedback;
  chain.delayMix = delayMix;
  chain.reverb = spec.reverb[1] > 0;
  chain.decay = spec.reverb[0];
  chain.reverbMix = spec.reverb[1];
  chain.order = ['eq', 'compressor', 'saturation', 'delay', 'reverb'];
  return chain;
}

const specs: VocalSpec[] = [
  {
    id: 'notelab-lil-tjay', name: 'Melodic street-pop (Lil Tjay style)', category: 'Artist-inspired · Rap',
    inspiredBy: 'Lil Tjay', description: 'Bright, forward and tight with a short slap echo. Add pitch correction separately if desired.',
    eq: [-2, 1, 3], comp: [-20, 4, .008, .12], delay: [.14, .2, .1], reverb: [1.2, .1],
  },
  {
    id: 'notelab-drake', name: 'Smooth melodic rap (Drake style)', category: 'Artist-inspired · Rap',
    inspiredBy: 'Drake', description: 'Warm, controlled and close, with soft rhythmic echo and a medium room.',
    eq: [2, -1, 1.5], comp: [-22, 3, .015, .2], delay: [.3, .3, .12], reverb: [1.8, .14],
  },
  {
    id: 'notelab-lil-durk', name: 'Raw street rap (Lil Durk style)', category: 'Artist-inspired · Rap',
    inspiredBy: 'Lil Durk', description: 'Dry, upfront and mid-forward with fast compression and very little ambience.',
    eq: [1, 2.5, 2], comp: [-24, 5, .005, .09], reverb: [.6, .06],
  },
  {
    id: 'notelab-lil-baby', name: 'Melodic trap flow (Lil Baby style)', category: 'Artist-inspired · Rap',
    inspiredBy: 'Lil Baby', description: 'Forward mids, moderate compression and a very short slap.',
    eq: [-1, 2, 2], comp: [-20, 3.5, .01, .13], delay: [.12, .15, .08], reverb: [.9, .08],
  },
  {
    id: 'notelab-ariana-grande', name: 'Airy pop soprano (Ariana Grande style)', category: 'Artist-inspired · Pop',
    inspiredBy: 'Ariana Grande', description: 'Glossy and bright with a leaner low end and a long, soft room.',
    eq: [-3, 0, 4], comp: [-18, 2.5, .02, .18], delay: [.25, .25, .1], reverb: [2.6, .2],
  },
  {
    id: 'notelab-the-weeknd', name: 'Dark cinematic R&B (The Weeknd style)', category: 'Artist-inspired · R&B',
    inspiredBy: 'The Weeknd', description: 'Dark-leaning tone with a bright top, long echo and large hall ambience.',
    eq: [1, -1, 2.5], comp: [-20, 3, .012, .22], delay: [.375, .35, .16], reverb: [3.4, .22],
  },
  {
    id: 'notelab-travis-scott', name: 'Atmospheric trap (Travis Scott style)', category: 'Artist-inspired · Trap',
    inspiredBy: 'Travis Scott', description: 'Sculpted mids, heavy echo and a wide ambient wash.',
    eq: [0, -2, 3], comp: [-22, 4, .006, .14], delay: [.33, .45, .22], reverb: [3, .25],
  },
  {
    id: 'notelab-afrobeats', name: 'Smooth Afrobeats (Burna Boy style)', category: 'Artist-inspired · Afro',
    inspiredBy: 'Burna Boy', description: 'Warm, even and relaxed, with a light echo and short room.',
    eq: [1, 1, 1.5], comp: [-21, 3, .012, .17], delay: [.22, .22, .1], reverb: [1.5, .13],
  },
  {
    id: 'notelab-adlibs', name: 'Ad-libs and backing vocals', category: 'Vocal role',
    description: 'Thinner low end, wider echo and deeper reverb to place backing parts behind the lead.',
    eq: [-4, -1, 2], comp: [-18, 3, .01, .15], delay: [.25, .4, .25], reverb: [3, .3],
  },
  {
    id: 'notelab-lofi-bedroom', name: 'Lo-fi bedroom', category: 'Creative',
    description: 'Soft, rolled-off top with a warm low end and slow echo.',
    eq: [2, 1, -6], comp: [-18, 2, .02, .25], delay: [.4, .35, .14], reverb: [2.2, .16],
  },
  {
    id: 'notelab-voiceover', name: 'Voiceover and podcast', category: 'Clean',
    description: 'Clear and even, with no echo or reverb.',
    eq: [-2, 1, 1], comp: [-24, 3.5, .01, .2], reverb: [.8, 0],
  },

  // Additional CAM Studio originals: broad style references, not artist replicas.
  {
    id: 'cam-kendrick-inspired', name: 'Dynamic conscious rap (Kendrick-inspired)', category: 'Artist-inspired · Hip-Hop',
    inspiredBy: 'Kendrick Lamar', description: 'Intelligible, forward mids and controlled dynamics for expressive verses.',
    eq: [-1.5, 2.2, 1], comp: [-23, 3.8, .012, .16], reverb: [.8, .05],
  },
  {
    id: 'cam-dababy-inspired', name: 'Punchy bounce rap (DaBaby-inspired)', category: 'Artist-inspired · Rap',
    inspiredBy: 'DaBaby', description: 'Dry, tight and punchy with a firm vocal level and minimal ambience.',
    eq: [-2, 2.5, 1.5], comp: [-26, 4.8, .006, .1], reverb: [.6, .03],
  },
  {
    id: 'cam-sza-inspired', name: 'Airy alternative R&B (SZA-inspired)', category: 'Artist-inspired · R&B',
    inspiredBy: 'SZA', description: 'Soft low mids, open top end and spacious but restrained ambience.',
    eq: [-1, -.5, 2.5], comp: [-20, 2.8, .02, .22], delay: [.28, .28, .12], reverb: [2.8, .2],
  },
  {
    id: 'cam-fik-fameica-inspired', name: 'East African rap lead (Fik Fameica-inspired)', category: 'Artist-inspired · Afro',
    inspiredBy: 'Fik Fameica', description: 'Present, punchy rap tone designed to stay clear over energetic East African production.',
    eq: [-1.5, 2.4, 1.8], comp: [-24, 4.2, .008, .13], delay: [.13, .18, .06], reverb: [.9, .07],
  },
  {
    id: 'cam-central-cee-inspired', name: 'UK drill vocal (Central Cee-inspired)', category: 'Artist-inspired · Drill',
    inspiredBy: 'Central Cee', description: 'Focused, clipped and upfront with a short controlled space.',
    eq: [-2, 2.5, 1.5], comp: [-25, 4.5, .006, .1], delay: [.11, .16, .05], reverb: [.8, .05],
  },
  {
    id: 'cam-dave-inspired', name: 'Clear storytelling rap (Dave-inspired)', category: 'Artist-inspired · UK Rap',
    inspiredBy: 'Dave', description: 'Natural presence and controlled dynamics for detailed, intelligible delivery.',
    eq: [-1, 1.5, 1], comp: [-22, 3.2, .015, .2], reverb: [1, .06],
  },
  {
    id: 'cam-juice-wrld-inspired', name: 'Emotional melodic trap (Juice WRLD-inspired)', category: 'Artist-inspired · Emo Trap',
    inspiredBy: 'Juice WRLD', description: 'Forward melodic vocal with a soft echo and emotional space.',
    eq: [-1, 1.5, 2], comp: [-22, 3.4, .012, .18], delay: [.3, .32, .16], reverb: [2.3, .19],
  },
  {
    id: 'cam-future-inspired', name: 'Dark melodic trap (Future-inspired)', category: 'Artist-inspired · Trap',
    inspiredBy: 'Future', description: 'Darkened midrange, firm control and a roomy melodic tail.',
    eq: [0, -1.5, 2], comp: [-23, 4, .008, .15], delay: [.25, .3, .14], reverb: [2.4, .2],
  },
  {
    id: 'cam-tems-inspired', name: 'Deep soulful Afro-R&B (Tems-inspired)', category: 'Artist-inspired · Afro R&B',
    inspiredBy: 'Tems', description: 'Warm low register, smooth dynamics and a restrained wide room.',
    eq: [1.5, .5, 1.5], comp: [-21, 2.8, .02, .22], delay: [.24, .22, .1], reverb: [2, .16],
  },
  {
    id: 'cam-rema-inspired', name: 'Bright Afro-fusion lead (Rema-inspired)', category: 'Artist-inspired · Afro',
    inspiredBy: 'Rema', description: 'Bright, rhythmic and forward with a compact echo.',
    eq: [-1, 1.5, 2.5], comp: [-23, 3.4, .01, .16], delay: [.2, .24, .1], reverb: [1.5, .12],
  },
  {
    id: 'cam-ayra-inspired', name: 'Silky Afropop lead (Ayra Starr-inspired)', category: 'Artist-inspired · Pop',
    inspiredBy: 'Ayra Starr', description: 'Open high end, smooth compression and light ambience for melodic hooks.',
    eq: [-2, .5, 3], comp: [-20, 2.8, .018, .2], delay: [.22, .2, .1], reverb: [1.9, .16],
  },
  {
    id: 'cam-uk-drill', name: 'UK Drill — tight doubles', category: 'Drill',
    description: 'A compact, forward chain for layered drill doubles and response vocals.',
    eq: [-3, 1.5, 0], comp: [-27, 4.5, .006, .11], delay: [.12, .2, .08], reverb: [.9, .08],
  },
  {
    id: 'cam-afro-melodic', name: 'Afro melodic hook', category: 'Afro',
    description: 'Warm, bright and rhythmic for sung hooks and melodic rap.',
    eq: [1, 1, 2], comp: [-22, 3.2, .014, .18], delay: [.24, .25, .12], reverb: [1.8, .16],
  },
  {
    id: 'cam-pop-stack', name: 'Modern pop vocal stack', category: 'Pop',
    description: 'Polished presence and moderate space for layered choruses.',
    eq: [-2, 1.5, 2.5], comp: [-24, 3.6, .012, .16], delay: [.2, .25, .1], reverb: [2, .18],
  },
  {
    id: 'cam-intimate-rnb', name: 'Intimate R&B close mic', category: 'R&B',
    description: 'Warm, close and controlled with subtle room ambience.',
    eq: [1, .2, 1], comp: [-21, 2.7, .02, .22], reverb: [1.2, .08],
  },
];

export const NOTELAB_VOCAL_PRESETS: Preset[] = specs.map((spec) => ({
  id: spec.id,
  version: 1,
  name: spec.name,
  category: spec.category,
  description: spec.description + (spec.inspiredBy ? ' Style-inspired only; not an actual artist chain or endorsement.' : '') +
    ' CAM Studio native mapping: EQ, compression, delay and reverb. NoteLab de-esser and pitch stages are not included in this adapter.',
  chain: makeChain(spec),
  factory: true,
  tags: ['notelab-migration', spec.category.toLowerCase(), ...(spec.inspiredBy ? [spec.inspiredBy.toLowerCase()] : [])],
}));
