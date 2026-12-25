// WebUI/src/app/sysexInspector.js — Live SysEx Inspector lifecycle (part of app.js).
// < 60 L. Depende de ctx: liveSysExInspectorInstance, isSysExInspectorVisible, lcdProgrammer,
// paramStore, bridge, generateMS2000SysExBuffer, globalMidiChannel, FACTORY_PROGRAMS,
// createLiveSysExInspector, devLog.

export function getLiveSysExInspector(ctx) {
  if (!ctx.liveSysExInspectorInstance) {
    const prog = (ctx.lcdProgrammer && ctx.lcdProgrammer.getCurrentProgram)
      ? ctx.lcdProgrammer.getCurrentProgram()
      : ctx.FACTORY_PROGRAMS[0];
    const paramsMap = ctx.paramStore.values
      ? Object.fromEntries(ctx.paramStore.values)
      : (prog ? prog.params : {});
    const initialBuf = ctx.generateMS2000SysExBuffer(
      paramsMap, prog ? prog.name : 'Init Prog', ctx.globalMidiChannel, prog
    );

    ctx.liveSysExInspectorInstance = ctx.createLiveSysExInspector({
      title: 'MS2000 Live SysEx Inspector',
      floating: true,
      bytesPerRow: 16,
      initialBuffer: initialBuf,
      onClose: () => { ctx.isSysExInspectorVisible = false; },
      onOpen: () => { ctx.isSysExInspectorVisible = true; },
      onExport: (blob, filename) => {
        const p = (ctx.lcdProgrammer && ctx.lcdProgrammer.getCurrentProgram)
          ? ctx.lcdProgrammer.getCurrentProgram()
          : { name: 'MS2000_Patch' };
        const fname = filename || `${p.name.trim().replace(/\s+/g, '_')}.syx`;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    });
    ctx.liveSysExInspectorInstance.hide();
  }
  return ctx.liveSysExInspectorInstance;
}

export function toggleLiveSysExInspector(ctx) {
  const inspector = ctx.getLiveSysExInspector(ctx);
  inspector.toggle();
  ctx.isSysExInspectorVisible = inspector.isOpen();
  if (ctx.isSysExInspectorVisible) {
    ctx.updateLiveSysExInspector(ctx);
  }
}

export function updateLiveSysExInspector(ctx) {
  if (!ctx.liveSysExInspectorInstance || !ctx.liveSysExInspectorInstance.isOpen()) return;
  const prog = (ctx.lcdProgrammer && ctx.lcdProgrammer.getCurrentProgram)
    ? ctx.lcdProgrammer.getCurrentProgram()
    : ctx.FACTORY_PROGRAMS[0];
  const paramsMap = ctx.paramStore.values
    ? Object.fromEntries(ctx.paramStore.values)
    : (prog ? prog.params : {});
  const buf = ctx.generateMS2000SysExBuffer(
    paramsMap, prog ? prog.name : 'Init Prog', ctx.globalMidiChannel, prog
  );
  ctx.liveSysExInspectorInstance.updateBuffer(buf);
}

export function setupSysExEvents(ctx) {
  ctx.bridge.on('sysexImportResult', (data) => {
    if (data && data.success) {
      ctx.devLog(`[SysEx Import Success]: ${data.programName} (${data.programCount} programs)`);
      const lcdLine2 = document.getElementById('lcd-line-2');
      if (lcdLine2 && data.programName) {
        lcdLine2.textContent = `[${data.programName.trim()}]`;
      }
    } else if (data) {
      console.error(`[SysEx Import Failed]: ${data.errorMessage}`);
      alert(`SysEx Import Error: ${data.errorMessage}`);
    }
  });

  ctx.bridge.on('sysexProgramExported', (data) => {
    if (data && data.base64) {
      const binaryString = atob(data.base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ms2000_patch.syx';
      a.click();
      URL.revokeObjectURL(url);
      ctx.devLog(`[SysEx Program Exported]: ${bytes.length} bytes downloaded.`);
    }
  });
}
