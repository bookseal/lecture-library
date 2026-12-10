// Only fetch and play clips a reader can see. The source video stays clickable.
(() => {
  const clips = [...document.querySelectorAll('video[data-preview]')];
  const preferences = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const buttons = document.querySelectorAll('.preview-toggle');
  let paused = preferences.matches;
  function update() {
    document.documentElement.dataset.previewPaused = String(paused || document.hidden);
    for (const clip of clips) {
      if (paused || document.hidden || !visible.has(clip)) {
        clip.pause();
        continue;
      }
      if (!clip.getAttribute('src')) clip.src = clip.dataset.preview;
      if (clip.paused) clip.play().catch(() => {});
    }
    for (const button of buttons) {
      button.textContent = paused ? '미리보기 재생' : '미리보기 멈춤';
      button.setAttribute('aria-pressed',String(!paused));
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    update();
  },{threshold:0.1});
  clips.forEach(clip => observer.observe(clip));
  buttons.forEach(button => button.onclick = () => {paused=!paused;update()});
  preferences.addEventListener('change',() => {paused=preferences.matches;update()});
  document.addEventListener('visibilitychange',update);
  update();
})();
