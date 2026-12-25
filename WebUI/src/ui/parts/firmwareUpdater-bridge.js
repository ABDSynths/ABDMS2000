// WebUI/src/ui/parts/firmwareUpdater-bridge.js — Bridge event bindings (part of firmwareUpdaterModal.js).

export function bindBridgeEvents(instance) {
  instance.bridge.on('hardware.ports', (data) => {
    if (!data) return;
    instance.inputs = Array.isArray(data.inputs) ? data.inputs : [];
    instance.outputs = Array.isArray(data.outputs) ? data.outputs : [];
    instance.populatePortSelects();
  });

  instance.bridge.on('ipl.info', (data) => {
    if (!data) return;
    instance.embeddedInfo = data;
    const statusEl = document.getElementById('ipl-embedded-status');
    if (statusEl) {
      if (data.embeddedValid) {
        statusEl.style.color = '#38bdf8';
        statusEl.innerHTML = `&#10003; Embedded <code>x811v107.sys</code> Verified (256 KB &bull; SHA-1 <code>${String(data.v107Sha1).slice(0, 10)}...</code>)`;
      } else {
        statusEl.style.color = '#f87171';
        statusEl.textContent = 'Embedded x811v107.sys checksum failed!';
      }
    }
    instance.refreshControls();
  });

  instance.bridge.on('ipl.version', (data) => {
    if (!data) return;
    if (data.ok) {
      const wasDetected = instance.unitDetected;
      instance.unitDetected = true;
      instance.setLcd(data.lcdLine1 || 'IPL s.p.u [    ]', data.lcdLine2 || '................');
      instance.setStateBadge('IPL MODE DETECTED', '#10b981', 'rgba(16, 185, 129, 0.2)');

      const sysEl = document.getElementById('ipl-ver-sys');
      const pcmEl = document.getElementById('ipl-ver-pcm');
      const usrEl = document.getElementById('ipl-ver-usr');
      if (sysEl) sysEl.textContent = `v${data.sysVersion}`;
      if (pcmEl) pcmEl.textContent = `v${data.pcmVersion}`;
      if (usrEl) usrEl.textContent = `v${data.usrVersion}`;

      if (!wasDetected || !data.silent) {
        instance.log(`Hardware detected in IPL receive mode: System v${data.sysVersion}, PCM v${data.pcmVersion}, User v${data.usrVersion}.`);
        instance.setStageText(`MS2000/R Connected in IPL Mode (System v${data.sysVersion}) — Ready for Update or Flash Backup.`);
      }
    } else {
      instance.unitDetected = false;
      if (!data.silent) {
        instance.setStateBadge('NO IPL RESPONSE', '#f59e0b', 'rgba(245, 158, 11, 0.2)');
        instance.log(`Check Unit: ${data.error || 'No response'}`);
        instance.setStageText(data.error || 'Unit not detected in IPL mode.');
      } else {
        instance.setStateBadge('WAITING FOR IPL...', '#f59e0b', 'rgba(245, 158, 11, 0.16)');
      }
    }
    instance.refreshControls();
  });

  instance.bridge.on('ipl.progress', (data) => {
    if (!data) return;
    instance.busy = true;
    const pct = Math.min(100, Math.max(0, Math.round(data.percent || 0)));
    const bar = document.getElementById('ipl-progress-bar');
    const pctEl = document.getElementById('ipl-progress-pct');
    if (bar) bar.style.width = `${pct}%`;
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (data.stage) instance.setStageText(data.stage);
    if (data.lcdLine1 || data.lcdLine2) {
      instance.setLcd(data.lcdLine1 || 'IPL s.p.u [SYS ]', data.lcdLine2 || '................');
    }
    instance.setStateBadge(data.operation === 'dump' ? 'READING FLASH...' : 'UPDATING FLASH...', '#38bdf8', 'rgba(56, 189, 248, 0.2)');
    instance.refreshControls();
  });

  instance.bridge.on('ipl.completed', (data) => {
    instance.busy = false;
    if (!data) {
      instance.refreshControls();
      return;
    }
    if (data.lcdLine1 || data.lcdLine2) {
      instance.setLcd(data.lcdLine1 || 'IPL S.p.u [SYS ]', data.lcdLine2 || '>>>>............');
    }

    const banner = document.getElementById('ipl-completion-banner');
    if (data.ok) {
      const isPatch = data.operation === 'installDumpPatch';
      const secs = data.elapsedSeconds ? ` (${data.elapsedSeconds.toFixed(1)}s)` : '';
      instance.setStateBadge('UPDATE COMPLETE', '#10b981', 'rgba(16, 185, 129, 0.25)');
      instance.setStageText(isPatch
        ? `Flash-Dump IPL v1.07 installed${secs}! Power-cycle unit with WRITE + TYPE to read flash.`
        : `Official OS v1.07 Update Complete${secs}! Power-cycle your MS2000/R.`);
      instance.log(isPatch
        ? `SUCCESS: Flash-Dump IPL v1.07 installed${secs}. Switch the unit OFF and ON again while holding WRITE + TYPE, then click "2. Read 1 MB Flash".`
        : `SUCCESS: Official KORG OS v1.07 installed${secs}. All 1-16 LEDs on the unit are now unlit. Switch the unit OFF and back ON for normal operation.`);

      if (banner) {
        banner.style.display = 'block';
        banner.style.background = 'rgba(16, 185, 129, 0.16)';
        banner.style.borderColor = 'rgba(52, 211, 153, 0.5)';
        banner.style.color = '#d1fae5';
        banner.innerHTML = isPatch
          ? `<strong>&#10003; Flash-Dump IPL v1.07 Installed!</strong><br>Now switch the MS2000/R <strong>OFF</strong>, hold <strong>WRITE + TYPE</strong> and switch it <strong>ON</strong> again, then click <strong>2. Read 1 MB Flash (.bin)</strong>.`
          : `<strong>&#10003; Official KORG OS v1.07 Update Completed Normally!</strong><br>1. Verify that LEDs 1&ndash;16 on your MS2000/R are now unlit.<br>2. Switch the MS2000/R power <strong>OFF</strong>, then back <strong>ON</strong> for normal operation.<br><em>Tip: To verify the OS version on the hardware LCD at any time, power on while holding <strong>MOD SEQ ON/OFF + Button 5</strong>.</em>`;
      }
    } else {
      instance.setStateBadge('UPDATE ERROR', '#f87171', 'rgba(248, 113, 113, 0.25)');
      instance.setStageText(`Error: ${data.error || 'Update failed'}`);
      instance.log(`ERROR: ${data.error || 'Update failed'}`);
      if (banner) {
        banner.style.display = 'block';
        banner.style.background = 'rgba(127, 29, 29, 0.35)';
        banner.style.borderColor = 'rgba(248, 113, 113, 0.55)';
        banner.style.color = '#fecaca';
        banner.innerHTML = `<strong>&#9888; Update Interrupted:</strong> ${data.error || 'Transfer error'}<br><strong>IMPORTANT:</strong> Keep the MS2000/R power <strong>ON</strong> (the IPL is still running safely in RAM). Check your MIDI cables or select a slower <strong>Data Transfer Rate</strong>, then click Update again.`;
      }
    }
    instance.refreshControls();
  });

  instance.bridge.on('ipl.dumpCompleted', (data) => {
    instance.busy = false;
    if (!data) {
      instance.refreshControls();
      return;
    }
    if (data.lcdLine1 || data.lcdLine2) {
      instance.setLcd(data.lcdLine1 || 'IPL s.p.u [    ]', data.lcdLine2 || '................');
    }

    const banner = document.getElementById('ipl-completion-banner');
    if (data.ok && data.dataBase64) {
      const secs = data.elapsedSeconds ? ` (${data.elapsedSeconds.toFixed(1)}s)` : '';
      instance.setStateBadge('BACKUP COMPLETE', '#10b981', 'rgba(16, 185, 129, 0.25)');
      instance.setStageText(`1 MB Flash Backup Complete${secs} — SHA-1: ${data.sha1}`);
      instance.log(`SUCCESS: Read ${data.size} bytes${secs}. SHA-1: ${data.sha1}. System area verified: ${data.sysVerified ? 'YES' : 'NO'}.`);

      const binaryString = atob(data.dataBase64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ms2000_flash_1MB.bin';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      if (banner) {
        banner.style.display = 'block';
        banner.style.background = 'rgba(16, 185, 129, 0.16)';
        banner.style.borderColor = 'rgba(52, 211, 153, 0.5)';
        banner.style.color = '#d1fae5';
        banner.innerHTML = `<strong>&#10003; 1 MB Flash Backup Saved (<code>ms2000_flash_1MB.bin</code>)!</strong><br>SHA-1: <code>${data.sha1}</code> &bull; System Area Verified: <strong>${data.sysVerified ? 'OK' : 'Warning'}</strong>.<br>You can now click <strong>UPDATE HARDWARE TO OFFICIAL OS v1.07</strong> (3A) if you wish to restore the unpatched stock IPL.`;
      }
    } else {
      instance.setStateBadge('BACKUP ERROR', '#f87171', 'rgba(248, 113, 113, 0.25)');
      instance.setStageText(`Backup Failed: ${data.error || 'Read error'}`);
      instance.log(`BACKUP FAILED: ${data.error || 'Read error'}`);
    }
    instance.refreshControls();
  });
}
