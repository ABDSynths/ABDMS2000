// WebUI/src/ui/parts/firmwareUpdater-render.js — Modal shell rendering (part of firmwareUpdaterModal.js).

export function renderFirmwareUpdater(instance) {
  instance.shell.body.innerHTML = `
    <div class="ipl-modal-box">

      <div class="diag-body" style="gap: 12px;">
        <!-- 0. Critical Hardware Warning & Confirmation -->
        <div class="diag-card" style="border-color: rgba(248, 113, 113, 0.45); background: rgba(127, 29, 29, 0.18);">
          <div style="display: flex; align-items: flex-start; gap: 10px;">
            <span style="color: #f87171; font-size: 1.2rem; line-height: 1;">&#9888;</span>
            <div style="flex: 1;">
              <div style="color: #fca5a5; font-weight: 700; font-size: 0.82rem; letter-spacing: 0.03em; margin-bottom: 4px;">
                CRITICAL COMPATIBILITY WARNING: ONLY FOR KORG MS2000 OR MS2000R (ORIGINAL MODEL)
              </div>
              <div style="color: #e2e8f0; font-size: 0.76rem; line-height: 1.45;">
                <strong>NEVER use this utility with a KORG MS2000B or MS2000BR.</strong> The &ldquo;B&rdquo; models use different hardware and firmware &mdash; installing this image on an MS2000B/BR can render the unit unusable. Back up any custom user programs before updating.
              </div>
              <label style="display: flex; align-items: center; gap: 8px; margin-top: 8px; cursor: pointer; font-size: 0.78rem; color: #fef08a; font-weight: 600;">
                <input type="checkbox" id="ipl-confirm-checkbox" style="width: 16px; height: 16px; accent-color: #38bdf8;">
                <span>I confirm my unit is an original KORG MS2000 or MS2000R (NO &ldquo;B&rdquo; in its model name) and I accept the firmware update procedure.</span>
              </label>
            </div>
          </div>
        </div>

        <!-- 1. Instructions to Enter IPL Update Receive Mode -->
        <div class="diag-card">
          <div class="diag-card-title">1. HOW TO PUT YOUR MS2000 / MS2000R INTO UPDATE RECEIVE MODE (IPL)</div>
          <div style="display: grid; grid-template-columns: 1.35fr 1fr; gap: 14px; align-items: center;">
            <ol style="margin: 0; padding-left: 18px; color: #cbd5e1; font-size: 0.77rem; line-height: 1.55;">
              <li>Switch the <strong>MS2000 / MS2000R power OFF</strong>.</li>
              <li>Connect <strong>two MIDI cables</strong> (bidirectional SysEx handshake is required):
                <br>&bull; Computer <strong>MIDI OUT &rarr; MS2000 MIDI IN</strong>
                <br>&bull; MS2000 <strong>MIDI OUT &rarr; Computer MIDI IN</strong>
              </li>
              <li>Hold down both the <strong>WRITE</strong> button and the Arpeggiator <strong>TYPE</strong> button simultaneously, and switch the unit <strong>ON</strong>.</li>
              <li>Release both buttons when the hardware LCD displays <code>IPL s.p.u [    ]</code>.</li>
            </ol>

            <div style="display: flex; flex-direction: column; gap: 8px; align-items: stretch;">
              <div style="background: #090d14; border: 1px solid #334155; border-radius: 6px; padding: 10px 12px; box-shadow: inset 0 2px 6px rgba(0,0,0,0.7);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <span style="font-size: 0.65rem; color: #64748b; font-weight: 700; letter-spacing: 0.08em;">HARDWARE IPL LCD MONITOR</span>
                  <span id="ipl-state-badge" style="font-size: 0.66rem; padding: 2px 7px; border-radius: 10px; font-weight: 700; background: rgba(148, 163, 184, 0.15); color: #94a3b8;">
                    STANDBY
                  </span>
                </div>
                <div style="background: #1a2e1a; border: 1px solid #2d4c2d; border-radius: 4px; padding: 8px 12px; font-family: 'Courier New', monospace; font-size: 1.05rem; font-weight: 700; letter-spacing: 0.12em; color: #7cfc00; text-shadow: 0 0 6px rgba(124, 252, 0, 0.45); line-height: 1.35;">
                  <div id="ipl-lcd-line1" style="white-space: pre;">IPL s.p.u [    ]</div>
                  <div id="ipl-lcd-line2" style="white-space: pre;">................</div>
                </div>
                <div id="ipl-version-pills" style="display: flex; justify-content: space-between; gap: 6px; margin-top: 8px; font-size: 0.71rem; color: #94a3b8;">
                  <span>System: <strong id="ipl-ver-sys" style="color: #e2e8f0;">&mdash;</strong></span>
                  <span>PCM: <strong id="ipl-ver-pcm" style="color: #e2e8f0;">&mdash;</strong></span>
                  <span>User: <strong id="ipl-ver-usr" style="color: #e2e8f0;">&mdash;</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. MIDI Ports & Transfer Rate -->
        <div class="diag-card">
          <div class="diag-card-title">2. MIDI INTERFACE &amp; TRANSFER RATE CONFIGURATION</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr 0.85fr auto; gap: 10px; align-items: end;">
            <div>
              <label style="display: block; font-size: 0.72rem; color: #94a3b8; margin-bottom: 4px;">MIDI IN Port (from MS2000 MIDI OUT):</label>
              <select id="ipl-midi-in-select" style="width: 100%; padding: 6px 8px; background: #0f172a; color: #e2e8f0; border: 1px solid #334155; border-radius: 4px; font-size: 0.76rem;"></select>
            </div>
            <div>
              <label style="display: block; font-size: 0.72rem; color: #94a3b8; margin-bottom: 4px;">MIDI OUT Port (to MS2000 MIDI IN):</label>
              <select id="ipl-midi-out-select" style="width: 100%; padding: 6px 8px; background: #0f172a; color: #e2e8f0; border: 1px solid #334155; border-radius: 4px; font-size: 0.76rem;"></select>
            </div>
            <div>
              <label style="display: block; font-size: 0.72rem; color: #94a3b8; margin-bottom: 4px;" title="Matches KORG vup_ms2000.exe Data Transfer Rate setting. Use Fast/Slow if your USB-MIDI interface drops SysEx bytes.">Data Transfer Rate:</label>
              <select id="ipl-transfer-rate-select" style="width: 100%; padding: 6px 8px; background: #0f172a; color: #e2e8f0; border: 1px solid #334155; border-radius: 4px; font-size: 0.76rem;">
                <option value="0">Very Fast (Default ~2 min)</option>
                <option value="1">Fast (~2.5 min)</option>
                <option value="2">Slow (~4 min)</option>
                <option value="3">Very Slow (Safe ~6 min)</option>
              </select>
            </div>
            <div style="display: flex; gap: 6px;">
              <button id="ipl-refresh-ports-btn" class="diag-note-btn" style="padding: 6px 10px; font-size: 0.74rem;">Refresh Ports</button>
              <button id="ipl-check-unit-btn" class="diag-note-btn" style="padding: 6px 12px; font-size: 0.74rem; border-color: #38bdf8; color: #38bdf8;">Check Unit</button>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: 0.72rem; color: #94a3b8;">
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="checkbox" id="ipl-autopoll-checkbox" checked style="accent-color: #38bdf8;">
              <span>Automatically detect when MS2000/R enters <code>IPL s.p.u</code> mode (polls every 2.5s)</span>
            </label>
            <span id="ipl-embedded-status" style="color: #38bdf8;">
              &#10003; Embedded <code>x811v107.sys</code> Ready (256 KB &bull; SHA-1 <code>945a7555...</code>)
            </span>
          </div>
        </div>

        <!-- 3. Firmware Update & 1 MB Flash Backup Actions -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div class="diag-card" style="display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div class="diag-card-title" style="color: #38bdf8;">3A. OFFICIAL SYSTEM OS v1.07 UPDATE</div>
              <div style="font-size: 0.75rem; color: #cbd5e1; line-height: 1.45; margin-bottom: 10px;">
                Writes the embedded official KORG <strong>OS v1.07 (<code>x811v107.sys</code>)</strong> to the 256 KB System Flash area (32 blocks of 8 KB).
                <br><span style="color: #94a3b8; font-size: 0.71rem;">&bull; Do NOT switch off power during transfer.<br>&bull; If interrupted, do NOT power off &mdash; click Update again.</span>
              </div>
            </div>
            <button id="ipl-install-v107-btn" class="card-action-btn" style="width: 100%; padding: 10px 14px; font-weight: 700; font-size: 0.8rem; background: linear-gradient(180deg, #0284c7 0%, #0369a1 100%); color: #fff; border: 1px solid #38bdf8; border-radius: 5px; cursor: pointer;">
              UPDATE HARDWARE TO OFFICIAL OS v1.07 (~2 MIN)
            </button>
          </div>

          <div class="diag-card" style="display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div class="diag-card-title" style="color: #a78bfa;">3B. FULL 1 MB FLASH BACKUP (flash.bin)</div>
              <div style="font-size: 0.74rem; color: #cbd5e1; line-height: 1.42; margin-bottom: 8px;">
                Reads the complete 1 MB Flash (System + DWGS PCM + User Presets):
                <br><span style="color: #94a3b8; font-size: 0.71rem;">1. Install the Flash-Dump IPL v1.07 patch, then power-cycle with <strong>WRITE + TYPE</strong>.<br>2. Click <strong>Read 1 MB Flash</strong> (~10 min). Use 3A anytime to restore unpatched v1.07.</span>
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <button id="ipl-install-dumppatch-btn" class="card-action-btn" style="flex: 1; padding: 8px 10px; font-weight: 700; font-size: 0.74rem; background: rgba(139, 92, 246, 0.2); color: #ddd6fe; border: 1px solid rgba(167, 139, 250, 0.5); border-radius: 5px; cursor: pointer;">
                1. Install Dump IPL Patch
              </button>
              <button id="ipl-read-flash-btn" class="card-action-btn" style="flex: 1; padding: 8px 10px; font-weight: 700; font-size: 0.74rem; background: linear-gradient(180deg, #7c3aed 0%, #5b21b6 100%); color: #fff; border: 1px solid #a78bfa; border-radius: 5px; cursor: pointer;">
                2. Read 1 MB Flash (.bin)
              </button>
            </div>
          </div>
        </div>

        <!-- 4. Progress Bar, Post-Update Completion Banner & Diagnostic Log -->
        <div class="diag-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <span id="ipl-progress-stage" style="font-size: 0.76rem; font-weight: 600; color: #e2e8f0;">Ready &mdash; confirm hardware model and select MIDI ports.</span>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span id="ipl-progress-pct" style="font-size: 0.76rem; font-weight: 700; color: #38bdf8;">0%</span>
              <button id="ipl-stop-btn" class="diag-panic-btn" style="padding: 3px 10px; font-size: 0.71rem;" disabled>STOP</button>
            </div>
          </div>
          <div style="width: 100%; height: 10px; background: #090d14; border: 1px solid #334155; border-radius: 5px; overflow: hidden; margin-bottom: 8px;">
            <div id="ipl-progress-bar" style="width: 0%; height: 100%; background: linear-gradient(90deg, #0284c7, #38bdf8); transition: width 0.15s ease;"></div>
          </div>

          <div id="ipl-completion-banner" style="display: none; margin-bottom: 8px; padding: 9px 12px; border-radius: 5px; background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(52, 211, 153, 0.5); color: #d1fae5; font-size: 0.76rem; line-height: 1.45;">
          </div>

          <textarea id="ipl-log-textarea" readonly style="width: 100%; height: 110px; background: #090d14; color: #94a3b8; border: 1px solid #1e293b; border-radius: 4px; padding: 8px; font-family: 'Courier New', monospace; font-size: 0.72rem; resize: none; line-height: 1.4;"></textarea>
        </div>
      </div>

      <div class="diag-footer" style="display: flex; justify-content: space-between; align-items: center;">
        <button id="ipl-copy-log-btn" class="diag-note-btn" style="padding: 6px 12px; font-size: 0.74rem;">Copy Diagnostic Log</button>
        <button id="ipl-close-btn" class="modal-close-btn">CLOSE FIRMWARE UTILITY</button>
      </div>
    `;
}
