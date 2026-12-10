// The 12 pretraining chapters and 10 finetuning chapters previously had separate records.
(() => {
  const prefix = 'youtube-reading:progress:v1:';
  const mergedKey = prefix + 'llm-pretraining';
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)) || {}; }
    catch { return {}; }
  }
  const first = read(mergedKey);
  if (first.mergedParts === 2) return;
  const second = read(prefix + 'korean-model-finetuning');
  const shiftAnchor = id => String(id || '').replace(/^c(\d+)(?=-|$)/, (_, n) => 'c' + (12 + Number(n)));
  const secondIsLatest = (second.updated || 0) > (first.updated || 0);
  const latest = secondIsLatest ? second : first;
  const merged = {...latest, mergedParts:2};
  if (first.updated || second.updated) {
    const scale = (percent, offset, size) => Math.round((offset + size * (percent || 0) / 100) / 22 * 100);
    const reached = entry => entry.done ? 100 : Math.max(entry.percent || 0, entry.furthest || 0);
    merged.furthest = Math.max(scale(reached(first), 0, 12), second.updated ? scale(reached(second), 12, 10) : 0);
    merged.percent = secondIsLatest ? scale(second.percent, 12, 10) : scale(first.percent, 0, 12);
    merged.answers = {...first.answers};
    for (const [id, answer] of Object.entries(second.answers || {})) merged.answers[shiftAnchor(id)] = answer;
    merged.done = Boolean(first.done && second.done);
    if (secondIsLatest) {
      merged.chapter = Number(second.chapter || 1) + 12;
      merged.anchor = shiftAnchor(second.anchor) || 'c' + merged.chapter;
      merged.fraction = second.atStart ? 0 : second.fraction || 0;
      merged.atStart = false;
    }
  }
  // A single write makes a retry safe and leaves the original second record available.
  try { localStorage.setItem(mergedKey, JSON.stringify(merged)); } catch {}
})();
