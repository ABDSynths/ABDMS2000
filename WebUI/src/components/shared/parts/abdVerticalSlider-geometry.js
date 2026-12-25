// WebUI/src/components/shared/parts/abdVerticalSlider-geometry.js — Geometría del slider vertical (parte de ABDVerticalSlider.js).
export function calculateValueFromClientY(instance, clientY) {
  const rect = instance.trackContainer.getBoundingClientRect();
  const halfThumb = instance.thumbSize / 2;
  const top = rect.top + halfThumb;
  const bottom = rect.bottom - halfThumb;
  const travel = bottom - top;
  if (travel <= 0) return instance.value;

  const clampedY = Math.max(top, Math.min(bottom, clientY));
  const norm = 1 - (clampedY - top) / travel;
  const rawVal = instance.min + norm * (instance.max - instance.min);
  const stepped = Math.round(rawVal / instance.step) * instance.step;
  return Math.max(instance.min, Math.min(instance.max, stepped));
}
