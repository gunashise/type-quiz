const types = ['ノーマル','ほのお','みず','でんき','くさ','こおり','かくとう','どく','じめん','ひこう','エスパー','むし','いわ','ゴースト','ドラゴン','あく','はがね','フェアリー'];
const typeColors = ['#e1dfd4','#ffc3a3','#b8d5ff','#ffe276','#bce5a4','#bcebea','#ffb5a9','#e1bce9','#eed09b','#d4caff','#ffc0d6','#d4e497','#e3d29b','#c9b9e6','#c5baff','#d3bcb0','#d2d3e3','#f5c5e1'];

let questions = [], index = 0, score = 0, locked = false, selected = [null, null], results = [];
const tray = document.querySelector('#typegrid');
const root = document.querySelector('#quiz');
const trayHome = tray.parentElement;
const mobileLayout = window.matchMedia('(max-width:720px)');
function placeTray() {
  const play = root.querySelector('.play');
  if (mobileLayout.matches && play) play.querySelector('.dropzone').before(tray);
  else trayHome.append(tray);
}
mobileLayout.addEventListener('change', placeTray);
const supabaseUrl = (window.SUPABASE_URL || '').replace(/\/$/, '');
const supabaseKey = window.SUPABASE_ANON_KEY || '';
function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function updateSelection() {
  tray.querySelectorAll('button').forEach(button => {
    const active = selected.includes(button.dataset.type);
    button.classList.toggle('is-selected', active);
    button.setAttribute('aria-pressed', String(active));
  });
  root.querySelectorAll('.slot').forEach((slot, i) => {
    slot.textContent = selected[i] || (i === 0 ? 'タイプを選択' : '2つめ（任意）');
    slot.classList.toggle('filled', Boolean(selected[i]));
    slot.style.setProperty('--slot-color', typeColors[types.indexOf(selected[i])] || '#faf9f5');
    slot.setAttribute('aria-label', selected[i] ? `${selected[i]}を解除` : `解答欄${i + 1}`);
    slot.disabled = locked;
    slot.draggable = !locked && Boolean(selected[i]);
  });
  const check = root.querySelector('#check');
  if (check) check.disabled = locked || !selected.some(Boolean);
  if (!locked) root.querySelector('#feedback').textContent = `${selected.filter(Boolean).length} / 2 タイプ選択中`;
}
function toggle(type) {
  if (locked || !types.includes(type)) return;
  const current = selected.indexOf(type);
  if (current !== -1) selected[current] = null;
  else {
    const empty = selected.indexOf(null);
    if (empty !== -1) selected[empty] = type;
    else return;
  }
  updateSelection();
}
function readPayload(event) {
  try { return JSON.parse(event.dataTransfer.getData('application/x-quiz-type')); }
  catch { return null; }
}
function dropType(payload, target) {
  if (locked || !payload || !types.includes(payload.value)) return;
  const source = payload.source;
  if (target === 'tray') {
    if (source === 'slot' && selected[payload.valueIndex] === payload.value) selected[payload.valueIndex] = null;
  } else if (target === 0 || target === 1) {
    const previous = selected.indexOf(payload.value);
    if (previous === target) return;
    if (previous !== -1) [selected[previous], selected[target]] = [selected[target], selected[previous]];
    else {
      if (source === 'slot' && payload.valueIndex !== target && selected[payload.valueIndex] === null) {
        selected[payload.valueIndex] = selected[target];
      }
      selected[target] = payload.value;
    }
  }
  updateSelection();
}
function releaseOutsideSlot(payload, element, x, y) {
  if (!payload || payload.source !== 'slot') return;
  const rect = element.getBoundingClientRect();
  if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return;
  if (selected[payload.valueIndex] === payload.value) {
    selected[payload.valueIndex] = null;
    updateSelection();
  }
}
function bindDrag(element, getPayload, getTarget) {
  let nativePayload = null;
  element.addEventListener('dragstart', event => {
    const payload = getPayload();
    if (locked || !payload) { event.preventDefault(); return; }
    nativePayload = payload;
    event.dataTransfer.setData('application/x-quiz-type', JSON.stringify(payload));
    event.dataTransfer.effectAllowed = 'move';
  });
  element.addEventListener('dragleave', event => {
    if (nativePayload?.source === 'slot') {
      releaseOutsideSlot(nativePayload, element, event.clientX, event.clientY);
    }
  });
  element.addEventListener('dragend', () => { nativePayload = null; });
  element.addEventListener('dragover', event => {
    if (!locked) { event.preventDefault(); element.classList.add('over'); }
  });
  element.addEventListener('dragleave', () => element.classList.remove('over'));
  element.addEventListener('drop', event => {
    event.preventDefault();
    element.classList.remove('over');
    dropType(readPayload(event), getTarget());
  });
  // Touch devices also support dragging with a finger.
  let touch = null;
  element.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || locked) return;
    const payload = getPayload();
    if (payload) {
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY, payload, moved: false };
      element.setPointerCapture(event.pointerId);
    }
  });
  element.addEventListener('pointermove', event => {
    if (!touch || touch.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 10) touch.moved = true;
    if (touch.moved) releaseOutsideSlot(touch.payload, element, event.clientX, event.clientY);
  });
  element.addEventListener('pointerup', event => {
    if (!touch || touch.id !== event.pointerId) return;
    if (touch.moved) {
      const target = document.elementFromPoint(event.clientX, event.clientY);
      const slot = target?.closest('.slot');
      if (slot && root.contains(slot)) dropType(touch.payload, Number(slot.dataset.slot));
      else if (target && tray.contains(target)) dropType(touch.payload, 'tray');
      element.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); }, { capture: true, once: true });
    }
    touch = null;
  });
  element.addEventListener('pointercancel', () => { touch = null; });
}
types.forEach((type, index) => {
  const button = document.createElement('button');
  button.className = 'typepick';
  button.style.setProperty('--type-color', typeColors[index]);
  button.textContent = type;
  button.dataset.type = type;
  button.draggable = true;
  button.setAttribute('aria-pressed', 'false');
  button.onclick = () => toggle(type);
  bindDrag(button, () => ({ source: 'tray', value: type }), () => 'tray');
  tray.append(button);
});
let preferredLimit = '10';
try {
  const saved = localStorage.getItem('quiz-question-limit');
  if (['10','30','50','max'].includes(saved)) preferredLimit = saved;
} catch {}
function start() {
  const limit = preferredLimit === 'max' ? 'max' : Number(preferredLimit);
  const pool = extraBank.filter(entry => entry[3] === true);
  questions = shuffle(pool).slice(0, limit === "max" ? pool.length : limit);
  index = 0;
  score = 0;
  results = [];
  render();
}
function render(fromNext = false) {
  trayHome.append(tray);
  if (index === questions.length) {
    root.innerHTML = `<div class="end"><h2>結果</h2><p>${questions.length}問中 <b>${score}問</b> 正解！</p><div class="result-list"></div><button id="again">もう一度あそぶ</button></div>`;
    const list = root.querySelector('.result-list');
    results.forEach((result, i) => {
      const card = document.createElement('section');
      card.className = 'result-card';
      card.innerHTML = `<h3>${i + 1}問目　${result.name}</h3><p class="result-answer">${result.skipped ? '<span class="skipped">スキップ</span>' : result.hit ? '<span class="correct-mark" aria-label="正解">○</span>' : '<span class="incorrect-mark" aria-label="不正解">×</span>'} <span>${result.selected?.join('・') || '未解答'}</span></p>`;
      if (result.hit) {
        const details = document.createElement('details');
        details.className = 'result-episodes';
        details.innerHTML = '<summary>エピソード投稿・閲覧</summary>';
        const panel = document.createElement('section');
        panel.className = 'episode-box';
        details.append(panel);
        card.append(details);
        details.addEventListener('toggle', () => {
          if (details.open && !panel.dataset.loaded) {
            panel.dataset.loaded = 'true';
            mountEpisodes(panel, result.name, result);
          }
        });
      }
      list.append(card);
    });
    root.querySelector('#again').onclick = start;
    return;
  }
  locked = false;
  selected = [null, null];
  const [name, answer] = questions[index];
  root.innerHTML = `<div class="quizhead"><div class="qcount">QUESTION <b>${String(index + 1).padStart(2,'0')}</b> / ${questions.length}</div><div class="score">${score}問正解</div></div>
    <div class="progress"><i style="width:${index / questions.length * 100}%"></i></div>
    <div class="play"><div class="question-name">${name}</div><h2 class="question">このポケモンのタイプは？</h2>
    <div class="dropzone">${[0,1].map(i => `<button class="slot" data-slot="${i}"></button>`).join('')}</div>
    <div class="feedback" id="feedback" aria-live="polite"></div>
    <button class="check" id="check" disabled>このタイプで解答</button>
    <button class="next" id="next" hidden>${index === questions.length - 1 ? '結果を見る' : 'つぎの問題へ'}</button>
    <section class="episode-box" id="episode-box" hidden></section>
    <button class="skip" id="skip">スキップ</button></div>`;
  placeTray();
  root.querySelectorAll('.slot').forEach((slot, i) => {
    slot.onclick = () => { if (selected[i]) toggle(selected[i]); };
    bindDrag(slot, () => selected[i] ? { source: 'slot', value: selected[i], valueIndex: i } : null, () => i);
  });
  root.querySelector('#check').onclick = () => {
    if (locked || !selected.some(Boolean)) return;
    locked = true;
    root.querySelector('#skip').hidden = true;
    const answerTypes = selected.filter(Boolean);
    const hit = answerTypes.length === answer.length && answer.every(t => answerTypes.includes(t));
    if (hit) score++;
    void recordAnswer(name, answerTypes, hit);
    const result = { name, selected: selected.filter(Boolean), hit, posted: false, posting: false, updates: new EventTarget() };
    results.push(result);
    const feedback = root.querySelector('#feedback');
    feedback.className = 'feedback ' + (hit ? 'good' : 'bad');
    feedback.textContent = hit ? 'せいかい！' : '不正解';
    root.querySelector('.score').textContent = `${score}問正解`;
    root.querySelector('.progress i').style.width = `${(index + 1) / questions.length * 100}%`;
    root.querySelector('#next').hidden = false;
    if (hit) {
      const panel = root.querySelector('#episode-box');
      panel.hidden = false;
      mountEpisodes(panel, name, result);
    }
    updateSelection();
  };
  const skipButton = root.querySelector('#skip');
  if (fromNext) {
    skipButton.disabled = true;
    setTimeout(() => { skipButton.disabled = false; }, 800);
  }
  skipButton.onclick = () => {
    if (locked || skipButton.disabled) return;
    results.push({ name, hit: false, skipped: true });
    index++;
    render();
  };
  root.querySelector('#next').onclick = () => { index++; render(true); };
  updateSelection();
}
// 解答時に集計用の記録を送信します。スキップは集計に含めません。
async function recordAnswer(name, answerTypes, hit) {
  if (!supabaseUrl || !supabaseKey) return;
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/pokemon_quiz_answers`, {
      method: 'POST',
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ pokemon: name, selected_types: [...answerTypes].sort(), is_correct: hit })
    });
    if (!response.ok) console.warn('解答記録を保存できませんでした');
  } catch {
    console.warn('解答記録を保存できませんでした');
  }
}
function mountEpisodes(panel, name, result) {
  panel.innerHTML = `<h3>${name}のエピソード</h3><p class="episode-note">投稿は公開され、ほかの人にも表示されます。個人情報は書かないでください。</p><form class="episode-form"><input name="author" maxlength="24" placeholder="投稿者名（任意）" aria-label="投稿者名"><textarea name="body" maxlength="240" placeholder="タイプに関する思い出や小ネタを投稿" aria-label="${name}のエピソード" required></textarea><button type="submit">投稿</button></form><p class="episode-status" aria-live="polite"></p><div class="episode-list"></div>`;
  const form = panel.querySelector('form');
  const status = panel.querySelector('.episode-status');
  function syncPostingState() {
    form.hidden = result.posted || result.posting;
    if (result.posted) status.textContent = 'この正解では投稿済みです';
    else if (result.posting) status.textContent = '投稿処理中です';
    else if (status.textContent === '投稿処理中です') status.textContent = '';
  }
  result.updates.addEventListener('change', syncPostingState);
  syncPostingState();
  form.onsubmit = async event => {
    event.preventDefault();
    if (!result.hit || result.posted || result.posting) return;
    const body = form.elements.body.value.trim();
    const author = form.elements.author.value.trim() || '名無し';
    if (!body) return;
    if (!supabaseUrl || !supabaseKey) {
      status.textContent = '共有投稿の接続設定がまだありません';
      return;
    }
    const button = form.querySelector('button');
    button.disabled = true;
    result.posting = true;
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/pokemon_episodes`, {
        method: 'POST',
        headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ pokemon: name, body, author })
      });
      if (!response.ok) throw new Error('投稿できませんでした');
      result.posted = true;
      form.hidden = true;
      form.elements.body.value = '';
      status.textContent = '投稿しました';
      await renderEpisodes(name, panel.querySelector('.episode-list'));
    } catch {
      status.textContent = '投稿できませんでした。接続設定を確認してください';
    } finally {
      result.posting = false;
      result.updates.dispatchEvent(new Event('change'));
      button.disabled = false;
    }
  };
  renderEpisodes(name, panel.querySelector('.episode-list'));
}
async function renderEpisodes(name, list) {
  if (!list) return;
  list.replaceChildren();
  if (!supabaseUrl || !supabaseKey) {
    const empty = document.createElement('p');
    empty.className = 'episode-empty';
    empty.textContent = '共有投稿の接続設定後に、みんなの投稿が表示されます';
    list.append(empty);
    return;
  }
  try {
    const query = new URLSearchParams({
      select: 'id,pokemon,body,author,created_at',
      pokemon: `eq.${name}`,
      order: 'created_at.desc',
      limit: '20'
    });
    const response = await fetch(`${supabaseUrl}/rest/v1/pokemon_episodes?${query}`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` }
    });
    if (!response.ok) throw new Error('投稿を読み込めませんでした');
    const posts = await response.json();
    list.replaceChildren();
    if (!posts.length) {
      const empty = document.createElement('p');
      empty.className = 'episode-empty';
      empty.textContent = 'まだ投稿はありません';
      list.append(empty);
      return;
    }
    for (const post of posts) {
      const item = document.createElement('div');
      item.className = 'episode-item';
      const body = document.createElement('p');
      body.className = 'episode-body';
      body.textContent = post.body;
      const author = document.createElement('span');
      author.className = 'episode-author';
      author.textContent = `by ${post.author || '名無し'}`;
      item.append(body, author);
      list.append(item);
    }
  } catch {
    const empty = document.createElement('p');
    empty.className = 'episode-empty';
    empty.textContent = '投稿を読み込めませんでした';
    list.append(empty);
  }
}
const settingsDialog = document.querySelector('#settings-dialog');
const limitSelect = document.querySelector('#question-limit');
document.querySelector('#settings-open').onclick = () => {
  limitSelect.value = preferredLimit;
  const total = extraBank.filter(entry => entry[3] === true).length;
  for (const option of limitSelect.options) {
    option.disabled = option.value !== 'max' && Number(option.value) > total;
  }
  settingsDialog.showModal();
};
document.querySelector('#settings-cancel').onclick = () => settingsDialog.close();
document.querySelector('#settings-form').onsubmit = event => {
  event.preventDefault();
  preferredLimit = limitSelect.value;
  try { localStorage.setItem('quiz-question-limit', preferredLimit); } catch {}
  settingsDialog.close();
};
start();
