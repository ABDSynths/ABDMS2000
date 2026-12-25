// WebUI/src/app/midiConfigModal-ui.js — MIDI config modal HTML template (part of app.js).
// < 185 L. No ctx deps — pure HTML template + render helper.

export const MIDI_CONFIG_MODAL_HTML = `
    <div class="modal-box diagnostic-modal-box" style="max-width: 720px; width: 94%; text-align: left;">
      <div class="diag-header">
        <div class="diag-title">
          <span class="diag-badge-icon" style="background: rgba(56, 189, 248, 0.16); color: var(--color-accent);">
            <svg class="ui-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="9"></circle>
              <circle cx="9" cy="10" r="1.2" fill="currentColor"></circle>
              <circle cx="15" cy="10" r="1.2" fill="currentColor"></circle>
              <circle cx="7.5" cy="14" r="1.2" fill="currentColor"></circle>
              <circle cx="12" cy="15.5" r="1.2" fill="currentColor"></circle>
              <circle cx="16.5" cy="14" r="1.2" fill="currentColor"></circle>
            </svg>
          </span>
          <h3>MIDI DEVICE &amp; ROUTING CONFIGURATION</h3>
        </div>
        <button id="midi-cfg-close-top" class="diag-icon-btn" title="Close (Esc)">✕</button>
      </div>
      <div class="modal-sub" style="margin-bottom: 12px;">
        Configure Hardware MIDI Input/Output Ports, Global MIDI Channel (1&ndash;16), Clock Sync &amp; CC Mapping
      </div>

      <div class="diag-body" style="gap: 12px; max-height: 70vh; overflow-y: auto;">
        <!-- 1. Hardware MIDI Input & Output Ports -->
        <div class="diag-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <div class="diag-card-title" style="margin: 0;">1. HARDWARE MIDI PORTS (DIRECT SYSEX, NOTES &amp; CC)</div>
            <span id="midi-cfg-status-badge" style="font-size: 0.68rem; font-weight: 700; padding: 2px 8px; border-radius: 10px; background: rgba(56, 189, 248, 0.15); color: var(--color-accent);">
              READY
            </span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px;">
            <div>
              <label style="display: block; font-size: 0.72rem; color: #94a3b8; margin-bottom: 4px;">MIDI Input Device (Controller / MS2000 MIDI OUT):</label>
              <select id="midi-cfg-input-select" style="width: 100%; padding: 7px 8px; background: #0f172a; color: #e2e8f0; border: 1px solid #334155; border-radius: 4px; font-size: 0.78rem;">
                <option value="">(Host DAW / Default MIDI Input)</option>
              </select>
            </div>
            <div>
              <label style="display: block; font-size: 0.72rem; color: #94a3b8; margin-bottom: 4px;">MIDI Output Device (To Hardware MS2000 MIDI IN):</label>
              <select id="midi-cfg-output-select" style="width: 100%; padding: 7px 8px; background: #0f172a; color: #e2e8f0; border: 1px solid #334155; border-radius: 4px; font-size: 0.78rem;">
                <option value="">(None / Host DAW MIDI Output)</option>
              </select>
            </div>
          </div>
          <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;">
            <div style="display: flex; gap: 8px;">
              <button type="button" id="midi-cfg-refresh-btn" class="card-action-btn" style="padding: 6px 12px;">REFRESH PORTS</button>
              <button type="button" id="midi-cfg-apply-btn" class="card-action-btn" style="padding: 6px 14px; border-color: var(--color-accent); color: var(--color-accent); font-weight: 700;">APPLY &amp; CONNECT PORTS</button>
            </div>
            <button type="button" id="midi-cfg-native-audio-btn" class="card-action-btn" style="padding: 6px 12px; display: none;" title="Open Standalone ASIO / CoreAudio / Windows Audio &amp; MIDI Driver Settings">
              STANDALONE AUDIO / DRIVER OPTIONS...
            </button>
          </div>
        </div>

        <!-- 2. Global MIDI Channel (1..16) & Clock Sync -->
        <div class="diag-card">
          <div class="diag-card-title">2. GLOBAL MIDI CHANNEL (1&ndash;16) &amp; CLOCK SYNC</div>
          <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 14px; align-items: center;">
            <div>
              <div style="font-size: 0.72rem; color: #94a3b8; margin-bottom: 6px;">Active Global MIDI Channel (Notes, CCs &amp; SysEx Header <code>0x30+ch</code>):</div>
              <div class="midi-ch-grid" id="midi-cfg-modal-ch-grid" style="grid-template-columns: repeat(8, 1fr);">
                ${Array.from({ length: 16 }, (_, idx) => {
                  const ch = idx + 1;
                  return `<button type="button" class="midi-ch-option ${ch === 1 ? 'active' : ''}" data-midi-ch="${ch}">Ch ${ch}</button>`;
                }).join('')}
              </div>
            </div>
            <div>
              <label style="display: block; font-size: 0.72rem; color: #94a3b8; margin-bottom: 6px;">MIDI Clock Source (Arpeggiator / Mod Seq / LFO Sync):</label>
              <select id="midi-cfg-clock-select" style="width: 100%; padding: 7px 8px; background: #0f172a; color: #e2e8f0; border: 1px solid #334155; border-radius: 4px; font-size: 0.78rem;">
                <option value="Auto">Auto (Sync to Host DAW / External Clock if present)</option>
                <option value="Internal">Internal Clock Only</option>
                <option value="External">External MIDI Clock</option>
              </select>
              <div id="midi-cfg-activity-monitor" style="margin-top: 8px; padding: 6px 8px; background: #090d14; border: 1px solid #1e293b; border-radius: 4px; font-family: var(--font-lcd); font-size: 0.72rem; color: #94a3b8;">
                MIDI Monitor: Waiting for MIDI activity...
              </div>
            </div>
          </div>
        </div>

        <!-- 3. Korg MS2000 MIDI CC Reference -->
        <div class="diag-card" id="midi-cfg-cc-reference-card">
          <div class="diag-card-title">3. KORG MS2000 HARDWARE MIDI CC MAPPING</div>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 12px; font-size: 0.72rem; color: #cbd5e1;">
            <div><code>CC#01</code> Mod Wheel</div>
            <div><code>CC#05</code> Portamento Time</div>
            <div><code>CC#07</code> Amp Level</div>
            <div><code>CC#10</code> Panpot</div>
            <div><code>CC#12</code> OSC1 Control 1</div>
            <div><code>CC#13</code> OSC1 Control 2</div>
            <div><code>CC#14</code> OSC1 Wave</div>
            <div><code>CC#15</code> OSC2 Wave</div>
            <div><code>CC#16</code>EG1 Attack</div>
            <div><code>CC#18</code> OSC2 Semitone</div>
            <div><code>CC#19</code> OSC2 Tune</div>
            <div><code>CC#20</code> Mix OSC1 Level</div>
            <div><code>CC#21</code> Mix OSC2 Level</div>
            <div><code>CC#22</code> Mix Noise Level</div>
            <div><code>CC#23</code> EG1 Sustain</div>
            <div><code>CC#24</code> EG1 Release</div>
            <div><code>CC#26</code> LFO1 Wave</div>
            <div><code>CC#27</code> LFO1 Frequency</div>
            <div><code>CC#64</code> Sustain Damper</div>
            <div><code>CC#71</code> Filter Resonance</div>
            <div><code>CC#72</code> EG2 Release</div>
            <div><code>CC#73</code> EG2 Attack</div>
            <div><code>CC#74</code> Filter Cutoff</div>
            <div><code>CC#75</code> EG2 Decay</div>
            <div><code>CC#79</code> Filter EG1 Int</div>
            <div><code>CC#83</code> Filter Type</div>
            <div><code>CC#93</code> Mod FX Depth</div>
          </div>
        </div>
      </div>

      <div class="diag-footer" style="margin-top: 12px;">
        <button type="button" id="midi-cfg-close-btn" class="modal-close-btn">CLOSE</button>
      </div>
    </div>
  `;

