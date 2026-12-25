// WebUI/src/components/parts/slideDrawer-focus.js — Contrato de foco del SlideDrawer (parte de slideDrawer.js).
import { createOverlayFocus } from '@abdsynths/shared/components';

export function setupSlideDrawerFocus(instance) {
  instance.focus = createOverlayFocus({
    root: instance.drawer,
    body: instance.contentElem,
    isClosed: () => !instance.isOpenState,
    onEscape: () => instance.close(),
  });
  instance.focus.setInert();
  instance.focus.attach();
}
