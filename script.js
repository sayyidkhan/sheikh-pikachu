(() => {
  const wrap = document.getElementById('cardWrap');
  const card = document.getElementById('card');

  const MAX_TILT = 15;   // degrees
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function apply(relX, relY, scale = 1.035) {
    const tiltX = (relY - 0.5) * -2 * MAX_TILT;
    const tiltY = (relX - 0.5) *  2 * MAX_TILT;

    card.style.transform =
      `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(${scale},${scale},${scale})`;

    card.style.setProperty('--px', `${(relX * 100).toFixed(1)}%`);
    card.style.setProperty('--py', `${(relY * 100).toFixed(1)}%`);
    card.style.setProperty('--foil-op', '1');
  }

  function reset() {
    card.classList.remove('is-active');
    card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    card.style.setProperty('--px', '50%');
    card.style.setProperty('--py', '50%');
    card.style.setProperty('--foil-op', '0');
  }

  /* ---------- pointer (mouse / stylus / touch-drag) ---------- */
  wrap.addEventListener('pointerenter', () => card.classList.add('is-active'));

  wrap.addEventListener('pointermove', (e) => {
    const r = wrap.getBoundingClientRect();
    apply(
      clamp((e.clientX - r.left) / r.width,  0, 1),
      clamp((e.clientY - r.top)  / r.height, 0, 1)
    );
  });

  wrap.addEventListener('pointerleave', reset);
  wrap.addEventListener('touchend', reset);
  wrap.addEventListener('touchcancel', reset);

  /* ---------- device tilt on mobile ---------- */
  function onOrient(e) {
    const beta  = e.beta  ?? 0;   // front-back
    const gamma = e.gamma ?? 0;   // left-right
    card.classList.add('is-active');
    apply(
      clamp(0.5 + gamma / 60, 0, 1),
      clamp(0.5 + (beta - 45) / 60, 0, 1),
      1.02
    );
  }

  const DOE = window.DeviceOrientationEvent;
  if (DOE && typeof DOE.requestPermission === 'function') {
    // iOS 13+ needs a user gesture before it will hand over sensor data
    wrap.addEventListener('click', () => {
      DOE.requestPermission()
        .then((s) => { if (s === 'granted') window.addEventListener('deviceorientation', onOrient); })
        .catch(() => {});
    }, { once: true });
  } else if (DOE) {
    window.addEventListener('deviceorientation', onOrient);
  }

  reset();
})();
