// WebUI/src/contracts/parts/factoryPresets-decode-nonvocoder.js — Non-vocoder timbre decode (part of factoryPresets.js).
import { clampByte, setBits } from './factoryPresets-encode-base.js';
import { toTimbre2Id } from './factoryPresets-decode-infer.js';
import { extractBits } from './factoryPresets-decode-base.js';

export function decodeNonVocoderTimbre(params, raw, b, t) {
  const pid = (k) => (t === 1 ? toTimbre2Id(k) : k);

  params[pid('voiceMode')] = extractBits(raw[b + 1], 6, 7);
  params[pid('unisonDetune')] = raw[b + 2];
  params[pid('pitchTune')] = raw[b + 3] - 64;
  params[pid('pitchBendRange')] = raw[b + 4] - 64;
  params[pid('pitchTranspose')] = raw[b + 5] - 64;
  params[pid('vibratoInt')] = raw[b + 6] - 64;
  params[pid('portamentoTime')] = extractBits(raw[b + 15], 0, 6);
  params[pid('portamentoOn')] = params[pid('portamentoTime')] > 0 ? 1 : 0;

  params[pid('osc1Wave')] = raw[b + 7];
  params[pid('osc1Ctrl1')] = raw[b + 8];
  params[pid('osc1Ctrl2')] = raw[b + 9];
  params[pid('osc1DwgsWave')] = raw[b + 10];
  params[pid('osc2ModType')] = extractBits(raw[b + 12], 4, 5);
  params[pid('osc2Wave')] = extractBits(raw[b + 12], 0, 1);
  params[pid('osc2Semitone')] = raw[b + 13] - 64;
  params[pid('osc2Tune')] = raw[b + 14] - 64;
  params[pid('mixOsc1Level')] = raw[b + 16];
  params[pid('mixOsc2Level')] = raw[b + 17];
  params[pid('mixNoiseLevel')] = raw[b + 18];
  params[pid('filterType')] = raw[b + 19];
  params[pid('filterCutoff')] = raw[b + 20];
  params[pid('filterResonance')] = raw[b + 21];
  params[pid('filterEg1Int')] = raw[b + 22] - 64;
  params[pid('filterVelo')] = raw[b + 23] - 64;
  params[pid('filterKeyTrack')] = raw[b + 24] - 64;
  params[pid('ampLevel')] = raw[b + 25];
  params[pid('ampPan')] = raw[b + 26] - 64;
  params[pid('ampDistortion')] = extractBits(raw[b + 27], 0, 0);
  params[pid('ampGate')] = extractBits(raw[b + 27], 6, 6);
  params[pid('ampVelo')] = raw[b + 28] - 64;
  params[pid('ampKeyTrack')] = raw[b + 29] - 64;
  params[pid('eg1Attack')] = raw[b + 30];
  params[pid('eg1Decay')] = raw[b + 31];
  params[pid('eg1Sustain')] = raw[b + 32];
  params[pid('eg1Release')] = raw[b + 33];
  params[pid('eg2Attack')] = raw[b + 34];
  params[pid('eg2Decay')] = raw[b + 35];
  params[pid('eg2Sustain')] = raw[b + 36];
  params[pid('eg2Release')] = raw[b + 37];
  params[pid('lfo1Wave')] = extractBits(raw[b + 38], 0, 1);
  params[pid('lfo1KeySync')] = extractBits(raw[b + 38], 4, 5);
  params[pid('lfo1Freq')] = raw[b + 39];
  params[pid('lfo1TempoSync')] = extractBits(raw[b + 40], 7, 7);
  params[pid('lfo1SyncNote')] = extractBits(raw[b + 40], 0, 4);
  params[pid('lfo2Wave')] = extractBits(raw[b + 41], 0, 1);
  params[pid('lfo2KeySync')] = extractBits(raw[b + 41], 4, 5);
  params[pid('lfo2Freq')] = raw[b + 42];
  params[pid('lfo2TempoSync')] = extractBits(raw[b + 43], 7, 7);
  params[pid('lfo2SyncNote')] = extractBits(raw[b + 43], 0, 4);

  params[pid('patch1Source')] = extractBits(raw[b + 44], 0, 3);
  params[pid('patch1Destination')] = extractBits(raw[b + 44], 4, 7);
  params[pid('patch1Intensity')] = raw[b + 45] - 64;
  params[pid('patch2Source')] = extractBits(raw[b + 46], 0, 3);
  params[pid('patch2Destination')] = extractBits(raw[b + 46], 4, 7);
  params[pid('patch2Intensity')] = raw[b + 47] - 64;
  params[pid('patch3Source')] = extractBits(raw[b + 48], 0, 3);
  params[pid('patch3Destination')] = extractBits(raw[b + 48], 4, 7);
  params[pid('patch3Intensity')] = raw[b + 49] - 64;
  params[pid('patch4Source')] = extractBits(raw[b + 50], 0, 3);
  params[pid('patch4Destination')] = extractBits(raw[b + 50], 4, 7);
  params[pid('patch4Intensity')] = raw[b + 51] - 64;

  params[pid('modSeqOn')] = extractBits(raw[b + 52], 7, 7);
  params[pid('modSeqResolution')] = extractBits(raw[b + 52], 0, 4);
  params[pid('modSeqType')] = extractBits(raw[b + 53], 2, 3);
  params[pid('seqRunMode')] = extractBits(raw[b + 52], 6, 6);
  params[pid('seqLastStep')] = extractBits(raw[b + 53], 4, 7) + 1;
  params[pid('seqKeySync')] = extractBits(raw[b + 53], 0, 1);

  const seqRows = [
    { destOff: 54, motionOff: 55, stepsOff: 56, destId: 'seq1Dest', motionId: 'seq1Motion', rowIdx: 1 },
    { destOff: 72, motionOff: 73, stepsOff: 74, destId: 'seq2Dest', motionId: 'seq2Motion', rowIdx: 2 },
    { destOff: 90, motionOff: 91, stepsOff: 92, destId: 'seq3Dest', motionId: 'seq3Motion', rowIdx: 3 },
  ];
  for (const r of seqRows) {
    params[pid(r.destId)] = raw[b + r.destOff];
    params[pid(r.motionId)] = extractBits(raw[b + r.motionOff], 0, 0) === 0 ? 1 : 0;
    for (let s = 1; s <= 16; s++) {
      params[pid(`seq${r.rowIdx}Step${s}`)] = raw[b + r.stepsOff + (s - 1)] - 64;
    }
  }
}
