// WebUI/src/components/parts/slideDrawer-events.js — Eventos del SlideDrawer (parte de slideDrawer.js).
export function attachSlideDrawerEvents(instance) {
  instance.closeBtn?.addEventListener('click', () => instance.close());
  instance.backdrop?.addEventListener('click', () => instance.close());

  instance.timbreSwitchElem?.querySelectorAll('.drawer-timbre-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = Number(btn.getAttribute('data-drawer-timbre')) || 1;
      if (typeof instance.onTimbreChange === 'function') {
        instance.onTimbreChange(t);
      }
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && instance.isOpenState) {
      const presetPopover = document.getElementById('preset-browser-popover');
      if (presetPopover && !presetPopover.hidden) return;
      const wtModal = document.getElementById('wt-browser-modal');
      if (wtModal && wtModal.style.display !== 'none' && wtModal.classList.contains('wt-modal-open')) return;
      instance.close();
    }
  });
}