export function renderPortSelectors(midiConfigState, bridge, isWebView) {
  const inSel = document.getElementById('midi-cfg-input-select');
  const outSel = document.getElementById('midi-cfg-output-select');
  const nativeBtn = document.getElementById('midi-cfg-native-audio-btn');
  const badge = document.getElementById('midi-cfg-status-badge');

  if (inSel) {
    const curIn = midiConfigState.selectedInputId || inSel.value || '';
    inSel.innerHTML = `<option value="">(Host DAW / Default MIDI Input)</option>` +
      midiConfigState.inputs.map(p => `<option value="${p.identifier}">${p.name}</option>`).join('');
    inSel.value = curIn;
  }
  if (outSel) {
    const curOut = midiConfigState.selectedOutputId || outSel.value || '';
    outSel.innerHTML = `<option value="">(None / Host DAW MIDI Output)</option>` +
      midiConfigState.outputs.map(p => `<option value="${p.identifier}">${p.name}</option>`).join('');
    outSel.value = curOut;
  }
  if (nativeBtn) {
    nativeBtn.style.display = (midiConfigState.isStandalone || isWebView) ? 'inline-flex' : 'none';
  }
  if (badge) {
    const hasPort = Boolean(midiConfigState.selectedInputId || midiConfigState.selectedOutputId);
    badge.textContent = hasPort ? 'HARDWARE PORT ACTIVE' : 'HOST / DEFAULT MIDI';
  }
}
