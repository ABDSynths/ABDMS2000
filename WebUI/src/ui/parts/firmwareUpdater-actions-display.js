// WebUI/src/ui/parts/firmwareUpdater-actions-display.js — Display + logging + control refresh (part of firmwareUpdaterModal.js).

export function setLcd(instance, line1, line2) {
  const l1 = document.getElementById('ipl-lcd-line1');
  const l2 = document.getElementById('ipl-lcd-line2');
  if (l1 && line1) l1.textContent = String(line1).padEnd(16, ' ').slice(0, 16);
  if (l2 && line2) l2.textContent = String(line2).padEnd(16, '.').slice(0, 16);
}

export function setStateBadge(instance, text, color, bg) {
  const badge = document.getElementById('ipl-state-badge');
  if (!badge) return;
  badge.textContent = text;
  badge.style.color = color;
  badge.style.background = bg;
}

export function setStageText(instance, text) {
  const el = document.getElementById('ipl-progress-stage');
  if (el) el.textContent = text;
}

export function log(instance, msg) {
  const area = document.getElementById('ipl-log-textarea');
  if (!area) return;
  const ts = new Date().toLocaleTimeString();
  area.value += `[${ts}] ${msg}\n`;
  area.scrollTop = area.scrollHeight;
}

export function refreshControls(instance) {
  const canOperate = instance.confirmed && !instance.busy && Boolean(instance.selectedInputId && instance.selectedOutputId);
  const setDisabled = (id, dis) => {
    const el = document.getElementById(id);
    if (el) {
      el.disabled = dis;
      el.style.opacity = dis ? '0.45' : '1';
    }
  };

  setDisabled('ipl-midi-in-select', !instance.confirmed || instance.busy);
  setDisabled('ipl-midi-out-select', !instance.confirmed || instance.busy);
  setDisabled('ipl-transfer-rate-select', !instance.confirmed || instance.busy);
  setDisabled('ipl-refresh-ports-btn', !instance.confirmed || instance.busy);
  setDisabled('ipl-check-unit-btn', !canOperate);
  setDisabled('ipl-install-v107-btn', !canOperate || !instance.embeddedInfo.embeddedValid);
  setDisabled('ipl-install-dumppatch-btn', !canOperate || !instance.embeddedInfo.embeddedValid);
  setDisabled('ipl-read-flash-btn', !canOperate);
  setDisabled('ipl-stop-btn', !instance.busy);
  setDisabled('ipl-close-btn', instance.busy);
  if (instance.shell?.closeBtn) {
    instance.shell.closeBtn.disabled = instance.busy;
    instance.shell.closeBtn.style.opacity = instance.busy ? '0.45' : '1';
  }
}
