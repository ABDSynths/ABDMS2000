// WebUI/src/components/parts/slideDrawer-dom.js — DOM del SlideDrawer (parte de slideDrawer.js).
export function initSlideDrawerDOM(instance) {
  let backdrop = document.getElementById(instance.backdropId);
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = instance.backdropId;
    backdrop.className = 'drawer-backdrop';
    document.body.appendChild(backdrop);
  }
  instance.backdrop = backdrop;

  let drawer = document.getElementById(instance.containerId);
  if (!drawer) {
    drawer = document.createElement('aside');
    drawer.id = instance.containerId;
    drawer.className = 'slide-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'false');
    drawer.innerHTML = `
      <div class="drawer-header">
        <div class="drawer-title-area">
          <span class="drawer-badge" id="drawer-section-badge">EDIT</span>
          <h2 class="drawer-title" id="drawer-section-title">SECTION</h2>
        </div>
        <div class="drawer-header-actions">
          <div class="drawer-timbre-switch" id="drawer-timbre-switch" title="Switch edited Timbre (Timbre 1 / Timbre 2)">
            <button type="button" class="drawer-timbre-btn active" data-drawer-timbre="1">T1</button>
            <button type="button" class="drawer-timbre-btn" data-drawer-timbre="2">T2</button>
          </div>
          <button class="drawer-close-btn" id="drawer-close-btn" title="Cerrar (Esc)">✕</button>
        </div>
      </div>
      <div class="drawer-content" id="drawer-content-area">
        <!-- Dynamic control blocks rendered here -->
      </div>
    `;
    document.body.appendChild(drawer);
  }
  instance.drawer = drawer;
  instance.titleElem = drawer.querySelector('#drawer-section-title');
  instance.badgeElem = drawer.querySelector('#drawer-section-badge');
  instance.contentElem = drawer.querySelector('#drawer-content-area');
  instance.closeBtn = drawer.querySelector('#drawer-close-btn');
  instance.timbreSwitchElem = drawer.querySelector('#drawer-timbre-switch');
  instance.drawer.setAttribute('tabindex', '-1');
}
