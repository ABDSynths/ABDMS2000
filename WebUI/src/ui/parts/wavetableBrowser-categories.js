// WebUI/src/ui/parts/wavetableBrowser-categories.js — Category definitions + bootstrap catalog (part of wavetableBrowser.js).

// ─── Category definitions (mirrors WaveCategory.h) ──────────────────────────
export const CATEGORIES = [
  { id: 0,  name: 'All',            css: 'cat-all' },
  { id: 1,  name: 'Synth Wave',     css: 'cat-synthwave' },
  { id: 2,  name: 'Bell / Digital', css: 'cat-digibell' },
  { id: 3,  name: 'Organ',          css: 'cat-organ' },
  { id: 4,  name: 'Piano / Clav',   css: 'cat-piano' },
  { id: 5,  name: 'Guitar',         css: 'cat-guitar' },
  { id: 6,  name: 'Bass',           css: 'cat-bass' },
  { id: 7,  name: 'Strings / Brass', css: 'cat-strings' },
  { id: 8,  name: 'Voice',          css: 'cat-voice' },
  { id: 9,  name: 'Basic Shapes',   css: 'cat-basic' },
  { id: 10, name: 'Bass / Lead',    css: 'cat-basslead' },
  { id: 11, name: 'Pad / Ambient',  css: 'cat-pad' },
  { id: 12, name: 'Organic / Vocal', css: 'cat-organic' },
  { id: 13, name: 'Brass / Wind',   css: 'cat-brass' },
  { id: 14, name: 'Keys / Mallets', css: 'cat-keys' },
  { id: 15, name: 'FX / Metal',     css: 'cat-fx' },
  { id: 16, name: 'Chip / 8-Bit',   css: 'cat-chip' },
  { id: 17, name: 'User Waves',     css: 'cat-user' },
];

// Category ID → CSS class map
export const CAT_CSS = {};
CATEGORIES.forEach(c => { CAT_CSS[c.id] = c.css; });

