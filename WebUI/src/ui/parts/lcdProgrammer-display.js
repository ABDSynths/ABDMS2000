// WebUI/src/ui/parts/lcdProgrammer-display.js — Display rendering + parameter feedback (part of lcdProgrammer.js).
import { paramStore } from '../../contracts/paramStore.js';
import { PARAM_LOOKUP } from '../../contracts/registry.gen.js';
import { formatArpResolutionDisplay } from '../../contracts/arpResolution.js';
import { generateMS2000SysExHex } from '../../contracts/factoryPresets.js';

export function showParameterFeedback(instance, paramId, value, customDisplayValue = null) {
  if (instance._suppressCompareExit) return;
  // A notice owns the LCD for its duration: parameter echoes
  // (param refresh, program reload) cannot clobber it before the user reads it.
  if (Date.now() < instance._noticeLockUntil) return;
  if (instance.isComparing) {
    instance.isComparing = false;
    document.getElementById('btn-compare')?.classList.remove('active');
  }

  const spec = PARAM_LOOKUP[paramId];
  if (!spec) return;

  instance.lastEditedParamId = paramId;
  instance.updateOriginalValueLed(paramId, value);

  const isT2 = paramId.startsWith('t2');
  const prefix = isT2 ? 'T2' : (PARAM_LOOKUP['t2' + paramId.charAt(0).toUpperCase() + paramId.slice(1)] ? 'T1' : 'GLB');
  const cleanName = (spec.name || paramId).replace(/^T2\s+/i, '').toUpperCase().slice(0, 12);

  let valStr = customDisplayValue;
  if (!valStr) {
    if (Array.isArray(spec.choices) && spec.choices.length > 0) {
      const idx = Math.max(0, Math.min(spec.choices.length - 1, Math.round(value)));
      valStr = String(spec.choices[idx]);
    } else if (spec.type === 'boolean') {
      valStr = value > 0.5 ? 'ON' : 'OFF';
    } else {
      const rounded = Math.round(value);
      valStr = (spec.min < 0 && rounded > 0) ? `+${rounded}` : `${rounded}`;
      if (spec.unit) valStr += ` ${spec.unit}`;
    }
  }

  instance.flashMessage(`${prefix}: ${cleanName}`, `Value: ${valStr}`, 1400);
}

export function updateSysExDisplay(instance, prog) {
  if (!instance.sysexHexElem) instance.sysexHexElem = document.getElementById('sysex-hex-content');
  const p = prog || instance.programs[(instance.currentProgramIndex - 1) % instance.programs.length];
  if (instance.sysexHexElem) {
    const hex = generateMS2000SysExHex(paramStore.values ? Object.fromEntries(paramStore.values) : p.params, p.name, 1, p);
    instance.sysexHexElem.textContent = hex;
  }
  if (typeof window !== 'undefined' && typeof window.__onMS2000ParamMutated === 'function') {
    window.__onMS2000ParamMutated();
  }
}

export function flashNotice(instance, line1, line2, duration = 1200) {
  instance._noticeLockUntil = Date.now() + duration;
  instance.flashMessage(line1, line2, duration);
}

export function flashMessage(instance, line1, line2, duration = 1200) {
  if (instance.line1Elem) instance.line1Elem.textContent = line1;
  if (instance.line2Elem) instance.line2Elem.textContent = line2;
  if (instance._flashTimer) clearTimeout(instance._flashTimer);
  instance._flashTimer = setTimeout(() => {
    instance._flashTimer = null;
    instance.updateDisplay();
  }, duration);
}

export function exitToPlayMode(instance) {
  if (instance.isDemoPlaying) {
    instance.stopDemoSequence();
  }
  instance.isEditMode = false;
  instance.isGlobalMode = false;
  if (instance.isComparing) {
    instance.exitCompareMode(true);
  }
  instance.closePresetBrowser();
  if (typeof instance.onExitButton === 'function') {
    instance.onExitButton();
  }
  instance.updateDisplay();
}

