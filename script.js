(() => {
  const track = document.getElementById('carouselTrack');
  const windowEl = document.getElementById('carouselWindow');
  const cards = [...document.querySelectorAll('.project-card')];
  const count = document.getElementById('slideNumber');
  const total = document.getElementById('slideTotal');
  const progress = document.getElementById('progressBar');
  let index = 0, downX = 0, downOffset = 0, dragging = false;
  total.textContent = String(cards.length).padStart(2, '0');

  const maxIndex = () => Math.max(0, cards.length - (innerWidth < 760 ? 1 : 2));
  const offsetFor = i => cards[i].offsetLeft - cards[0].offsetLeft;
  function goTo(next) {
    index = Math.max(0, Math.min(maxIndex(), next));
    const maxX = Math.max(0, track.scrollWidth - windowEl.clientWidth);
    const x = Math.min(maxX, offsetFor(index));
    track.style.transform = `translate3d(-${x}px,0,0)`;
    count.textContent = String(index + 1).padStart(2, '0');
    progress.style.width = `${((index + 1) / cards.length) * 100}%`;
  }
  document.getElementById('next').addEventListener('click', () => goTo(index + 1));
  document.getElementById('previous').addEventListener('click', () => goTo(index - 1));
  addEventListener('resize', () => goTo(index));
  windowEl.addEventListener('pointerdown', e => {
    dragging = true; downX = e.clientX; downOffset = -offsetFor(index);
    windowEl.classList.add('is-dragging'); windowEl.setPointerCapture(e.pointerId);
    track.style.transition = 'none';
  });
  windowEl.addEventListener('pointermove', e => {
    if (!dragging) return;
    const maxX = Math.max(0, track.scrollWidth - windowEl.clientWidth);
    const x = Math.max(-maxX, Math.min(0, downOffset + e.clientX - downX));
    track.style.transform = `translate3d(${x}px,0,0)`;
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false; windowEl.classList.remove('is-dragging'); track.style.transition = '';
    const delta = e.clientX - downX;
    if (Math.abs(delta) > 40) goTo(index + (delta < 0 ? 1 : -1)); else goTo(index);
  }
  windowEl.addEventListener('pointerup', endDrag);
  windowEl.addEventListener('pointercancel', endDrag);

  const dialog = document.getElementById('videoDialog');
  const stage = document.getElementById('videoStage');
  function videoEmbed(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes('youtu.be')) return 'https://www.youtube-nocookie.com/embed/' + u.pathname.slice(1) + '?autoplay=1';
      if (u.hostname.includes('youtube.com')) return 'https://www.youtube-nocookie.com/embed/' + (u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).pop()) + '?autoplay=1';
      if (u.hostname.includes('vimeo.com')) return 'https://player.vimeo.com/video/' + u.pathname.split('/').filter(Boolean).pop() + '?autoplay=1';
      if (/\.mp4($|\?)/i.test(u.pathname)) return url;
    } catch (_) {}
    return '';
  }
  cards.forEach(card => card.querySelector('.project-visual').addEventListener('click', () => {
    const url = card.dataset.video;
    const embed = url ? videoEmbed(url) : '';
    stage.innerHTML = embed
      ? (embed.includes('.mp4') ? `<video src="${embed}" controls autoplay playsinline></video>` : `<iframe src="${embed}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`)
      : `<p>PROJECT VIDEO SLOT<br><br>Add a YouTube, Vimeo or MP4 link to this card's data-video attribute in index.html.</p>`;
    dialog.showModal();
  }));
  document.getElementById('dialogClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { stage.innerHTML = ''; });

  const menuButton = document.getElementById('menuButton');
  const nav = document.getElementById('mainNav');
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
  document.getElementById('year').textContent = new Date().getFullYear();
  goTo(0);
})();