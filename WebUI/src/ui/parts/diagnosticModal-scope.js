// WebUI/src/ui/parts/diagnosticModal-scope.js — Scope y analizador (parte de diagnosticModal.js).
import { bridge } from '../../bridge/bridgeCore.js';

export function DiagnosticModalScope(instance) {
  function _updateStageMeters() {
    const stages = ['osc_mix', 'post_filter', 'post_vca', 'pre_fx', 'master_out'];
    stages.forEach((tapKey) => {
      const tapData = instance.latestTaps?.[tapKey];
      const peak = tapData ? Math.max(tapData.peakL || 0, tapData.peakR || 0) : 0;
      const pct = Math.min(100, Math.round(peak * 100));
      const bar = document.getElementById(`diag-bar-${tapKey}`);
      const lbl = document.getElementById(`diag-lvl-${tapKey}`);
      if (bar) bar.style.width = `${pct}%`;
      if (lbl) lbl.textContent = `${pct}%`;
    });
  }

  function _ensureWebAudioAnalyser() {
    if (instance._analyser) return instance._analyser;
    const wasm = bridge?.wasmBridge;
    const ctx = wasm?.audioContext;
    const master = wasm?.masterGain;
    if (ctx && master) {
      instance._analyser = ctx.createAnalyser();
      instance._analyser.fftSize = 1024;
      instance._analyserBuf = new Float32Array(512);
      master.connect(instance._analyser);
    }
    return instance._analyser;
  }

  function _startScopeLoop() {
    if (instance._rafId) return;
    const render = () => {
      if (!instance.modal || instance.modal.classList.contains('hidden')) {
        instance._rafId = null;
        return;
      }
      instance._drawScopeCanvas();
      instance._rafId = requestAnimationFrame(render);
    };
    instance._rafId = requestAnimationFrame(render);
  }

  function _stopScopeLoop() {
    if (instance._rafId) {
      cancelAnimationFrame(instance._rafId);
      instance._rafId = null;
    }
  }

  function _drawScopeCanvas() {
    const canvas = document.getElementById('diag-scope-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.moveTo(0, h * 0.25);
    ctx.lineTo(w, h * 0.25);
    ctx.moveTo(0, h * 0.75);
    ctx.lineTo(w, h * 0.75);
    ctx.stroke();

    let samples = null;
    let peak = 0;
    let rms = 0;
    let freqHz = 0;

    const tapPacket = instance.latestTaps?.[instance.selectedTap] || instance.latestTaps?.master_out;
    if (tapPacket && Array.isArray(tapPacket.timeDataL) && tapPacket.timeDataL.length > 0) {
      samples = tapPacket.timeDataL;
      peak = Math.max(tapPacket.peakL || 0, tapPacket.peakR || 0);
      rms = Math.max(tapPacket.rmsL || 0, tapPacket.rmsR || 0);
      freqHz = tapPacket.estimatedFrequencyHz || 0;
    } else if (!bridge?.isWebView) {
      const analyser = instance._ensureWebAudioAnalyser();
      if (analyser && instance._analyserBuf) {
        analyser.getFloatTimeDomainData(instance._analyserBuf);
        samples = instance._analyserBuf;
        let sumSq = 0;
        for (let i = 0; i < samples.length; i++) {
          const a = Math.abs(samples[i]);
          if (a > peak) peak = a;
          sumSq += samples[i] * samples[i];
        }
        rms = Math.sqrt(sumSq / samples.length);
        const pct = Math.min(100, Math.round(peak * 100));
        const bar = document.getElementById('diag-bar-master_out');
        const lbl = document.getElementById('diag-lvl-master_out');
        if (bar) bar.style.width = `${pct}%`;
        if (lbl) lbl.textContent = `${pct}%`;
      }
    }

    const metricsEl = document.getElementById('diag-scope-metrics');
    if (metricsEl) {
      const freqStr = freqHz > 1 ? `${freqHz.toFixed(1)} Hz` : (instance.isToneActive ? `${instance.frequency} Hz` : '--- Hz');
      metricsEl.textContent = `PEAK: ${peak.toFixed(3)} | RMS: ${rms.toFixed(3)} | FREQ: ${freqStr}`;
    }

    if (samples && samples.length > 1) {
      let trig = 0;
      const maxSearch = Math.floor(samples.length / 2);
      for (let i = 1; i < maxSearch; i++) {
        if (samples[i - 1] <= 0 && samples[i] > 0) {
          trig = i;
          break;
        }
      }
      const drawLen = Math.min(256, samples.length - trig);
      ctx.strokeStyle = peak > 0.002 ? '#38bdf8' : '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < drawLen; i++) {
        const x = (i / (drawLen - 1)) * w;
        const s = Math.max(-1, Math.min(1, samples[trig + i]));
        const y = (h / 2) - s * (h * 0.42);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  return { _updateStageMeters, _ensureWebAudioAnalyser, _startScopeLoop, _stopScopeLoop, _drawScopeCanvas };
}
