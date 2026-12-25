// WebUI/src/contracts/parts/paramStore-randomizer.js — Randomizador musical (parte de paramStore.js).
export function ParamStoreRandomizer(instance) {
  function generateMusicalRandom(bridge) {
    instance.recordSnapshot('RANDOMIZE PATCH');
    const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const musicalIntervals = [-12, -7, -5, 0, 0, 7, 12];
    const stepLengths = [4, 8, 12, 16];

    const patch = {};

    const randomizeTimbre = (prefix) => {
      const pid = (base) =>
        prefix ? prefix + base.charAt(0).toUpperCase() + base.slice(1) : base;

      patch[pid('voiceMode')] = randomInt(0, 2);
      patch[pid('unisonDetune')] = randomInt(5, 45);
      patch[pid('portamentoTime')] = Math.random() < 0.5 ? randomInt(0, 45) : 0;

      patch[pid('osc1Wave')] = randomInt(0, 6);
      patch[pid('osc1Ctrl1')] = randomInt(0, 127);
      patch[pid('osc1Ctrl2')] = randomInt(0, 127);
      patch[pid('osc1DwgsWave')] = randomInt(0, 63);

      patch[pid('osc2Wave')] = randomInt(0, 2);
      const osc2Mod = Math.random() < 0.65 ? 0 : randomInt(1, 3);
      patch[pid('osc2ModType')] = osc2Mod;
      patch[pid('osc2Semitone')] =
        osc2Mod === 0
          ? musicalIntervals[randomInt(0, musicalIntervals.length - 1)]
          : randomInt(-12, 12);
      patch[pid('osc2Tune')] = randomInt(-15, 15);

      patch[pid('mixOsc1Level')] = randomInt(65, 127);
      patch[pid('mixOsc2Level')] = randomInt(45, 127);
      patch[pid('mixNoiseLevel')] = randomInt(0, 45);

      const fType = randomInt(0, 3);
      patch[pid('filterType')] = fType;
      patch[pid('filterCutoff')] = fType === 3 ? randomInt(0, 40) : randomInt(35, 127);
      patch[pid('filterResonance')] = randomInt(0, 38);
      patch[pid('filterEg1Int')] = randomInt(-25, 25);
      patch[pid('filterKeyTrack')] = randomInt(-30, 30);
      patch[pid('filterVelo')] = randomInt(-30, 30);

      patch[pid('ampLevel')] = randomInt(110, 127);
      patch[pid('ampPan')] = randomInt(-25, 25);
      patch[pid('ampDistortion')] = Math.random() > 0.8 ? 1 : 0;
      patch[pid('ampKeyTrack')] = randomInt(-25, 25);
      patch[pid('ampVelo')] = randomInt(0, 45);

      patch[pid('eg1Attack')] = randomInt(0, 38);
      patch[pid('eg1Decay')] = randomInt(20, 110);
      patch[pid('eg1Sustain')] = randomInt(0, 127);
      patch[pid('eg1Release')] = randomInt(10, 90);

      patch[pid('eg2Attack')] = randomInt(0, 38);
      const eg2Sus = randomInt(0, 127);
      patch[pid('eg2Sustain')] = eg2Sus;
      patch[pid('eg2Decay')] = eg2Sus < 35 ? randomInt(55, 115) : randomInt(20, 105);
      patch[pid('eg2Release')] = randomInt(12, 85);

      patch[pid('lfo1Wave')] = randomInt(0, 3);
      patch[pid('lfo1KeySync')] = randomInt(0, 2);
      patch[pid('lfo1TempoSync')] = Math.random() < 0.5 ? 1 : 0;
      patch[pid('lfo1SyncNote')] = randomInt(0, 14);
      patch[pid('lfo1Freq')] = randomInt(10, 100);

      patch[pid('lfo2Wave')] = randomInt(0, 3);
      patch[pid('lfo2KeySync')] = randomInt(0, 2);
      patch[pid('lfo2TempoSync')] = Math.random() < 0.5 ? 1 : 0;
      patch[pid('lfo2SyncNote')] = randomInt(0, 14);
      patch[pid('lfo2Freq')] = randomInt(10, 100);

      for (let p = 1; p <= 4; p++) {
        patch[pid(`patch${p}Source`)] = randomInt(0, 7);
        patch[pid(`patch${p}Destination`)] = randomInt(0, 7);
        patch[pid(`patch${p}Intensity`)] = Math.random() < 0.5 ? randomInt(-31, 31) : 0;
      }

      patch[pid('modSeqOn')] = Math.random() < 0.35 ? 1 : 0;
      patch[pid('modSeqType')] = randomInt(0, 3);
      patch[pid('modSeqResolution')] = randomInt(2, 8);
      patch[pid('seqLastStep')] = stepLengths[randomInt(0, stepLengths.length - 1)];
      patch[pid('seqRunMode')] = randomInt(0, 1);
      patch[pid('seqKeySync')] = randomInt(0, 2);

      for (let lane = 1; lane <= 3; lane++) {
        const dest = randomInt(0, 30);
        patch[pid(`seq${lane}Dest`)] = dest;
        patch[pid(`seq${lane}Motion`)] = randomInt(0, 1);
        const maxStepVal = dest === 2 ? 6 : (dest === 1 || dest === 6 ? 24 : 63);
        for (let step = 1; step <= 16; step++) {
          patch[pid(`seq${lane}Step${step}`)] = randomInt(-maxStepVal, maxStepVal);
        }
      }
    };

    randomizeTimbre('');
    randomizeTimbre('t2');

    patch.eqLowFreq = randomInt(0, 3);
    patch.eqLowGain = randomInt(60, 76);
    patch.eqHighFreq = randomInt(0, 3);
    patch.eqHighGain = randomInt(60, 76);

    patch.modFxOn = Math.random() < 0.75 ? 1 : 0;
    patch.modFxType = randomInt(0, 2);
    patch.modFxSpeed = randomInt(15, 90);
    patch.modFxDepth = randomInt(25, 95);

    patch.delayOn = Math.random() < 0.70 ? 1 : 0;
    patch.delayType = randomInt(0, 2);
    patch.delayTime = randomInt(20, 95);
    patch.delayDepth = randomInt(20, 75);
    patch.delayFeedback = randomInt(15, 75);

    patch.arpOn = Math.random() < 0.30 ? 1 : 0;
    patch.arpLatch = Math.random() < 0.5 ? 1 : 0;
    patch.arpType = randomInt(0, 5);
    patch.arpRange = randomInt(1, 4);
    patch.arpGate = randomInt(33, 127);
    patch.arpResolution = randomInt(2, 7);

    instance.syncAll(patch);

    if (bridge && typeof bridge.setParam === 'function') {
      for (const [id, val] of Object.entries(patch)) {
        bridge.setParam(id, val);
      }
    }
  }

  return { generateMusicalRandom };
}
