(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const currentNum = document.getElementById('currentNum');
  const totalNum = document.getElementById('totalNum');
  const progressBar = document.getElementById('progressBar');
  const notesPanel = document.getElementById('notesPanel');
  const notesText = document.getElementById('notesText');
  const notesBtn = document.getElementById('notesBtn');
  const closeNotes = document.getElementById('closeNotes');
  const menuBtn = document.getElementById('menuBtn');
  const closeMenu = document.getElementById('closeMenu');
  const menuOverlay = document.getElementById('menuOverlay');
  const menuList = document.getElementById('menuList');
  const fullscreenBtn = document.getElementById('fullscreenBtn');

  let index = 0;
  let touchStartX = null;

  const pad = n => String(n).padStart(2, '0');
  totalNum.textContent = pad(slides.length);

  const update = (pushHash = true) => {
    slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
    currentNum.textContent = pad(index + 1);
    progressBar.style.width = `${((index + 1) / slides.length) * 100}%`;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === slides.length - 1;
    notesText.textContent = slides[index].dataset.notes || 'Sin notas para esta diapositiva.';
    document.title = `${slides[index].dataset.title} — Monitor de Calidad del Aire`;
    if (pushHash) history.replaceState(null, '', `#${index + 1}`);
  };

  const go = newIndex => {
    index = Math.max(0, Math.min(slides.length - 1, newIndex));
    update();
  };

  prevBtn.addEventListener('click', () => go(index - 1));
  nextBtn.addEventListener('click', () => go(index + 1));
  document.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => go(Number(el.dataset.go))));

  slides.forEach((slide, i) => {
    const btn = document.createElement('button');
    btn.className = 'menu-item';
    btn.innerHTML = `<span>${pad(i + 1)}</span><b>${slide.dataset.title}</b>`;
    btn.addEventListener('click', () => { go(i); toggleMenu(false); });
    menuList.appendChild(btn);
  });

  const toggleNotes = (force) => {
    const open = typeof force === 'boolean' ? force : !notesPanel.classList.contains('open');
    notesPanel.classList.toggle('open', open);
    notesPanel.setAttribute('aria-hidden', String(!open));
  };
  const toggleMenu = (force) => {
    const open = typeof force === 'boolean' ? force : !menuOverlay.classList.contains('open');
    menuOverlay.classList.toggle('open', open);
    menuOverlay.setAttribute('aria-hidden', String(!open));
  };
  notesBtn.addEventListener('click', () => toggleNotes());
  closeNotes.addEventListener('click', () => toggleNotes(false));
  menuBtn.addEventListener('click', () => toggleMenu());
  closeMenu.addEventListener('click', () => toggleMenu(false));
  menuOverlay.addEventListener('click', e => { if (e.target === menuOverlay) toggleMenu(false); });

  fullscreenBtn.addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch (_) { /* fullscreen can be blocked by the browser */ }
  });

  window.addEventListener('keydown', e => {
    if (['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(index + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(index - 1); }
    if (e.key === 'Home') go(0);
    if (e.key === 'End') go(slides.length - 1);
    if (e.key.toLowerCase() === 'n') toggleNotes();
    if (e.key.toLowerCase() === 'm') toggleMenu();
    if (e.key.toLowerCase() === 'f') fullscreenBtn.click();
    if (e.key === 'Escape') { toggleNotes(false); toggleMenu(false); }
  });

  document.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, {passive:true});
  document.addEventListener('touchend', e => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 65) go(index + (dx < 0 ? 1 : -1));
    touchStartX = null;
  }, {passive:true});

  const initial = Number(location.hash.replace('#',''));
  if (Number.isFinite(initial) && initial >= 1 && initial <= slides.length) index = initial - 1;
  update(false);
})();
