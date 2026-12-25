// WebUI/src/bridge/parts/bridgeCore-bank.js — Bank Manager y datos de parche (parte de bridgeCore.js).
export function BridgeCoreBank(instance) {
  async function getRawProgramData(name = 'Active Patch') {
    if (instance.isWebView) {
      return new Promise((resolve) => {
        const timeoutId = setTimeout(() => {
          instance.off('rawProgramDataResponse', handler);
          resolve(null);
        }, 3000);
        const handler = (data) => {
          clearTimeout(timeoutId);
          instance.off('rawProgramDataResponse', handler);
          if (data && data.dataBase64) {
            const binStr = atob(data.dataBase64);
            const bytes = new Uint8Array(binStr.length);
            for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
            resolve({ rawData: bytes, name: data.name });
          } else {
            resolve(null);
          }
        };
        instance.on('rawProgramDataResponse', handler);
        instance.send('getRawProgramData', { name });
      });
    } else {
      return null;
    }
  }

  function setRawProgramData(uint8ArrayData) {
    let binary = '';
    for (let i = 0; i < uint8ArrayData.length; i++) {
      binary += String.fromCharCode(uint8ArrayData[i]);
    }
    const dataBase64 = btoa(binary);
    instance.send('setRawProgramData', { dataBase64 });
  }

  return { getRawProgramData, setRawProgramData };
}