// ─── Bootstrap catalog (matches C++ DWGSTables exactly) ──────────────────────
// Slot ranges: 0-63 DWGS, 64-159 ProphetVS, 128-255 AKWF, 256-383 AKWF extras, 384-511 User
export const BOOTSTRAP_CATALOG = [
  // Slots 0-63: Korg DWGS Standard
  { slot: 0, name: 'SynWave 1', cat: 1 }, { slot: 1, name: 'SynWave 2', cat: 1 },
  { slot: 2, name: 'SynWave 3', cat: 1 }, { slot: 3, name: 'SynWave 4', cat: 1 },
  { slot: 4, name: 'SynWave 5', cat: 1 }, { slot: 5, name: 'SynWave 6', cat: 1 },
  { slot: 6, name: 'SynWave 7', cat: 1 }, { slot: 7, name: 'SynWave 8', cat: 1 },
  { slot: 8, name: '5th Wave 1', cat: 1 }, { slot: 9, name: '5th Wave 2', cat: 1 },
  { slot: 10, name: '5th Wave 3', cat: 1 },
  { slot: 11, name: 'Digi 1', cat: 2 }, { slot: 12, name: 'Digi 2', cat: 2 },
  { slot: 13, name: 'Digi 3', cat: 2 }, { slot: 14, name: 'Digi 4', cat: 2 },
  { slot: 15, name: 'Digi 5', cat: 2 }, { slot: 16, name: 'Digi 6', cat: 2 },
  { slot: 17, name: 'Digi 7', cat: 2 }, { slot: 18, name: 'Digi 8', cat: 2 },
  { slot: 19, name: 'Endless', cat: 1 },
  { slot: 20, name: 'E.Organ 1', cat: 3 }, { slot: 21, name: 'E.Organ 2', cat: 3 },
  { slot: 22, name: 'E.Organ 3', cat: 3 }, { slot: 23, name: 'E.Organ 4', cat: 3 },
  { slot: 24, name: 'E.Organ 5', cat: 3 }, { slot: 25, name: 'E.Organ 6', cat: 3 },
  { slot: 26, name: 'E.Organ 7', cat: 3 }, { slot: 27, name: 'E.Organ 8', cat: 3 },
  { slot: 28, name: 'Clav 1', cat: 4 }, { slot: 29, name: 'Clav 2', cat: 4 },
  { slot: 30, name: 'A.Piano 1', cat: 4 }, { slot: 31, name: 'A.Piano 2', cat: 4 },
  { slot: 32, name: 'A.Piano 3', cat: 4 },
  { slot: 33, name: 'E.P. 1', cat: 4 }, { slot: 34, name: 'E.P. 2', cat: 4 },
  { slot: 35, name: 'E.P. 3', cat: 4 }, { slot: 36, name: 'E.P. 4', cat: 4 },
  { slot: 37, name: 'E.P. 5', cat: 4 }, { slot: 38, name: 'Wurl 1', cat: 4 },
  { slot: 39, name: 'A.Guitar 1', cat: 5 }, { slot: 40, name: 'A.Guitar 2', cat: 5 },
  { slot: 41, name: 'E.Guitar 1', cat: 5 }, { slot: 42, name: 'E.Guitar 2', cat: 5 },
  { slot: 43, name: 'E.Guitar 3', cat: 5 }, { slot: 44, name: 'Mute Gt', cat: 5 },
  { slot: 45, name: 'A.Bass', cat: 6 }, { slot: 46, name: 'E.Bass 1', cat: 6 },
  { slot: 47, name: 'E.Bass 2', cat: 6 },
  { slot: 48, name: 'Synth Bass 1', cat: 6 }, { slot: 49, name: 'Synth Bass 2', cat: 6 },
  { slot: 50, name: 'Synth Bass 3', cat: 6 }, { slot: 51, name: 'Synth Bass 4', cat: 6 },
  { slot: 52, name: 'Bell 1', cat: 2 }, { slot: 53, name: 'Bell 2', cat: 2 },
  { slot: 54, name: 'Bell 3', cat: 2 }, { slot: 55, name: 'Bell 4', cat: 2 },
  { slot: 56, name: 'Voice 1', cat: 8 }, { slot: 57, name: 'Voice 2', cat: 8 },
  { slot: 58, name: 'Voice 3', cat: 8 }, { slot: 59, name: 'Voice 4', cat: 8 },
  { slot: 60, name: 'Strings 1', cat: 7 }, { slot: 61, name: 'Strings 2', cat: 7 },
  { slot: 62, name: 'Brass', cat: 7 }, { slot: 63, name: 'SynBrass', cat: 7 },
  // Slots 64-159: Prophet VS (96 waves, cat=1 SynthWave as per C++)
  ...Array.from({ length: 96 }, (_, i) => ({
    slot: 64 + i,
    name: `PVS_${String(i + 33).padStart(3, '0')}`,
    cat: 1,
  })),
  // Slots 160-287: AKWF Curated (128 waves)
  ...[
    'AKWF_Saw', 'AKWF_Saw_Reso', 'AKWF_Square', 'AKWF_Square_50', 'AKWF_Triangle', 'AKWF_Tri_Soft', 'AKWF_Sine', 'AKWF_Sine_Harm',
    'AKWF_Pulse_25', 'AKWF_Pulse_10', 'AKWF_Pulse_5', 'AKWF_Ramp', 'AKWF_Sub_Bass', 'AKWF_TB303_Saw', 'AKWF_JP8000_Saw', 'AKWF_JP8000_Sq',
    'AKWF_Bass_1', 'AKWF_Bass_2', 'AKWF_Bass_FM', 'AKWF_Bass_Reese', 'AKWF_Lead_1', 'AKWF_Lead_2', 'AKWF_Lead_Square', 'AKWF_Mono_Lead',
    'AKWF_Acid_1', 'AKWF_Acid_2', 'AKWF_Hoover', 'AKWF_DnB_Bass', 'AKWF_Wobble_1', 'AKWF_Wobble_2', 'AKWF_Dubstep_Growl', 'AKWF_Neuro_Bass',
    'AKWF_Pad_1', 'AKWF_Pad_2', 'AKWF_Pad_3', 'AKWF_Pad_Bright', 'AKWF_Pad_Dark', 'AKWF_DigiPad', 'AKWF_Sweep_Up', 'AKWF_Sweep_Down',
    'AKWF_Ambient_1', 'AKWF_Ambient_2', 'AKWF_Atmos_1', 'AKWF_Atmos_2', 'AKWF_Glass', 'AKWF_Crystal', 'AKWF_Evolving_1', 'AKWF_Evolving_2',
    'AKWF_Vocal_A', 'AKWF_Vocal_E', 'AKWF_Vocal_I', 'AKWF_Vocal_O', 'AKWF_Vocal_U', 'AKWF_Choir_1', 'AKWF_Choir_2', 'AKWF_Voice_Synth',
    'AKWF_Whistle', 'AKWF_Beatbox', 'AKWF_AcGuitar', 'AKWF_Violin', 'AKWF_Cello', 'AKWF_Flute', 'AKWF_Clarinet', 'AKWF_Oboe',
    'AKWF_Brass_1', 'AKWF_Brass_2', 'AKWF_Brass_Ens', 'AKWF_Trumpet', 'AKWF_Trombone', 'AKWF_Sax_Alto', 'AKWF_Sax_Tenor', 'AKWF_Horn',
    'AKWF_Tuba', 'AKWF_Brass_Syn', 'AKWF_Brass_Fall', 'AKWF_Brass_Stab', 'AKWF_Harmonica', 'AKWF_Accordion', 'AKWF_Bagpipe', 'AKWF_Didgeridoo',
    'AKWF_Piano_1', 'AKWF_Piano_2', 'AKWF_EPiano_1', 'AKWF_EPiano_2', 'AKWF_Clav', 'AKWF_Organ_1', 'AKWF_Organ_2', 'AKWF_Organ_TW',
    'AKWF_Bell_1', 'AKWF_Bell_2', 'AKWF_Marimba', 'AKWF_Xylophone', 'AKWF_Vibes', 'AKWF_Glock', 'AKWF_MusicBox', 'AKWF_Kalimba',
    'AKWF_Metal_Hit', 'AKWF_Metal_Clang', 'AKWF_Metal_Sheet', 'AKWF_Metal_Pipe', 'AKWF_Laser', 'AKWF_Zap', 'AKWF_Riser', 'AKWF_Downer',
    'AKWF_Noise_W', 'AKWF_Noise_P', 'AKWF_Static', 'AKWF_Buzz', 'AKWF_Glitch_1', 'AKWF_Glitch_2', 'AKWF_Scratch', 'AKWF_Siren',
    'NES_Square_1', 'NES_Square_2', 'NES_Triangle', 'NES_Noise_Short', 'NES_Noise_Long', 'NES_DPCM_1', 'NES_DPCM_2', 'NES_DPCM_3',
    'NES_DPCM_4', 'NES_DPCM_5', 'NES_DPCM_6', 'NES_DPCM_7', 'NES_DPCM_8', 'NES_DPCM_9', 'NES_DPCM_10', 'NES_DPCM_11'
  ].map((name, i) => ({
    slot: 160 + i,
    name,
    cat: i < 16 ? 9 : (i < 32 ? 10 : (i < 48 ? 11 : (i < 64 ? 12 : (i < 80 ? 13 : (i < 96 ? 14 : (i < 112 ? 15 : 16))))))
  })),
  // Slots 288-383: AKWF Extras (96 waves)
  ...[
    'AKWF_Saw_Bright', 'AKWF_Saw_Dark', 'AKWF_Square_Fat', 'AKWF_Pulse_Tight', 'AKWF_Tri_Fold', 'AKWF_Sine_Warm', 'AKWF_Reso_Sweep', 'AKWF_Formant_1',
    'AKWF_Bass_3', 'AKWF_Bass_Grit', 'AKWF_Lead_3', 'AKWF_Lead_Aggro', 'AKWF_Arp_1', 'AKWF_Arp_2', 'AKWF_Pluck_1', 'AKWF_Pluck_2',
    'AKWF_Pad_4', 'AKWF_Pad_Vox', 'AKWF_Swell_1', 'AKWF_Swell_2', 'AKWF_Drone_1', 'AKWF_Drone_2', 'AKWF_Texture_1', 'AKWF_Texture_2',
    'AKWF_Voice_Robot', 'AKWF_Voice_Alien', 'AKWF_Choir_Synth', 'AKWF_Strings_Warm', 'AKWF_Cello_Synth', 'AKWF_Violin_Syn', 'AKWF_Flute_Pan', 'AKWF_Guitar_Nyl',
    'AKWF_Brass_3', 'AKWF_Brass_Soft', 'AKWF_Horn_Ens', 'AKWF_Trumpet_Mute', 'AKWF_Sax_Sop', 'AKWF_Sax_Bari', 'AKWF_Clarinet_2', 'AKWF_Flute_2',
    'AKWF_Piano_Soft', 'AKWF_EPiano_Warm', 'AKWF_Toy_Piano', 'AKWF_Harpsichord', 'AKWF_Steel_Drum', 'AKWF_Tubular', 'AKWF_Bell_3', 'AKWF_Celesta',
    'AKWF_LFO_Sweep', 'AKWF_Metal_Spring', 'AKWF_FX_Drop', 'AKWF_FX_Whoosh', 'AKWF_FX_Impact', 'AKWF_FX_Explosion', 'AKWF_FX_Wind', 'AKWF_FX_Thunder',
    'AKWF_FX_Robot', 'AKWF_FX_Alien', 'AKWF_Atari_Bass', 'AKWF_Atari_Lead', 'AKWF_Sega_FM', 'AKWF_PC_Speaker', 'AKWF_C64_Pulse', 'AKWF_C64_Saw',
    'AKWF_Amiga_Paula', 'AKWF_ST_Yamaha', 'AKWF_Moog_Saw', 'AKWF_Moog_Square', 'AKWF_Oberheim_Saw', 'AKWF_Roland_Saw', 'AKWF_Yamaha_Saw', 'AKWF_Korg_Saw',
    'AKWF_CS80_Saw', 'AKWF_Juno_Saw', 'AKWF_Sitar', 'AKWF_Banjo', 'AKWF_Mandolin', 'AKWF_Balinese', 'AKWF_Harp', 'AKWF_Koto',
    'AKWF_Shamisen', 'AKWF_Dulcimer', 'AKWF_Kick_808', 'AKWF_Snare_808', 'AKWF_Hat_Closed', 'AKWF_Cymbal', 'AKWF_Tom_Low', 'AKWF_Tom_High',
    'AKWF_Clap_808', 'AKWF_Rimshot', 'AKWF_Choir_Male', 'AKWF_Choir_Female', 'AKWF_Ooh', 'AKWF_Aah', 'AKWF_Talk_Box', 'AKWF_Vocoder_1'
  ].map((name, i) => ({
    slot: 288 + i,
    name,
    cat: i < 8 ? 9 : i < 16 ? 10 : i < 24 ? 11 : i < 32 ? 12 : i < 40 ? 13 : i < 48 ? 14 : i < 58 ? 15 : i < 66 ? 16 : 10,
  })),
  // Slots 384-511: User bank
  ...Array.from({ length: 128 }, (_, i) => ({
    slot: 384 + i,
    name: `User_${i + 1}`,
    cat: 17,
  })),
];
