// WebUI/src/app/navbar.js — Adapter de navbar sobre SynthNavBar canónico de ABDShared.
// Preserva setupNavbarMenus(ctx) y closeAllDropdowns(ctx) para boot.js e inputControls.js.
import { createSynthNavBar } from '@abdsynths/shared/components';
import { buildMs2000NavMenus } from '../ui/ms2000NavBarMenus.js';

export function setupNavbarMenus(ctx) {
  const menuBar = document.getElementById('navbar-menu');
  if (!menuBar) return null;
  menuBar.innerHTML = '';
  const navBar = createSynthNavBar({
    container: menuBar,
    menus: buildMs2000NavMenus(),
    brand: { title: '', subtitle: '' },
    aboutDialog: false,
    enableGlobalShortcuts: false,
    onAction: (action, value) => {
      if (!action) return;
      ctx.updateModeMenuState?.(ctx);
      ctx.handleMenuAction?.(ctx, action, value);
    },
  });
  ctx._ms2000NavBar = navBar;
  return navBar;
}

export function closeAllDropdowns(ctx) {
  ctx?._ms2000NavBar?.closeDropdown?.();
  document.getElementById('midi-channel-submenu-wrap')?.classList.remove('open');
}
