// ===== Jiggly's little interactive touches =====

(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Paw print cursor trail ---------- */
  if (!prefersReducedMotion) {
    let lastPawTime = 0;
    let pawSide = 1; // alternates -1 / 1 for left/right offset
    const PAW_THROTTLE_MS = 220; // don't spawn a paw on every pixel of movement
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

    function spawnPaw(x, y, angle) {
      const paw = document.createElement('span');
      paw.className = 'paw-trail';
      paw.textContent = '🐾';
      paw.style.left = x + 'px';
      paw.style.top = y + 'px';
      paw.style.transform = `translate(-50%, -50%) rotate(${angle}deg) scale(0.9)`;
      document.body.appendChild(paw);

      // clean up after the fade animation finishes
      window.setTimeout(() => paw.remove(), 900);
    }

    function handleMove(clientX, clientY) {
      const now = Date.now();
      if (now - lastPawTime < PAW_THROTTLE_MS) return;
      lastPawTime = now;

      pawSide *= -1;
      const offsetX = pawSide * 10;
      const angle = pawSide === 1 ? 12 : -12;
      spawnPaw(clientX + offsetX, clientY + window.scrollY, angle);
    }

    if (!isTouchDevice) {
      window.addEventListener('mousemove', (e) => {
        handleMove(e.clientX, e.clientY);
      });
    }
  }

  /* ---------- Synthesized "meow" chirp ---------- */
  let audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    return audioCtx;
  }

  function playMeow() {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.connect(gain);
    gain.connect(ctx.destination);

    // a quick two-part pitch bend to suggest a playful "mew"
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.32);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    osc.start(now);
    osc.stop(now + 0.4);
  }

  const heroName = document.querySelector('.hero__name');
  if (heroName) {
    heroName.style.cursor = 'pointer';
    heroName.setAttribute('role', 'button');
    heroName.setAttribute('tabindex', '0');
    heroName.setAttribute('aria-label', 'Play a meow sound');
    heroName.addEventListener('click', playMeow);
    heroName.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        playMeow();
      }
    });
  }
})();
