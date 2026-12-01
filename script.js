(() => {
  const track = document.querySelector('#track');
  const viewport = document.querySelector('.carousel-viewport');
  const cards = [...document.querySelectorAll('.film-card')];
  const current = document.querySelector('#current');
  const total = document.querySelector('#total');
  let index = 0, startX = 0, startTranslate = 0, dragging = false;
  total.textContent = String(cards.length).padStart(2, '0');

  function maxIndex() { return Math.max(0, cards.length - (window.innerWidth < 760 ? 1 : 2)); }
  function cardOffset(i) { return cards[i].offsetLeft - cards[0].offsetLeft; }
  function moveTo(i) {
    index = Math.max(0, Math.min(maxIndex(), i));
    const maxX = Math.max(0, track.scrollWidth - viewport.clientWidth);
    const x = Math.min(maxX, cardOffset(index));
    track.style.transform = `translate3d(${-x}px,0,0)`;
    current.textContent = String(index + 1).padStart(2, '0');
  }
  document.querySelector('.next').addEventListener('click', () => moveTo(index + 1));
  document.querySelector('.prev').addEventListener('click', () => moveTo(index - 1));
  window.addEventListener('resize', () => moveTo(index));

  viewport.addEventListener('pointerdown', e => {
    dragging = true; startX = e.clientX; startTranslate = -cardOffset(index);
    viewport.classList.add('dragging'); viewport.setPointerCapture(e.pointerId);
    track.style.transition = 'none';
  });
  viewport.addEventListener('pointermove', e => {
    if (!dragging) return;
    const maxX = Math.max(0, track.scrollWidth - viewport.clientWidth);
    const x = Math.max(-maxX, Math.min(0, startTranslate + e.clientX - startX));
    track.style.transform = `translate3d(${x}px,0,0)`;
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false; viewport.classList.remove('dragging'); track.style.transition = '';
    const delta = e.clientX - startX;
    if (Math.abs(delta) > 45) moveTo(index + (delta < 0 ? 1 : -1)); else moveTo(index);
  }
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  // Project cards accept YouTube, Vimeo or direct MP4 links through data-video.
  const modal = document.querySelector('#videoModal');
  const modalContent = document.querySelector('#modalContent');
  function embedUrl(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes('youtu.be')) return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?autoplay=1&rel=0`;
      if (u.hostname.includes('youtube.com')) {
        const id = u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).pop();
        return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      }
      if (u.hostname.includes('vimeo.com')) {
        const id = u.pathname.split('/').filter(Boolean).pop();
        return `https://player.vimeo.com/video/${id}?autoplay=1`;
      }
      if (u.pathname.match(/\.mp4($|\?)/i)) return url;
    } catch(e) {}
    return null;
  }
  cards.forEach(card => card.addEventListener('click', e => {
    e.preventDefault();
    const url = card.dataset.video;
    const embed = url && embedUrl(url);
    modalContent.innerHTML = embed
      ? (embed.endsWith('.mp4') ? `<video src="${embed}" controls autoplay playsinline></video>` : `<iframe src="${embed}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`)
      : `<p>VIDEO SLOT READY<br><br>Add a YouTube, Vimeo or MP4 link to this project's <b>data-video</b> field in index.html.</p>`;
    modal.showModal();
  }));
  document.querySelector('.modal-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  modal.addEventListener('close', () => { modalContent.innerHTML = ''; });

  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('mobile-open');
    menu.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('mobile-open')));
  document.querySelector('#year').textContent = new Date().getFullYear();
})();
