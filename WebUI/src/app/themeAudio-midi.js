// WebUI/src/app/themeAudio-midi.js — MIDI channel + mode menu state (part of app.js).
// < 60 L. Depende de ctx: paramStore, tParam, bridge, lcdProgrammer, globalMidiChannel.

export function updateModeMenuState(ctx) {
  const synthModeVal = Math.round(ctx.paramStore.get('synthMode') || 0);
  const vMode = Math.round(ctx.paramStore.get(ctx.tParam('voiceMode')) ?? 1);
  const voicesText = synthModeVal === 2 ? '16 Voices' : '4 Voices';

  const polyLabel = document.getElementById('menu-voice-poly-label');
  const uniLabel = document.getElementById('menu-voice-unison-label');
  if (polyLabel) polyLabel.textContent = `Voice: Poly (${voicesText})`;
  if (uniLabel) uniLabel.textContent = `Voice: Unison Stack (${voicesText})`;

  for (let i = 0; i < 3; i++) {
    const chk = document.getElementById(`check-voice-${i}`);
    if (chk) chk.textContent = vMode === i ? '✓' : '';
  }

  const chkMs2k = document.getElementById('check-mode-ms2000');
  const chkMk = document.getElementById('check-mode-microkorg');
  const chkAdv = document.getElementById('check-mode-advanced');
  if (chkMs2k) chkMs2k.textContent = synthModeVal === 0 ? '✓' : '';
  if (chkMk) chkMk.textContent = synthModeVal === 1 ? '✓' : '';
  if (chkAdv) chkAdv.textContent = synthModeVal === 2 ? '✓' : '';
}

export function setGlobalMidiChannel(ctx, ch, notifyLcd = true) {
  const clamped = Math.max(1, Math.min(16, Math.round(Number(ch) || 1)));
  ctx.globalMidiChannel = clamped;

  const chLabel = document.getElementById('menu-midi-channel-label');
  if (chLabel) chLabel.textContent = `Global MIDI Channel: ${clamped}`;
  const chBadge = document.getElementById('menu-midi-channel-badge');
  if (chBadge) chBadge.innerHTML = `Ch ${clamped} &#9656;`;

  document.querySelectorAll('.midi-ch-option[data-midi-ch]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.midiCh) === clamped);
  });

  if (ctx.lcdProgrammer && ctx.lcdProgrammer.globalState) {
    ctx.lcdProgrammer.globalState.midiCh = clamped;
    ctx.lcdProgrammer.updateDisplay();
    if (notifyLcd) {
      ctx.lcdProgrammer.flashMessage('GLOBAL MIDI CH', `CHANNEL ${String(clamped).padStart(2, '0')}`);
    }
  }

  ctx.bridge.send('setMidiChannel', { channel: clamped });
}
