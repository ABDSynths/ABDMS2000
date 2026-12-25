// WebUI/src/components/parts/slideDrawer-api.js — API pública del SlideDrawer (parte de slideDrawer.js).
export function SlideDrawerAPI(instance) {
  const sectionToBtn = {
    'osc1': 'btn-edit-osc1',
    'osc2': 'btn-edit-osc2',
    'mixer': 'btn-edit-mixer',
    'vocoder-cfg': 'btn-edit-vocoder-cfg',
    'vocoder-bands': 'btn-edit-vocoder-bands',
    'filter-main': 'btn-edit-filter-main',
    'filter-mod': 'btn-edit-filter-mod',
    'amp-main': 'btn-edit-amp-main',
    'eg1': 'btn-edit-eg1',
    'eg2': 'btn-edit-eg2',
    'lfo1': 'btn-edit-lfo1',
    'lfo2': 'btn-edit-lfo2',
    'modmatrix': 'btn-edit-modmatrix',
    'arp': 'btn-edit-arp',
    'modseq': 'btn-edit-modseq',
    'modfx': 'btn-edit-modfx',
    'delayfx': 'btn-edit-delayfx',
    'eq': 'btn-edit-eq',
    'voice': 'btn-edit-voice',
    'pitch': 'btn-edit-pitch',
    'global': 'btn-edit-global'
  };

  function _updateCardHighlight(sectionId) {
    document.querySelectorAll('.dashboard-card.is-editing').forEach(el => el.classList.remove('is-editing'));
    document.querySelectorAll('.card-action-btn.is-editing-btn').forEach(el => el.classList.remove('is-editing-btn'));
    if (!sectionId) return;
    const btnId = sectionToBtn[sectionId];
    const btn = btnId ? document.getElementById(btnId) : null;
    if (btn) {
      btn.classList.add('is-editing-btn');
      btn.closest('.dashboard-card')?.classList.add('is-editing');
    }
  }

  function setActiveTimbre(timbre) {
    instance.activeTimbre = timbre === 2 ? 2 : 1;
    instance.timbreSwitchElem?.querySelectorAll('.drawer-timbre-btn').forEach((btn) => {
      const t = Number(btn.getAttribute('data-drawer-timbre')) || 1;
      btn.classList.toggle('active', t === instance.activeTimbre);
    });
    if (instance.isOpenState) {
      instance.refresh();
    }
  }

  function refresh() {
    if (!instance.isOpenState || !instance.lastOpenOptions) return;
    const { title, badge, render } = instance.lastOpenOptions;
    const timbreSuffix = ` · TIMBRE ${instance.activeTimbre}`;
    if (instance.titleElem) instance.titleElem.textContent = title;
    if (instance.badgeElem) instance.badgeElem.textContent = `${badge}${timbreSuffix}`;
    if (instance.contentElem && typeof render === 'function') {
      const scrollTop = instance.contentElem.scrollTop;
      instance.contentElem.innerHTML = '';
      render(instance.contentElem);
      instance.contentElem.scrollTop = scrollTop;
    }
  }

  function open({ title = 'DETALLE DE PARÁMETROS', badge = 'EDIT', sectionId = '', render = null, onClose = null } = {}) {
    instance.lastOpenOptions = { title, badge, sectionId, render, onClose };
    instance.activeSection = sectionId;
    instance.onCloseCallback = onClose;

    const timbreSuffix = ` · TIMBRE ${instance.activeTimbre}`;
    if (instance.titleElem) instance.titleElem.textContent = title;
    if (instance.badgeElem) instance.badgeElem.textContent = `${badge}${timbreSuffix}`;

    if (instance.contentElem) {
      instance.contentElem.innerHTML = '';
      if (typeof render === 'function') {
        render(instance.contentElem);
      }
    }

    instance.drawer.classList.add('drawer-open');
    instance.backdrop.classList.add('backdrop-visible');
    document.body.classList.add('drawer-active');
    instance.isOpenState = true;
    _updateCardHighlight(sectionId);

    instance.focus.rememberTrigger();
    instance.focus.releaseInert();
    instance.focus.focusFirst();
  }

  function close() {
    if (!instance.isOpenState) return;

    instance.focus.restoreFocus();
    instance.focus.setInert();

    instance.drawer.classList.remove('drawer-open');
    instance.backdrop.classList.remove('backdrop-visible');
    document.body.classList.remove('drawer-active');
    instance.isOpenState = false;
    _updateCardHighlight(null);

    if (typeof instance.onCloseCallback === 'function') {
      instance.onCloseCallback(instance.activeSection);
    }
    instance.activeSection = null;
    instance.onCloseCallback = null;
    instance.lastOpenOptions = null;
  }

  function isOpen() {
    return instance.isOpenState;
  }

  return { setActiveTimbre, refresh, open, close, isOpen, _updateCardHighlight };
}
