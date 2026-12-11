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
  if (cards.length) {
    const recent = document.createElement('section');
    recent.className = 'resume-reading';
    recent.setAttribute('aria-labelledby', 'resume-reading-title');
    recent.innerHTML = '<h2 id="resume-reading-title">이어 읽기</h2><ul></ul>';
    document.querySelector('header').after(recent);
    function refresh() {
      const entries = [];
      for (const card of cards) {
        const entry = read(card.dataset.readingSlug);
        let status = card.querySelector('.reading-status');
        if (!status) {
          status = document.createElement('p');
          status.className = 'meta reading-status';
          status.id = 'progress-' + card.dataset.readingSlug;
          card.querySelector('h3').parentElement.append(status);
          card.setAttribute('aria-describedby',status.id);
        }
        const quizGate = card.dataset.readingQuizGate === 'true' || card.dataset.readingSlug === 'quantum-mechanics';
        const legacyTopicIds = entry.quizVersion !== 2;
        const visibleCorrect = Object.keys(entry.correctQuizzes || {}).filter(id => !(quizGate && legacyTopicIds && id.startsWith('topic-quiz-')));
        const completedCount = quizGate && legacyTopicIds ? visibleCorrect.length : entry.completedCount;
        const quizTotal = quizGate ? Number(card.dataset.readingQuizTotal || entry.quizTotal || 0) : entry.quizTotal;
        const done = quizGate && legacyTopicIds ? completedCount >= quizTotal : entry.done;
        const hasProgress = quizGate ? entry.mode === 'quiz' && (completedCount > 0 || entry.quizVersion === 2) : Boolean(entry.updated);
        const chapterLabel = entry.chapter ? entry.chapter + '장' : '도입부';
        const position = entry.anchorText
          ? (entry.anchorText.startsWith(chapterLabel) ? entry.anchorText : chapterLabel + ' · ' + entry.anchorText)
          : chapterLabel;
        status.textContent = hasProgress
          ? '마지막으로 읽은 날 ' + new Date(entry.updated).toLocaleDateString('ko-KR') +
            ' · ' + (done ? '완독' : quizGate
              ? `${completedCount}/${quizTotal}개 소주제 퀴즈 통과 · ${position}`
              : position + '까지 읽음')
          : '아직 안 읽음';
        if (hasProgress && !done) entries.push({time:entry.updated, card, entry, position, quizGate, completedCount, quizTotal, legacyTopicIds});
      }
      const list = recent.querySelector('ul');
      list.replaceChildren(...entries.sort((a,b) => b.time-a.time).map(({time,card,entry,position,quizGate,completedCount,quizTotal,legacyTopicIds}) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const anchor = quizGate && legacyTopicIds && entry.anchor?.startsWith('topic-quiz-') ? '' : entry.anchor;
        link.href = card.href + (anchor ? '#' + encodeURIComponent(anchor) : '');
        link.textContent = card.querySelector('h3').textContent;
        const meta = document.createElement('p');
        meta.className = 'meta';
        meta.textContent = card.querySelector('.episode-number').textContent + ' · ' +
          (quizGate ? `${completedCount}/${quizTotal}개 소주제 퀴즈 통과 · ` : position + '까지 읽음 · ') +
          '마지막 저장 ' + new Date(time).toLocaleString('ko-KR');
        item.append(link, meta);
        return item;
      }));
      recent.hidden = entries.length === 0;
    }
    refresh();
    addEventListener('pageshow', refresh);
    addEventListener('storage', refresh);
    return;
  }

  const main = document.querySelector('main');
  if (!main || !document.querySelector('.sidebar-title')) return;
  const slug = document.documentElement.dataset.readingSlug;
  const quizGate = slug === 'quantum-mechanics' || Boolean(main.querySelector('.topic-quiz'));
  let storageOK = true;
  const status = document.createElement('p');
  status.className = 'reading-record';
  let quizMeter, quizFill, quizCount;
  function renderQuizProgress(entry=read(slug)) {
    if (!quizMeter) return;
    const completed = Math.min(quizTotal, Math.max(0, Number(entry.completedCount) || 0));
    quizMeter.setAttribute('aria-valuenow', String(completed));
    quizMeter.setAttribute('aria-valuemax', String(quizTotal));
    quizMeter.setAttribute('aria-valuetext', `${quizTotal}개 중 ${completed}개 정답`);
    quizFill.style.transform = `scaleX(${completed / Math.max(1, quizTotal)})`;
    quizCount.textContent = `${completed}/${quizTotal}`;
  }
  const finish = document.createElement('button');
  finish.type = 'button';
  finish.className = 'reading-complete';
  function update(change, {touch=true}={}) {
    const entry = read(slug);
    Object.assign(entry, change(entry), touch ? {updated:Date.now()} : {});
    try { localStorage.setItem(prefix + slug, JSON.stringify(entry)); }
    catch { storageOK = false; }
    status.textContent = storageOK
      ? (quizGate ? `${entry.completedCount || 0}/${entry.quizTotal || quizTotal}개 소주제 퀴즈를 맞히면 읽은 구간으로 기록합니다.` : (entry.done ? '완독 · ' : '') + '이 브라우저에 읽던 위치와 퀴즈 선택을 저장합니다.')
      : '이 브라우저에서 읽기 기록을 저장할 수 없습니다.';
    renderQuizProgress(entry);
    finish.textContent = entry.done ? '완독 취소' : '이 편을 다 읽었어요';
    finish.setAttribute('aria-pressed', String(!!entry.done));
  }
  main.querySelector('.hero small').after(status);
  if (!quizGate) {
    main.append(finish);
    finish.onclick = () => update(entry => ({done:!entry.done}));
  }

  const quizTotal = main.querySelectorAll('section[id^="c"] .quiz').length;
  if (quizGate) {
    document.body.classList.add('reading-quiz-enabled');
    const progress = document.createElement('div');
    progress.className = 'reading-quiz-progress';
    progress.innerHTML = '<div class="reading-quiz-progress__track" role="progressbar" aria-label="맞힌 퀴즈" aria-valuemin="0"><span></span></div><output class="reading-quiz-progress__count" aria-live="polite"></output>';
    document.body.append(progress);
    quizMeter = progress.querySelector('[role="progressbar"]');
    quizFill = progress.querySelector('.reading-quiz-progress__track span');
    quizCount = progress.querySelector('output');
  }
  const saved = read(slug);
  const answers = {...(saved.answers || {})};
  const correctQuizzes = {...(saved.correctQuizzes || {})};
  if (quizGate && saved.quizVersion !== 2) {
    for (const id of Object.keys(answers)) if (id.startsWith('topic-quiz-')) delete answers[id];
    for (const id of Object.keys(correctQuizzes)) if (id.startsWith('topic-quiz-')) delete correctQuizzes[id];
  }
  if (quizGate) for (const quiz of main.querySelectorAll('.quiz')) {
    const id = quiz.querySelector('h3[id],h4[id]')?.id;
    const answer = answers[id];
    if (answer && [...quiz.querySelectorAll('.options button')].some(button =>
      button.dataset.right === '1' && button.textContent.trim() === answer)) correctQuizzes[id] = true;
  }
  const savedCount = Object.keys(correctQuizzes).length;
  renderQuizProgress({completedCount:savedCount});
  if (quizGate && (saved.mode === 'quiz' || savedCount) &&
      (saved.mode !== 'quiz' || saved.quizVersion !== 2 || saved.quizTotal !== quizTotal || saved.completedCount !== savedCount ||
       saved.done !== (savedCount >= quizTotal) || savedCount !== Object.keys(saved.correctQuizzes || {}).length))
    update(entry => ({mode:'quiz', quizVersion:2, answers, correctQuizzes, quizTotal, completedCount:savedCount, done:savedCount >= quizTotal,
      ...(entry.anchor?.startsWith('topic-quiz-') ? {anchor:'', anchorText:'', anchorTag:'', chapter:0} : {})}), {touch:false});
  for (const quiz of main.querySelectorAll('.quiz')) {
    const id = quiz.querySelector('h3[id],h4[id]')?.id;
    if (!id) continue;
    const options = [...quiz.querySelectorAll('.options button')];
    options.find(b => b.textContent.trim() === answers[id])?.click();
    for (const button of options) button.addEventListener('click', () => update(entry => {
      const answers = {...entry.answers,[id]:button.textContent.trim()};
      if (!quizGate || button.dataset.right !== '1') return {answers};
      const section = quiz.closest('section[id]');
      const topicHeading = quiz.dataset.topicAnchor ? document.getElementById(quiz.dataset.topicAnchor) : null;
      const chapterTitle = topicHeading?.textContent.trim() || section?.querySelector('h2')?.textContent.trim() || '';
      const correctQuizzes = {...entry.correctQuizzes,[id]:true};
      const completedCount = Object.keys(correctQuizzes).length;
      const percent = Math.round(completedCount / Math.max(1,quizTotal) * 100);
      return {
        answers, correctQuizzes, mode:'quiz', quizVersion:2, completedCount, quizTotal,
        chapter:Number(section?.id.match(/\d+/)?.[0]) || 0,
        anchor:id, anchorText:chapterTitle, anchorTag:topicHeading?.tagName.toLowerCase() || 'h3', fraction:0,
        lastPosition:{anchor:topicHeading?.id || id, anchorText:chapterTitle, fraction:0},
        percent, furthest:Math.max(entry.furthest || 0,percent), done:completedCount >= quizTotal
      };
    }, {touch:!quizGate || button.dataset.right === '1'}));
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
    const heading = anchor?.matches('section') ? anchor.querySelector('h2,h3') : anchor;
    const percent = Math.min(100, Math.max(0,Math.round(scrollY/end()*100)));
    if (quizGate) {
      const entry = read(slug);
      try {
        localStorage.setItem(prefix + slug, JSON.stringify({...entry,lastPosition:{
          anchor:anchor?.id || '', anchorText:heading?.textContent.trim().replace(/\s+/g,' ') || '',
          fraction:Math.min(1,Math.max(0,(y-start)/Math.max(1,next-start)))
        }}));
      } catch { storageOK = false; }
      return;
    }
    update(entry => ({
      anchor:anchor?.id || '', anchorText:heading?.textContent.trim().replace(/\s+/g,' ') || '',
      anchorTag:heading?.tagName.toLowerCase() || '',
      chapter:Number(anchor?.closest('section[id]')?.id.match(/\d+/)?.[0]) || 0,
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
    const resume = quizGate ? saved.lastPosition : saved;
    if (!location.hash && !historyVisit && !userMoved && resume && Number.isFinite(resume.fraction)) {
      const index = anchors.findIndex(a => a.id === resume.anchor);
      if (!resume.anchor || index >= 0) {
        const start = index < 0 ? 0 : top(anchors[index]);
        const next = anchors[index+1] ? top(anchors[index+1]) : document.documentElement.scrollHeight;
        scrollTo({top:start + Math.max(0,Math.min(1,resume.fraction))*(next-start) - topMargin(),behavior:'instant'});
      }
    }
    update(() => ({}), {touch:!quizGate});
    const flush = () => { clearTimeout(timer); if (dirty) { dirty = false; checkpoint(); } };
    addEventListener('scroll', () => {dirty=true; clearTimeout(timer); timer=setTimeout(flush,220)}, {passive:true});
    addEventListener('pagehide',flush);
    document.addEventListener('visibilitychange',()=>{if(document.hidden) flush()});
    if (location.hash || !saved.updated) checkpoint();
  }));
})();
