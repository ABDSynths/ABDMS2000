// WebUI/src/components/shared/parts/abdVerticalSlider-dom.js — DOM del slider vertical (parte de ABDVerticalSlider.js).
export function buildSliderDom(instance) {
  instance.wrapper = document.createElement('div');
  instance.wrapper.className = 'abd-vslider';
  instance.wrapper.setAttribute('role', 'slider');
  instance.wrapper.setAttribute('tabindex', '0');
  instance.wrapper.setAttribute('aria-orientation', 'vertical');
  instance.wrapper.setAttribute('aria-valuemin', String(instance.min));
  instance.wrapper.setAttribute('aria-valuemax', String(instance.max));
  instance.wrapper.setAttribute('aria-valuenow', String(instance.value));
  if (instance.label) {
    instance.wrapper.setAttribute('aria-label', instance.label);
  }

  if (instance.showLabel && instance.label) {
    instance.labelEl = document.createElement('span');
    instance.labelEl.className = 'abd-vslider__label';
    instance.labelEl.textContent = instance.label;
    instance.wrapper.appendChild(instance.labelEl);
  }

  instance.trackContainer = document.createElement('div');
  instance.trackContainer.className = 'abd-vslider__track-container';
  instance.trackContainer.style.height = `${instance.height}px`;

  instance.trackEl = document.createElement('div');
  instance.trackEl.className = 'abd-vslider__track';
  instance.trackEl.style.width = `${instance.trackWidth}px`;

  instance.fillEl = document.createElement('div');
  instance.fillEl.className = 'abd-vslider__fill';

  instance.thumbEl = document.createElement('div');
  instance.thumbEl.className = 'abd-vslider__thumb';
  instance.thumbEl.style.width = `${instance.thumbSize}px`;
  instance.thumbEl.style.height = `${instance.thumbSize}px`;

  instance.trackEl.appendChild(instance.fillEl);
  instance.trackEl.appendChild(instance.thumbEl);
  instance.trackContainer.appendChild(instance.trackEl);
  instance.wrapper.appendChild(instance.trackContainer);

  if (instance.showValue) {
    instance.valueEl = document.createElement('span');
    instance.valueEl.className = 'abd-vslider__value';
    instance.wrapper.appendChild(instance.valueEl);
  }

  instance.container.appendChild(instance.wrapper);
}
