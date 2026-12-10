// Each scene sets the actual instruments and displays its matching observation.
export function startTour({stage, steps, show, motion}) {
  const panel = document.getElementById('tour');
  const caption = document.getElementById('tour-caption');
  const toggle = document.getElementById('tour-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let active = true;
  let running = !reduced.matches;
  let visible = false;
  let timer;

  function display() {
    show(steps[index], running);
    caption.textContent = (index + 1) + ' / ' + steps.length + ' · ' + steps[index].caption;
  }
  function schedule() {
    clearTimeout(timer);
    const inView = visible || document.body.classList.contains('world-layout');
    const animate = active && running && inView && !document.hidden;
    motion(active, animate, inView && !document.hidden);
    toggle.textContent = active && running ? '시연 멈춤' : '시연 재생';
    if (animate) timer = setTimeout(() => {
      if (index === steps.length - 1) running = false;
      else { index++; display(); }
      schedule();
    }, 6500);
  }
  function restart() {
    index = 0;
    active = running = true;
    display();
    schedule();
  }
  toggle.onclick = () => {
    if (!active || (!running && index === steps.length - 1)) return restart();
    running = !running;
    schedule();
  };
  document.getElementById('tour-replay').onclick = restart;
  document.getElementById('tour-next').onclick = () => {
    index = active ? (index + 1) % steps.length : 0;
    active = true;
    running = false;
    display();
    schedule();
  };
  function takeOver(event) {
    if (!active || panel.contains(event.target)) return;
    active = running = false;
    caption.textContent = '직접 실험 중 · 시연을 다시 보려면 시연 재생을 누르세요.';
    schedule();
  }
  for (const type of ['click', 'input', 'change']) {
    document.addEventListener(type, event => {
      if (event.target.closest('button, input, select') &&
          !event.target.closest('#full, #focus, #expand, #world-stage, #world-launch')) takeOver(event);
    }, true);
  }
  for (const type of ['pointerdown', 'wheel', 'keydown']) {
    stage.querySelector('canvas')?.parentElement.addEventListener(type, event => {
      if (type === 'keydown' && !['w','a','s','d','q','e','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(event.key)) return;
      if (event.target.tagName === 'CANVAS') takeOver(event);
    }, true);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(stage);
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('labviewchange', schedule);
  reduced.addEventListener('change', () => {
    if (reduced.matches) running = false;
    schedule();
  });
  display();
  schedule();
}
