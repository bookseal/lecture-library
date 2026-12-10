// Stored separately per lecture so a reader can keep several books open.
(() => {
  const prefix = 'youtube-reading:progress:v1:';
  const read = slug => {
    try {
      const entry = JSON.parse(localStorage.getItem(prefix + slug));
      return entry && typeof entry === 'object' ? entry : {};
    } catch { return {}; }
  };
  const cards = [...document.querySelectorAll('a.book')];
  function slugOf(url) {
    const path = new URL(url,location.href).pathname;
    const episode = path.match(/\/episodes\/\d+-([^/]+)(?:\/|$)/);
    return episode ? episode[1] : path.split('/').pop().replace(/\.html$/, '');
  }
  if (cards.length) {
    const recent = document.createElement('p');
    document.querySelector('#catalog').after(recent);
    function refresh() {
      let last = null;
      for (const card of cards) {
        const entry = read(slugOf(card.href));
        let status = card.querySelector('.reading-status');
        if (!status) {
          status = document.createElement('p');
          status.className = 'meta reading-status';
          status.id = 'progress-' + slugOf(card.href);
          card.querySelector('h3').parentElement.append(status);
          card.setAttribute('aria-describedby',status.id);
        }
        const count = Object.keys(entry.answers || {}).length;
        status.textContent = !entry.updated ? '아직 안 읽음' :
          [entry.done ? '완독' : '읽는 중', entry.chapter ? '마지막 위치 ' + entry.chapter + '장' : '도입부',
           '최대 도달 ' + (entry.furthest ?? entry.percent ?? 0) + '%', count ? '푼 퀴즈 ' + count + '개' : ''].filter(Boolean).join(' · ');
        if (entry.updated && !entry.done && (!last || entry.updated > last.time))
          last = {time:entry.updated, card};
      }
      recent.replaceChildren();
      recent.hidden = !last;
      if (last) {
        const link = document.createElement('a');
        link.href = last.card.href;
        link.textContent = '이어 읽기 · ' + last.card.querySelector('.episode-number').textContent + ' · ' + last.card.querySelector('h3').textContent;
        recent.append(link);
      }
    }
    refresh();
    addEventListener('pageshow', refresh);
    addEventListener('storage', refresh);
    return;
  }

  const main = document.querySelector('main');
  if (!main || !document.querySelector('.sidebar-title')) return;
  const slug = slugOf(location.href);
  let storageOK = true;
  const status = document.createElement('p');
  status.className = 'reading-record';
  const finish = document.createElement('button');
  finish.type = 'button';
  finish.className = 'reading-complete';
  function update(change) {
    const entry = read(slug);
    Object.assign(entry, change(entry), {updated:Date.now()});
    try { localStorage.setItem(prefix + slug, JSON.stringify(entry)); }
    catch { storageOK = false; }
    status.textContent = storageOK ? (entry.done ? '완독 · ' : '') + '이 브라우저에 읽던 위치와 퀴즈 선택을 저장합니다.' : '이 브라우저에서 읽기 기록을 저장할 수 없습니다.';
    finish.textContent = entry.done ? '완독 취소' : '이 편을 다 읽었어요';
    finish.setAttribute('aria-pressed', String(!!entry.done));
  }
  main.querySelector('.hero small').after(status);
  main.append(finish);
  finish.onclick = () => update(entry => ({done:!entry.done}));

  const saved = read(slug);
  for (const quiz of main.querySelectorAll('.quiz')) {
    const id = quiz.querySelector('h3[id]')?.id;
    if (!id) continue;
    const options = [...quiz.querySelectorAll('.options button')];
    options.find(b => b.textContent.trim() === saved.answers?.[id])?.click();
    for (const button of options) button.addEventListener('click', () =>
      update(entry => ({answers:{...entry.answers,[id]:button.textContent.trim()}})));
  }

  const anchors = [...main.querySelectorAll('section[id],section h3[id]')];
  const topMargin = () => {
    const nav = document.querySelector('#contents');
    return matchMedia('(max-width:820px)').matches && nav ? Math.max(12,nav.getBoundingClientRect().bottom + 8) : 40;
  };
  const top = element => element.getBoundingClientRect().top + scrollY;
  const end = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  function checkpoint() {
    const y = scrollY + topMargin();
    let lo = 0, hi = anchors.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (top(anchors[mid]) <= y) lo = mid + 1;
      else hi = mid;
    }
    const anchor = anchors[lo-1], start = anchor ? top(anchor) : 0;
    const next = anchors[lo] ? top(anchors[lo]) : document.documentElement.scrollHeight;
    const percent = Math.min(100, Math.max(0,Math.round(scrollY/end()*100)));
    update(entry => ({
      anchor:anchor?.id || '', chapter:Number(anchor?.closest('section[id]')?.id.slice(1)) || 0,
      fraction:Math.min(1,Math.max(0,(y-start)/Math.max(1,next-start))),
      atStart:scrollY < 2, percent, furthest:Math.max(entry.furthest || entry.percent || 0, percent)
    }));
  }
  // An explicit chapter link takes priority. Back/forward keeps browser history's position.
  const historyVisit = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  let userMoved = false, dirty = false, timer;
  for (const event of ['wheel','pointerdown','keydown','touchstart'])
    addEventListener(event, () => {userMoved = true}, {passive:true,once:true});
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!location.hash && !historyVisit && !userMoved && !saved.atStart && Number.isFinite(saved.fraction)) {
      const index = anchors.findIndex(a => a.id === saved.anchor);
      if (!saved.anchor || index >= 0) {
        const start = index < 0 ? 0 : top(anchors[index]);
        const next = anchors[index+1] ? top(anchors[index+1]) : document.documentElement.scrollHeight;
        scrollTo({top:start + Math.max(0,Math.min(1,saved.fraction))*(next-start) - topMargin(),behavior:'instant'});
      }
    }
    update(() => ({}));
    const flush = () => { clearTimeout(timer); if (dirty) { dirty = false; checkpoint(); } };
    addEventListener('scroll', () => {dirty=true; clearTimeout(timer); timer=setTimeout(flush,220)}, {passive:true});
    addEventListener('pagehide',flush);
    document.addEventListener('visibilitychange',()=>{if(document.hidden) flush()});
    if (location.hash || !saved.updated) checkpoint();
  }));
})();
