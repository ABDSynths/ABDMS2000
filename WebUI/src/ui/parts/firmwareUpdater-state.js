// WebUI/src/ui/parts/firmwareUpdater-state.js — Constructor + estado (part of firmwareUpdaterModal.js).

export class FirmwareUpdaterState {
  constructor() {
    this.modal = null;
    this.focusContract = null;
    this.confirmed = false;
    this.busy = false;
    this.unitDetected = false;
    this.autoPollEnabled = true;
    this.autoPollTimer = null;
    this.inputs = [];
    this.outputs = [];
    this.selectedInputId = '';
    this.selectedOutputId = '';
    this.transferRate = 0; // 0: Very Fast, 1: Fast, 2: Slow, 3: Very Slow
    this.embeddedInfo = {
      embeddedValid: true,
      v107Sha1: '945a75555fcd3f17d7ad9f15d38a431869a07bb8',
      dumpSysSha1: 'cd85d579969411b8cd55a6ccd83690247b51c7ca',
      sizeBytes: 262144,
    };
  }
}
