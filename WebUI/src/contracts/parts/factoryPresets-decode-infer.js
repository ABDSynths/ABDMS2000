// WebUI/src/contracts/parts/factoryPresets-decode-infer.js — Category inference + table constants (part of factoryPresets.js).

export function inferCategory(index, name, isVocoder, timbreMode, arpOn, modSeqOn) {
  if (isVocoder || (index >= 120 && index <= 125)) return 'Vocoder';
  const n = name.toLowerCase();
  if (n.includes('bass') || n.includes('bs') || n.includes('sub')) return 'Bass';
  if (n.includes('lead') || n.includes('ld') || n.includes('stab')) return 'Lead';
  if (n.includes('pad') || n.includes('str') || n.includes('choir') || n.includes('warm')) return 'Pad';
  if (n.includes('organ') || n.includes('ep') || n.includes('piano') || n.includes('clav') || n.includes('bell')) return 'Keyboard';
  if (n.includes('arp') || n.includes('seq') || n.includes('-ws') || n.includes('motion') || arpOn || modSeqOn) return 'Arp/Seq';
  if (n.includes('sfx') || n.includes('hit') || n.includes('zap') || n.includes('noise') || n.includes('init')) return 'SFX/Init';
  if (timbreMode === 1) return 'Split';
  if (timbreMode === 2) return 'Dual/Layer';
  return 'Synth';
}

export function toTimbre2Id(baseId) {
  return 't2' + baseId.charAt(0).toUpperCase() + baseId.slice(1);
}

export const ARP_RES_TABLE = [2, 3, 4, 5, 6, 7];
export const FORMANT_SHIFT_TABLE = [2, 3, 4, 1, 0];
