// WebUI/src/ui/parts/firmwareUpdater-actions-install.js — Install + flash read actions (part of firmwareUpdaterModal.js).

export function startSystemInstall(instance, installDumpPatch) {
  if (instance.busy || !instance.confirmed) return;
  if (!instance.selectedInputId || !instance.selectedOutputId) {
    instance.log('Please select both MIDI IN and MIDI OUT ports before starting the update.');
    return;
  }

  const label = installDumpPatch
    ? 'Flash-Dump Patched IPL v1.07 (256 KB)'
    : 'Official KORG System OS v1.07 (x811v107.sys, 256 KB)';

  const banner = document.getElementById('ipl-completion-banner');
  if (banner) banner.style.display = 'none';

  instance.busy = true;
  instance.refreshControls();
  instance.syncSelectedPortsToBackend();
  instance.log(`Starting installation of ${label} (Transfer Rate: ${instance.transferRate})...`);
  instance.bridge.send('ipl.installSystem', {
    installDumpPatch,
    transferRate: instance.transferRate,
  });
}

export function startFlashRead(instance) {
  if (instance.busy || !instance.confirmed) return;
  if (!instance.selectedInputId || !instance.selectedOutputId) {
    instance.log('Please select both MIDI IN and MIDI OUT ports before reading flash.');
    return;
  }

  const banner = document.getElementById('ipl-completion-banner');
  if (banner) banner.style.display = 'none';

  instance.busy = true;
  instance.refreshControls();
  instance.syncSelectedPortsToBackend();
  instance.log('Starting 1 MB Flash Backup (0x000000..0x0FFFFF, 8192 packets of 128 bytes)...');
  instance.bridge.send('ipl.readFlashDump', {
    sizeBytes: 0x100000,
  });
}
