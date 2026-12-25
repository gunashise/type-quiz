const types = ['ノーマル','ほのお','みず','でんき','くさ','こおり','かくとう','どく','じめん','ひこう','エスパー','むし','いわ','ゴースト','ドラゴン','あく','はがね','フェアリー'];
const typeColors = ['#e1dfd4','#ffc3a3','#b8d5ff','#ffe276','#bce5a4','#bcebea','#ffb5a9','#e1bce9','#eed09b','#d4caff','#ffc0d6','#d4e497','#e3d29b','#c9b9e6','#c5baff','#d3bcb0','#d2d3e3','#f5c5e1'];

let questions = [], index = 0, score = 0, locked = false, selected = [], results = [];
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
    slot.setAttribute('aria-label', selected[i] ? `${selected[i]}を解除` : `回答欄${i + 1}`);
    slot.disabled = locked;
  });
  const check = root.querySelector('#check');
  if (check) check.disabled = locked || selected.length === 0;
  if (!locked) root.querySelector('#feedback').textContent = `${selected.length} / 2 タイプ選択中`;
}
function toggle(type) {
  if (locked || !types.includes(type)) return;
  if (selected.includes(type)) selected = selected.filter(t => t !== type);
  else if (selected.length < 2) selected.push(type);
  updateSelection();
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
  button.ondragstart = event => event.dataTransfer.setData('text/plain', type);
  tray.append(button);
});
function start() {
  const pool = extraBank;
  const chosen = [];
  for (const [category, count] of [['進化', 4], ['ウルトラビースト', 2], ['パラドックス', 2], ['注目', 2]]) {
    const candidates = shuffle(pool.filter(entry => entry[2] === category && !chosen.includes(entry)));
    chosen.push(...candidates.slice(0, count));
  }
  questions = shuffle(chosen);
  index = 0;
  score = 0;
  results = [];
  render();
}
function render() {
  trayHome.append(tray);
  if (index === questions.length) {
    root.innerHTML = `<div class="end"><h2>結果</h2><p>${questions.length}問中 <b>${score}問</b> 正解！</p><div class="result-list"></div><button id="again">もう一度あそぶ</button></div>`;
    const list = root.querySelector('.result-list');
    results.forEach((result, i) => {
      const card = document.createElement('section');
      card.className = 'result-card';
      card.innerHTML = `<h3>${i + 1}問目　${result.name}</h3><p class="${result.skipped ? 'skipped' : result.hit ? 'good' : 'bad'}">${result.skipped ? 'スキップ' : result.hit ? 'せいかい！' : 'ざんねん！'}</p>`;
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
            mountEpisodes(panel, result.name);
          }
        });
      }
      list.append(card);
    });
    root.querySelector('#again').onclick = start;
    return;
  }
  locked = false;
  selected = [];
  const [name, answer] = questions[index];
  root.innerHTML = `<div class="quizhead"><div class="qcount">QUESTION <b>${String(index + 1).padStart(2,'0')}</b> / 10</div><div class="score">${score}問正解</div></div>
    <div class="progress"><i style="width:${index * 10}%"></i></div>
    <div class="play"><div class="question-name">${name}</div><h2 class="question">このポケモンのタイプは？</h2>
    <div class="dropzone">${[0,1].map(i => `<button class="slot" data-slot="${i}"></button>`).join('')}</div>
    <div class="feedback" id="feedback" aria-live="polite"></div>
    <button class="check" id="check" disabled>このタイプで回答</button>
    <button class="next" id="next" hidden>${index === 9 ? '結果を見る' : 'つぎの問題へ'}</button>
    <section class="episode-box" id="episode-box" hidden></section>
    <button class="skip" id="skip">スキップ</button></div>`;
  placeTray();
  root.querySelectorAll('.slot').forEach((slot, i) => {
    slot.onclick = () => { if (selected[i]) toggle(selected[i]); };
    slot.ondragover = event => { if (!locked) { event.preventDefault(); slot.classList.add('over'); } };
    slot.ondragleave = () => slot.classList.remove('over');
    slot.ondrop = event => {
      event.preventDefault();
      slot.classList.remove('over');
      const type = event.dataTransfer.getData('text/plain');
      if (!selected.includes(type)) toggle(type);
    };
  });
  root.querySelector('#check').onclick = () => {
    if (locked || !selected.length) return;
    locked = true;
    root.querySelector('#skip').hidden = true;
    const hit = selected.length === answer.length && answer.every(t => selected.includes(t));
    if (hit) score++;
    results.push({ name, answer: [...answer], selected: [...selected], hit });
    const feedback = root.querySelector('#feedback');
    feedback.className = 'feedback ' + (hit ? 'good' : 'bad');
    feedback.textContent = hit ? 'せいかい！' : 'ざんねん！';
    root.querySelector('.score').textContent = `${score}問正解`;
    root.querySelector('.progress i').style.width = `${(index + 1) * 10}%`;
    root.querySelector('#next').hidden = false;
    if (hit) {
      const panel = root.querySelector('#episode-box');
      panel.hidden = false;
      mountEpisodes(panel, name);
    }
    updateSelection();
  };
  root.querySelector('#skip').onclick = () => {
    if (locked) return;
    results.push({ name, hit: false, skipped: true });
    index++;
    render();
  };
  root.querySelector('#next').onclick = () => { index++; render(); };
  updateSelection();
}
function mountEpisodes(panel, name) {
  panel.innerHTML = `<h3>${name}のエピソード</h3><p class="episode-note">投稿は公開され、ほかの人にも表示されます。個人情報は書かないでください。</p><form class="episode-form"><input name="author" maxlength="24" placeholder="投稿者名（任意）" aria-label="投稿者名"><textarea name="body" maxlength="240" placeholder="思い出や小ネタを投稿" aria-label="${name}のエピソード" required></textarea><button type="submit">投稿</button></form><p class="episode-status" aria-live="polite"></p><div class="episode-list"></div>`;
  const form = panel.querySelector('form');
  const status = panel.querySelector('.episode-status');
  form.onsubmit = async event => {
    event.preventDefault();
    const body = form.elements.body.value.trim();
    const author = form.elements.author.value.trim() || '名無し';
    if (!body) return;
    if (!supabaseUrl || !supabaseKey) {
      status.textContent = '共有投稿の接続設定がまだありません';
      return;
    }
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/pokemon_episodes`, {
        method: 'POST',
        headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ pokemon: name, body, author })
      });
      if (!response.ok) throw new Error('投稿できませんでした');
      form.elements.body.value = '';
      status.textContent = '投稿しました';
      await renderEpisodes(name, panel.querySelector('.episode-list'));
    } catch {
      status.textContent = '投稿できませんでした。接続設定を確認してください';
    } finally {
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
      item.textContent = `${post.body} by${post.author || '名無し'}`;
      list.append(item);
    }
  } catch {
    const empty = document.createElement('p');
    empty.className = 'episode-empty';
    empty.textContent = '投稿を読み込めませんでした';
    list.append(empty);
  }
}
start();


