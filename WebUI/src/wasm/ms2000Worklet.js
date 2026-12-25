/**
 * MS2000 AudioWorkletProcessor — runs the raw Emscripten C++ DSP WASM module
 * inside AudioWorkletGlobalScope with manual linear-memory views.
 */
class MS2000WorkletProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.isReady = false;
    this.wasm = null;
    this.debug = false;
    this._renderNoticeSent = false;
    this.HEAP8 = this.HEAPU8 = this.HEAP16 = this.HEAP32 = this.HEAPF32 = this.HEAPF64 = null;
    this.outLPtr = this.outRPtr = this.scopePtr = 0;
    this.vuLPtr = this.vuRPtr = this.activeVoicesPtr = 0;
    this.diagnosticPoint = 0;
    this.diagnosticFrequency = 440;
    this.diagnosticLevel = 0;
    this.diagnosticPhase = 0;
    this.diagnosticBypasses = new Map();
    this._allocBase = 0;
    this._allocPtr = 0;
    this.port.onmessage = (e) => this.handleMessage(e.data);
  }

  _allocate(size, align = 16) {
    if (this.wasm.malloc) return this.wasm.malloc(size);
    const aligned = (this._allocPtr + align - 1) & ~(align - 1);
    this._allocPtr = aligned + size;
    return aligned;
  }

  handleMessage(data) {
    if (!data) return;
    if (data.type === 'INIT_WASM') {
      this.debug = data.debug === true;
      this.initWasmFromBinary(data.binary, data.sampleRate || sampleRate);
      return;
    }
    if (this.isReady && this.wasm) this.handleAudioMessage(data);
  }

  handleAudioMessage(data) {
    switch (data.type) {
      case 'NOTE_ON': this.wasm.noteOn(data.note, data.velocity); break;
      case 'NOTE_OFF': this.wasm.noteOff(data.note); break;
      case 'ALL_NOTES_OFF': this.wasm.allNotesOff(); break;
      case 'SET_PARAM':
        if (data.paramId) {
          const ptr = this._allocate(data.paramId.length + 1);
          for (let i = 0; i < data.paramId.length; i++) this.HEAPU8[ptr + i] = data.paramId.charCodeAt(i);
          this.HEAPU8[ptr + data.paramId.length] = 0;
          this.wasm.setParamById(ptr, data.value);
          if (this.wasm.free) this.wasm.free(ptr);
        }
        break;
      case 'LOAD_PROGRAM': this.wasm.loadProgram(data.programIndex); break;
      case 'INIT_PATCH': this.wasm.initPatch(); break;
      case 'RANDOMIZE_PATCH': this.wasm.randomizePatch(); break;
      case 'DIAGNOSTIC_TONE':
        this.diagnosticPoint = data.point > 0 ? data.point : 0;
        this.diagnosticFrequency = Math.max(20, Math.min(10000, data.frequency || 440));
        this.diagnosticLevel = Math.max(0, Math.min(1, data.level || 0));
        if (this.diagnosticPoint === 0) this.diagnosticPhase = 0;
        break;
      case 'DIAGNOSTIC_BYPASS': this.diagnosticBypasses.set(data.stage, !!data.enabled); break;
      case 'RESET_DIAGNOSTIC_BYPASSES': this.diagnosticBypasses.clear(); break;
    }
  }

  _updateMemoryViews() {
    const buf = this.wasm.memory.buffer;
    this.HEAP8 = new Int8Array(buf);
    this.HEAPU8 = new Uint8Array(buf);
    this.HEAP16 = new Int16Array(buf);
    this.HEAP32 = new Int32Array(buf);
    this.HEAPF32 = new Float32Array(buf);
    this.HEAPF64 = new Float64Array(buf);
  }

  async initWasmFromBinary(wasmBinary, sr) {
    try {
      if (this.debug) console.log('[MS2000Worklet] Received WASM binary:', wasmBinary.byteLength, 'bytes');
      const envImports = {
        __cxa_throw: (ptr) => console.error('[MS2000Worklet] C++ exception (ptr=' + ptr + ')'),
        _abort_js: () => console.error('[MS2000Worklet] WASM abort'),
        emscripten_resize_heap: (requestedSize) => {
          const oldSize = this.HEAPU8 ? this.HEAPU8.length : 0;
          const pages = ((requestedSize - oldSize + 65535) / 65536) | 0;
          try {
            this.wasm.memory.grow(pages);
            this._updateMemoryViews();
            return 1;
          } catch (e) {
            return 0;
          }
        },
      };
      const result = await WebAssembly.instantiate(wasmBinary, {
        env: envImports,
        wasi_snapshot_preview1: envImports,
      });
      this.wasm = result.instance.exports;
      if (!this.wasm || !this.wasm.memory) {
        throw new Error('WASM module does not export memory');
      }
      if (typeof this.wasm.__wasm_call_ctors === 'function') this.wasm.__wasm_call_ctors();
      this._updateMemoryViews();
      this.wasm.initEngine(sr);

      this._allocBase = 1024 * 1024;
      this._allocPtr = this._allocBase;
      this.outLPtr = this._allocate(128 * 4);
      this.outRPtr = this._allocate(128 * 4);
      this.scopePtr = this._allocate(512 * 4);
      this.vuLPtr = this._allocate(4);
      this.vuRPtr = this._allocate(4);
      this.activeVoicesPtr = this._allocate(4);

      this.isReady = true;
      this.port.postMessage({ type: 'WASM_READY' });
      if (this.debug) console.log('[MS2000Worklet] WASM engine initialized @', sr, 'Hz');
    } catch (err) {
      console.error('[MS2000Worklet] WASM init error:', err);
      this.port.postMessage({ type: 'WASM_ERROR', error: err.message });
    }
  }

  process(inputs, outputs) {
    if (!this.isReady || !this.wasm) return true;
    const output = outputs[0];
    if (!output || output.length === 0 || !output[0]) return true;
    const outL = output[0];
    const outR = output[1] || output[0];
    const numSamples = outL.length;

    if (this.HEAPF32.buffer !== this.wasm.memory.buffer) this._updateMemoryViews();
    this.wasm.processAudio(this.outLPtr, this.outRPtr, numSamples);
    if (this.debug && !this._renderNoticeSent) {
      this._renderNoticeSent = true;
      this.port.postMessage({ type: 'WASM_RENDERING', renderer: 'raw-wasm-cpp', blockSize: numSamples });
    }

    const lOff = this.outLPtr >> 2;
    const rOff = this.outRPtr >> 2;
    outL.set(this.HEAPF32.subarray(lOff, lOff + numSamples));
    outR.set(this.HEAPF32.subarray(rOff, rOff + numSamples));

    if (this.diagnosticPoint > 0 && this.diagnosticLevel > 0) {
      const phaseStep = this.diagnosticFrequency / sampleRate;
      for (let i = 0; i < numSamples; i++) {
        const sample = Math.sin(2 * Math.PI * this.diagnosticPhase) * this.diagnosticLevel;
        outL[i] += sample;
        outR[i] += sample;
        this.diagnosticPhase += phaseStep;
        if (this.diagnosticPhase >= 1) this.diagnosticPhase -= 1;
      }
    }

    if (Math.random() < 0.2) {
      this.wasm.getAudioSnapshot(this.scopePtr, this.vuLPtr, this.vuRPtr, this.activeVoicesPtr);
      const scopeData = new Float32Array(this.HEAPF32.buffer.slice(this.scopePtr, this.scopePtr + 512 * 4));
      this.port.postMessage({
        type: 'SNAPSHOT',
        snapshot: {
          scopeBuffer: Array.from(scopeData),
          vuLeft: this.HEAPF32[this.vuLPtr >> 2],
          vuRight: this.HEAPF32[this.vuRPtr >> 2],
          activeVoices: this.HEAP32[this.activeVoicesPtr >> 2],
        },
      });
    }
    return true;
  }
}

registerProcessor('ms2000-worklet-processor', MS2000WorkletProcessor);
