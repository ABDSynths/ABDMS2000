// WebUI/src/contracts/parts/factoryPresets-encode-nonvocoder.js — Non-vocoder timbre encode (part of factoryPresets.js).
import { clampByte, setBits } from './factoryPresets-encode-base.js';
import { toTimbre2Id } from './factoryPresets-decode-infer.js';

export function encodeNonVocoderTimbre(params, raw, b, t) {
  const val = (k, def = 0) => (params[k] !== undefined ? Number(params[k]) : def);

  const pid = (k) => (t === 1 ? toTimbre2Id(k) : k);

  const vMode = clampByte(val(pid('voiceMode'), val('voiceMode', 1)), 0, 2);
  raw[b + 1] = setBits(0, 6, 7, vMode);
  raw[b + 2] = clampByte(val(pid('unisonDetune'), val('unisonDetune', 0)), 0, 99);
  raw[b + 3] = clampByte(val(pid('pitchTune'), val('pitchTune', 0)) + 64, 0, 127);
  raw[b + 4] = clampByte(val(pid('pitchBendRange'), val('pitchBendRange', 0)) + 64, 0, 127);
  raw[b + 5] = clampByte(val(pid('pitchTranspose'), val('pitchTranspose', 0)) + 64, 0, 127);
  raw[b + 6] = clampByte(val(pid('vibratoInt'), val('vibratoInt', 0)) + 64, 0, 127);

  raw[b + 7] = clampByte(val(pid('osc1Wave'), 0), 0, 7);
  raw[b + 8] = clampByte(val(pid('osc1Ctrl1'), 0), 0, 127);
  raw[b + 9] = clampByte(val(pid('osc1Ctrl2'), 0), 0, 127);
  raw[b + 10] = clampByte(val(pid('osc1DwgsWave'), 0), 0, 63);

  const osc2Wave = clampByte(val(pid('osc2Wave'), 0), 0, 2);
  const osc2Mod = clampByte(val(pid('osc2ModType'), 0), 0, 3);
  raw[b + 12] = setBits(setBits(0, 0, 1, osc2Wave), 4, 5, osc2Mod);
  raw[b + 13] = clampByte(val(pid('osc2Semitone'), 0) + 64, 40, 88);
  raw[b + 14] = clampByte(val(pid('osc2Tune'), 0) + 64, 1, 127);

  const portaOn = Math.round(val('portamentoOn', 1)) !== 0;
  const portaVal = t === 0 ? val('portamentoTime', 0) : val('t2PortamentoTime', val('portamentoTime', 0));
  raw[b + 15] = portaOn ? clampByte(portaVal, 0, 127) : 0;

  raw[b + 16] = clampByte(val(pid('mixOsc1Level'), 127), 0, 127);
  raw[b + 17] = clampByte(val(pid('mixOsc2Level'), 0), 0, 127);
  raw[b + 18] = clampByte(val(pid('mixNoiseLevel'), 0), 0, 127);

  raw[b + 19] = clampByte(val(pid('filterType'), 0), 0, 3);
  raw[b + 20] = clampByte(val(pid('filterCutoff'), 64), 0, 127);
  raw[b + 21] = clampByte(val(pid('filterResonance'), 0), 0, 127);
  raw[b + 22] = clampByte(val(pid('filterEg1Int'), 0) + 64, 1, 127);
  raw[b + 23] = clampByte(val(pid('filterVelo'), 0) + 64, 1, 127);
  raw[b + 24] = clampByte(val(pid('filterKeyTrack'), 0) + 64, 1, 127);

  raw[b + 25] = clampByte(val(pid('ampLevel'), 127), 0, 127);
  raw[b + 26] = clampByte(val(pid('ampPan'), 0) + 64, 1, 127);
  raw[b + 27] = setBits(setBits(0, 0, 0, clampByte(val(pid('ampDistortion'), 0), 0, 1)), 6, 6, clampByte(val(pid('ampGate'), 0), 0, 1));
  raw[b + 28] = clampByte(val(pid('ampVelo'), 0) + 64, 1, 127);
  raw[b + 29] = clampByte(val(pid('ampKeyTrack'), 0) + 64, 1, 127);

  raw[b + 30] = clampByte(val(pid('eg1Attack'), 0), 0, 127);
  raw[b + 31] = clampByte(val(pid('eg1Decay'), 64), 0, 127);
  raw[b + 32] = clampByte(val(pid('eg1Sustain'), 100), 0, 127);
  raw[b + 33] = clampByte(val(pid('eg1Release'), 30), 0, 127);

  raw[b + 34] = clampByte(val(pid('eg2Attack'), 0), 0, 127);
  raw[b + 35] = clampByte(val(pid('eg2Decay'), 64), 0, 127);
  raw[b + 36] = clampByte(val(pid('eg2Sustain'), 127), 0, 127);
  raw[b + 37] = clampByte(val(pid('eg2Release'), 40), 0, 127);

  raw[b + 38] = setBits(setBits(0, 0, 1, clampByte(val(pid('lfo1Wave'), 2), 0, 3)), 4, 5, clampByte(val(pid('lfo1KeySync'), 0), 0, 3));
  raw[b + 39] = clampByte(val(pid('lfo1Freq'), 40), 0, 127);
  raw[b + 40] = setBits(setBits(0, 7, 7, clampByte(val(pid('lfo1TempoSync'), 0), 0, 1)), 0, 4, clampByte(val(pid('lfo1SyncNote'), 4), 0, 14));

  raw[b + 41] = setBits(setBits(0, 0, 1, clampByte(val(pid('lfo2Wave'), 2), 0, 3)), 4, 5, clampByte(val(pid('lfo2KeySync'), 0), 0, 3));
  raw[b + 42] = clampByte(val(pid('lfo2Freq'), 40), 0, 127);
  raw[b + 43] = setBits(setBits(0, 7, 7, clampByte(val(pid('lfo2TempoSync'), 0), 0, 1)), 0, 4, clampByte(val(pid('lfo2SyncNote'), 4), 0, 14));

  for (let slot = 1; slot <= 4; slot++) {
    const src = clampByte(val(pid(`patch${slot}Source`), 0), 0, 7);
    const dst = clampByte(val(pid(`patch${slot}Destination`), 0), 0, 7);
    const intensity = clampByte(val(pid(`patch${slot}Intensity`), 0) + 64, 1, 127);
    raw[b + 44 + (slot - 1) * 2] = setBits(setBits(0, 0, 3, src), 4, 7, dst);
    raw[b + 45 + (slot - 1) * 2] = intensity;
  }

  const modSeqOn = clampByte(val(pid('modSeqOn'), val('modSeqOn', 0)), 0, 1);
  const seqRunMode = clampByte(val(pid('seqRunMode'), 1), 0, 1);
  const modSeqRes = clampByte(val(pid('modSeqResolution'), val('modSeqResolution', 3)), 0, 15);
  raw[b + 52] = setBits(setBits(setBits(0, 7, 7, modSeqOn), 6, 6, seqRunMode), 0, 4, modSeqRes);

  const seqLastStep = clampByte(val(pid('seqLastStep'), 16) - 1, 0, 15);
  const modSeqType = clampByte(val(pid('modSeqType'), val('modSeqType', 0)), 0, 3);
  const seqKeySync = clampByte(val(pid('seqKeySync'), 0), 0, 3);
  raw[b + 53] = setBits(setBits(setBits(0, 4, 7, seqLastStep), 2, 3, modSeqType), 0, 1, seqKeySync);

  const seqRows = [
    { destOff: 54, motionOff: 55, stepsOff: 56, destId: 'seq1Dest', motionId: 'seq1Motion', rowIdx: 1 },
    { destOff: 72, motionOff: 73, stepsOff: 74, destId: 'seq2Dest', motionId: 'seq2Motion', rowIdx: 2 },
    { destOff: 90, motionOff: 91, stepsOff: 92, destId: 'seq3Dest', motionId: 'seq3Motion', rowIdx: 3 },
  ];
  for (const r of seqRows) {
    raw[b + r.destOff] = clampByte(val(pid(r.destId), 0), 0, 30);
    const motionEngine = clampByte(val(pid(r.motionId), 0), 0, 1);
    raw[b + r.motionOff] = motionEngine === 1 ? 0 : 1;
    for (let s = 1; s <= 16; s++) {
      raw[b + r.stepsOff + (s - 1)] = clampByte(val(pid(`seq${r.rowIdx}Step${s}`), 0) + 64, 1, 127);
    }
  }
}
