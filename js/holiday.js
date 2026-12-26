// Vermont is on Eastern Standard Time at both boundaries.
(() => {
  const start = Date.parse('2026-12-01T00:00:00-05:00');
  const newYear = Date.parse('2027-01-01T00:00:00-05:00');
  const end = Date.parse('2027-01-02T00:00:00-05:00');
  const stage = document.querySelector('.hero-stage');
  if (!stage || Date.now() < start || Date.now() >= end) return;
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/css/holiday.css';
  document.head.append(style);

  const greeting = document.createElement('p');
  greeting.className = 'winter-greeting';
  stage.querySelector('.hero-copy').prepend(greeting);

  const landscape = document.createElement('div');
  landscape.className = 'winter-shore';
  landscape.setAttribute('aria-hidden', 'true');
  const snow = document.createElement('div');
  snow.className = 'winter-snow';
  snow.setAttribute('aria-hidden', 'true');
  stage.append(landscape, snow);
  const pause = document.createElement('button');
  pause.className = 'winter-pause';
  pause.type = 'button';
  pause.textContent = 'Pause snow';
  pause.addEventListener('click', () => {
    const paused = snow.classList.toggle('paused');
    pause.textContent = paused ? 'Resume snow' : 'Pause snow';
  });
  stage.append(pause);
  document.documentElement.classList.add('winter');
  const hero = stage.closest('.hero');
  const copy = stage.querySelector('.hero-copy');
  const layout = new ResizeObserver(() => {
    hero.classList.toggle('needs-room', copy.offsetHeight > window.innerHeight);
  });
  layout.observe(copy);
  layout.observe(stage);
  let timer;
  function sync() {
    clearTimeout(timer);
    const now = Date.now();
    if (now >= end || now < start) {
      layout.disconnect();
      hero.classList.remove('needs-room');
      document.documentElement.classList.remove('winter');
      [landscape, snow, pause, greeting, style].forEach(el => el.remove());
      window.removeEventListener('pageshow', sync);
      document.removeEventListener('visibilitychange', sync);
      return;
    }
    const january = now >= newYear;
    greeting.textContent = january ? 'Happy New Year from Vermont' : 'Happy holidays from Vermont';
    timer = setTimeout(sync, Math.min(86400000, (january ? end : newYear) - now));
  }
  sync();
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', sync);
})();