export function updateOriginalValueLed(instance, paramId = null, currentValOverride = undefined) {
  if (!instance.origLedElem) instance.origLedElem = document.getElementById('led-original-value');
  if (!instance.origIndicatorElem) instance.origIndicatorElem = document.getElementById('orig-val-indicator');
  if (!instance.origLedElem) return;

  let isOriginal = false;
  if (instance.isComparing) {
    isOriginal = true;
  } else if (instance.savedSnapshot) {
    const targetId = paramId || instance.lastEditedParamId;
    if (targetId && instance.savedSnapshot[targetId] !== undefined) {
      const cur = currentValOverride !== undefined ? currentValOverride : paramStore.values.get(targetId);
      const orig = instance.savedSnapshot[targetId];
      if (cur !== undefined) {
        isOriginal = Math.abs(Number(cur) - Number(orig)) < 0.01;
      }
    } else {
      // In Play mode with no specific param selected, check if current program is unmodified
      isOriginal = true;
      for (const [k, origVal] of Object.entries(instance.savedSnapshot)) {
        const curVal = paramStore.values.get(k);
        if (curVal !== undefined && Math.abs(Number(curVal) - Number(origVal)) >= 0.05) {
          isOriginal = false;
          break;
        }
      }
    }
  }

  instance.origLedElem.classList.toggle('active', isOriginal);
  instance.origIndicatorElem?.classList.toggle('active', isOriginal);
}

export function updateDisplay(instance) {
  document.getElementById('btn-lcd-edit')?.classList.toggle('active', instance.isEditMode);
  document.getElementById('btn-lcd-global')?.classList.toggle('active', instance.isGlobalMode);
  instance.updateOriginalValueLed();

  if (typeof instance.onStateSync === 'function') {
    instance.onStateSync();
  }
  if (!instance.line1Elem || !instance.line2Elem) return;
  // A transient notice owns the LCD text until its timer expires, so engine echoes
  // (param refresh, program reload) cannot clobber it before the user reads it.
  if (instance._flashTimer) return;

  if (instance.isGlobalMode) {
    // Hardware Global Mode
    const gPage = instance.globalPages[instance.currentGlobalPageIndex] || instance.globalPages[0];
    instance.line1Elem.textContent = gPage.title;
    instance.line2Elem.textContent = `> ${gPage.getValue()}`;
  } else if (!instance.isEditMode) {
    // Program Play Mode (Matches ms2000r-emu-main: Line 1 = Program ID & Name, Line 2 = Category · Mode [Timbre] ♩=BPM)
    const p = instance.programs[(instance.currentProgramIndex - 1) % instance.programs.length];
    const cmpTag = instance.isComparing ? '[CMP] ' : '';
    instance.line1Elem.textContent = `${cmpTag}${p.id} ${p.name}`;
    const voc = Math.round(paramStore.values.get('synthVocoderMode') || 0);
    const tm = voc === 1 ? 3 : Math.round(paramStore.values.get('timbreMode') || 0);
    const modeBadge = instance.VOICE_MODE_NAMES[tm] || 'SINGLE';
    // Show arp resolution on LCD echo with profile awareness
    const arpVal = Math.round(paramStore.values.get('arpResolution') ?? 3);
    const bpm = Math.round(paramStore.values.get('arpTempo') ?? 120);
    instance.line2Elem.textContent = `${p.cat} · ${modeBadge} [T${instance.activeTimbre}] ♩=${bpm}  Res:${formatArpResolutionDisplay(arpVal, paramStore.get('synthMode') || 0)}`;
  } else {
    // Edit Parameter Menu Mode
    const page = instance.menuPages[instance.currentPageIndex];
    instance.line1Elem.textContent = page.title;
    instance.line2Elem.textContent = `> ${page.getValue()}`;
  }
}
