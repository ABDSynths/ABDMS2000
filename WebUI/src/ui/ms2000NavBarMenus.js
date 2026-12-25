/**
 * ABDMS2000 — ui/ms2000NavBarMenus.js
 * Menús de 2 niveles (SYNTH_NAVBAR.md §11) con 100% de las opciones,
 * submenús y atajos del inventario previo de setupNavbarMenus() en app.js.
 */

import { THEME_FAMILIES } from '@abdsynths/shared/components';
import { t } from '../i18n/index.js';

const themeItems = THEME_FAMILIES.map((f) => ({
  label: f.label, labelEs: f.label, action: 'set-theme-family', value: f.family,
}));

export function buildMs2000NavMenus(tFn) {
  const translate = tFn || t;
  void translate;
  return [
    {
      name: 'File', nameEs: 'Archivo',
      items: [
        {
          label: 'Import', labelEs: 'Importar',
          submenu: [
            { label: 'Import Smart', labelEs: 'Importar Inteligente', action: 'open-sysex' },
            { separator: true },
            { label: 'Import SysEx', labelEs: 'Importar SysEx', action: 'open-sysex' },
            { label: 'Import ROM', labelEs: 'Importar ROM', action: 'open-sysex' },
            { label: 'Import Hex', labelEs: 'Importar Hex', action: 'open-sysex' },
          ],
        },
        {
          label: 'Export', labelEs: 'Exportar',
          submenu: [
            { label: 'Export SysEx', labelEs: 'Exportar SysEx', action: 'export-sysex' },
          ],
        },
        { separator: true },
        { label: 'Save Preset', labelEs: 'Guardar Preajuste', action: 'save-patch', shortcut: 'Ctrl+S' },
        { label: 'Load Preset', labelEs: 'Cargar Preajuste', action: 'open-bank-manager', shortcut: 'Ctrl+O' },
        { label: 'Reset Machine', labelEs: 'Restablecer Máquina', action: 'factory-reset' },
        { label: 'Unified Bank Manager...', labelEs: 'Gestor de Bancos...', action: 'open-bank-manager' },
        { label: 'Panic (All Notes Off)', labelEs: 'Panic (All Notes Off)', action: 'panic', shortcut: 'Ctrl+Q' },
      ],
    },
    {
      name: 'Edit', nameEs: 'Edición',
      items: [
        { label: 'Undo', labelEs: 'Deshacer', action: 'undo', shortcut: 'Ctrl+Z' },
        { label: 'Redo', labelEs: 'Rehacer', action: 'redo', shortcut: 'Ctrl+Y' },
        { label: 'Compare A/B', labelEs: 'Comparar A/B', action: 'compare' },
        { separator: true },
        {
          label: 'Voice Mode', labelEs: 'Modo de Voz',
          submenu: [
            { label: 'Single', labelEs: 'Simple', action: 'voice-mode-single' },
            { label: 'Poly', labelEs: 'Polifonía', action: 'voice-mode-poly' },
            { label: 'Unison', labelEs: 'Unísono', action: 'voice-mode-unison' },
          ],
        },
        { label: 'Init Patch', labelEs: 'Parche INIT', action: 'new-patch' },
        { label: 'Randomize', labelEs: 'Aleatorio', action: 'randomize' },
        { label: 'Randomize Patch', labelEs: 'Aleatorizar Parche', action: 'randomize-patch' },
        { separator: true },
        { label: 'Copy Timbre 1', labelEs: 'Copiar Timbre 1', action: 'copy-timbre' },
        { label: 'Paste → Timbre 2', labelEs: 'Pegar → Timbre 2', action: 'paste-timbre' },
        { label: 'Copy T1→T2', labelEs: 'Copiar T1→T2', action: 'copy-timbre-1-to-2' },
        { label: 'Copy T2→T1', labelEs: 'Copiar T2→T1', action: 'copy-timbre-2-to-1' },
        { label: 'Swap Timbres', labelEs: 'Intercambiar Timbres', action: 'swap-timbres' },
        { separator: true },
        { label: 'Firmware Updater', labelEs: 'Actualizador Firmware', action: 'open-firmware-updater' },
        { label: 'Workspace Settings', labelEs: 'Ajustes de Espacio', action: 'open-settings' },
        { label: 'Audio/MIDI Settings', labelEs: 'Ajustes Audio/MIDI', action: 'open-settings', shortcut: 'Ctrl+,' },
      ],
    },
    {
      name: 'View', nameEs: 'Ver',
      items: [
        { label: 'Oscilloscope', labelEs: 'Osciloscopio', action: 'toggle-oscilloscope' },
        { label: 'Virtual Keys', labelEs: 'Teclas Virtuales', action: 'toggle-virtual-keys' },
        { label: 'SysEx Inspector', labelEs: 'Inspector SysEx', action: 'toggle-sysex-inspector' },
        { separator: true },
        {
          label: 'Synth Mode', labelEs: 'Modo de Sintetizador',
          submenu: [
            { label: 'MS2000', labelEs: 'MS2000', action: 'mode-ms2000' },
            { label: 'microKORG', labelEs: 'microKORG', action: 'mode-microkorg' },
            { label: 'Advanced', labelEs: 'Avanzado', action: 'mode-advanced' },
            { separator: true },
            { label: 'Skin MS2000', labelEs: 'Piel MS2000', action: 'skin-ms2000' },
            { label: 'Skin microKORG', labelEs: 'Piel microKORG', action: 'skin-microkorg' },
            { label: 'Skin Cyberpunk', labelEs: 'Piel Cyberpunk', action: 'skin-cyberpunk' },
          ],
        },
        {
          label: 'Theme Family', labelEs: 'Familia de Tema',
          submenu: themeItems,
        },
        {
          label: 'Color Mode', labelEs: 'Modo de Color',
          submenu: [
            { label: 'Dark', labelEs: 'Oscuro', action: 'set-color-mode', value: 'dark' },
            { label: 'Light', labelEs: 'Claro', action: 'set-color-mode', value: 'light' },
          ],
        },
        { label: 'Toggle Theme', labelEs: 'Alternar Tema', action: 'toggle-theme' },
        { separator: true },
        {
          label: 'Language', labelEs: 'Idioma',
          submenu: [
            { label: 'English', labelEs: 'Inglés', action: 'set-locale', value: 'en' },
            { label: 'Español', labelEs: 'Español', action: 'set-locale', value: 'es' },
          ],
        },
        { separator: true },
        { label: 'Zoom 100%', labelEs: 'Escala 100%', action: 'zoom-100' },
        { label: 'Zoom 125%', labelEs: 'Escala 125%', action: 'zoom-125' },
        { label: 'Zoom 150%', labelEs: 'Escala 150%', action: 'zoom-150' },
      ],
    },
    {
      name: 'Tools', nameEs: 'Herramientas',
      items: [
        { label: 'MIDI Setup', labelEs: 'Configuración MIDI', action: 'midi-setup' },
        { label: 'MIDI Channel', labelEs: 'Canal MIDI', action: 'midi-channel' },
        { label: 'MIDI CC Chart', labelEs: 'Tabla CC MIDI', action: 'midi-cc-chart' },
        { label: 'Open Manual', labelEs: 'Abrir Manual', action: 'open-manual' },
      ],
    },
    {
      name: 'Help', nameEs: 'Ayuda',
      items: [
        { label: 'About...', labelEs: 'Acerca de...', action: 'open-about' },
        { label: 'Check for Updates...', labelEs: 'Buscar Actualizaciones...', action: 'check-updates' },
      ],
    },
  ];
}

export const MS2000_NAV_ACTIONS = [
  'open-bank-manager', 'open-firmware-updater', 'open-sysex', 'save-patch', 'export-sysex',
  'open-about', 'check-updates',
  'voice-mode-single', 'voice-mode-poly', 'voice-mode-unison',
  'mode-ms2000', 'mode-microkorg', 'mode-advanced',
  'skin-ms2000', 'skin-microkorg', 'skin-cyberpunk',
  'new-patch', 'factory-reset', 'randomize-patch', 'randomize', 'panic',
  'toggle-oscilloscope', 'toggle-virtual-keys', 'toggle-sysex-inspector',
  'undo', 'redo',
  'copy-timbre', 'paste-timbre', 'copy-timbre-1-to-2', 'copy-timbre-2-to-1', 'swap-timbres',
  'zoom-100', 'zoom-125', 'zoom-150',
  'midi-setup', 'midi-channel', 'open-manual', 'midi-cc-chart',
];
