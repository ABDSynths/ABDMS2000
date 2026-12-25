// WebUI/src/ui/parts/firmwareUpdater-actions-ports.js — Port management (part of firmwareUpdaterModal.js).

export function populatePortSelects(instance) {
  const inSel = document.getElementById('ipl-midi-in-select');
  const outSel = document.getElementById('ipl-midi-out-select');
  if (!inSel || !outSel) return;

  const prevIn = instance.selectedInputId;
  const prevOut = instance.selectedOutputId;

  inSel.innerHTML = '<option value="">-- Select MIDI IN Port --</option>';
  instance.inputs.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.identifier;
    opt.textContent = p.name;
    inSel.appendChild(opt);
  });

  outSel.innerHTML = '<option value="">-- Select MIDI OUT Port --</option>';
  instance.outputs.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.identifier;
    opt.textContent = p.name;
    outSel.appendChild(opt);
  });

  if (prevIn && instance.inputs.some((p) => p.identifier === prevIn)) {
    instance.selectedInputId = prevIn;
  } else if (instance.inputs.length > 0 && !instance.selectedInputId) {
    instance.selectedInputId = instance.inputs[0].identifier;
  }

  if (prevOut && instance.outputs.some((p) => p.identifier === prevOut)) {
    instance.selectedOutputId = prevOut;
  } else if (instance.outputs.length > 0 && !instance.selectedOutputId) {
    instance.selectedOutputId = instance.outputs[0].identifier;
  }

  inSel.value = instance.selectedInputId;
  outSel.value = instance.selectedOutputId;
  instance.syncSelectedPortsToBackend();
  instance.refreshControls();
}

export function syncSelectedPortsToBackend(instance) {
  if (instance.selectedInputId || instance.selectedOutputId) {
    instance.bridge.send('hardware.selectPorts', {
      inputId: instance.selectedInputId,
      outputId: instance.selectedOutputId,
    });
  }
}

export function requestPorts(instance) {
  instance.bridge.send('hardware.listPorts', {});
  instance.bridge.send('ipl.getInfo', {});
}
