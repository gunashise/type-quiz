const types = ['ノーマル','ほのお','みず','でんき','くさ','こおり','かくとう','どく','じめん','ひこう','エスパー','むし','いわ','ゴースト','ドラゴン','あく','はがね','フェアリー'];
const typeColors = ['#e1dfd4','#ffc3a3','#b8d5ff','#ffe276','#bce5a4','#bcebea','#ffb5a9','#e1bce9','#eed09b','#d4caff','#ffc0d6','#d4e497','#e3d29b','#c9b9e6','#c5baff','#d3bcb0','#d2d3e3','#f5c5e1'];

// 見た目や名前から別のタイプを想像しやすい例を選んでいます。
const bank = [
  ['リザードン',['ほのお','ひこう'],'ドラゴンのような姿ですが、ひこうタイプです。'],
  ['ギャラドス',['みず','ひこう'],'海にいる姿からみず単独と思われがちですが、ひこうも持ちます。'],
  ['デンリュウ',['でんき'],'ドラゴンの印象がありますが、通常のすがたはでんき単独です。'],
  ['メガデンリュウ',['でんき','ドラゴン'],'メガシンカするとドラゴンタイプが加わります。'],
  ['メガギャラドス',['みず','あく'],'メガシンカするとひこうがあくに変わります。'],
  ['メガリザードンX',['ほのお','ドラゴン'],'通常のすがたと違い、ひこうがドラゴンに変わります。'],
  ['メガリザードンY',['ほのお','ひこう'],'メガリザードンXとはタイプが異なります。'],
  ['ウソッキー',['いわ'],'木のような姿でも、くさではなくいわタイプです。'],
  ['ルリリ',['ノーマル','フェアリー'],'マリルとは異なり、ノーマルとフェアリーです。'],
  ['マリル',['みず','フェアリー'],'ルリリと違い、みずとフェアリーです。'],
  ['スナバァ',['ゴースト','じめん'],'砂の姿からいわを連想しやすいですが、じめんです。'],
  ['フライゴン',['じめん','ドラゴン'],'空を飛ぶ姿でも、ひこうタイプは持ちません。'],
  ['ルギア',['エスパー','ひこう'],'海にすむ伝説のポケモンですが、みずタイプではありません。'],
  ['チルタリス',['ドラゴン','ひこう'],'綿のような姿ですが、通常はドラゴンとひこうです。'],
  ['メガチルタリス',['ドラゴン','フェアリー'],'メガシンカするとひこうがフェアリーに変わります。'],
  ['ハガネール',['はがね','じめん'],'名前にあるはがねに加えて、じめんも持ちます。'],
  ['ロトム',['でんき','ゴースト'],'家電に入っていない通常のすがたです。'],
  ['ウォッシュロトム',['でんき','みず'],'家電の姿によってゴーストが別のタイプに変わります。'],
  ['ロコン（アローラのすがた）',['こおり'],'通常のロコンはほのおですが、アローラではこおりです。'],
  ['キュウコン（アローラのすがた）',['こおり','フェアリー'],'アローラのロコンから進化するとフェアリーも持ちます。'],
  ['サンド（アローラのすがた）',['こおり','はがね'],'通常のサンドはじめんですが、こちらはこおりとはがねです。'],
  ['ウパー（パルデアのすがた）',['どく','じめん'],'通常のウパーのみずとは異なり、どくを持ちます。'],
  ['ゾロア（ヒスイのすがた）',['ノーマル','ゴースト'],'通常のゾロアはあくですが、ヒスイではノーマルとゴーストです。'],
  ['ポニータ（ガラルのすがた）',['エスパー'],'通常のポニータはほのおですが、ガラルではエスパーです。'],
  ['ニャース（ガラルのすがた）',['はがね'],'カントーのニャースはノーマルですが、ガラルでははがねです。'],
  ['ヤドラン（ガラルのすがた）',['どく','エスパー'],'通常のヤドランのみずが、どくに変わっています。'],
  ['ウインディ（ヒスイのすがた）',['ほのお','いわ'],'通常のウインディと違い、いわも持ちます。'],
  ['ナッシー（アローラのすがた）',['くさ','ドラゴン'],'通常のナッシーのエスパーがドラゴンに変わります。'],
  ['サニーゴ（ガラルのすがた）',['ゴースト'],'通常のみず・いわと違い、ゴースト単独です。'],
  ['ミミッキュ',['ゴースト','フェアリー'],'ピカチュウに似ていますが、でんきタイプではありません。'],
  ['オドリドリ（ぱちぱちスタイル）',['でんき','ひこう'],'スタイルごとにひこう以外のタイプが変わります。'],
  ['オドリドリ（まいまいスタイル）',['ゴースト','ひこう'],'まいまいスタイルはゴーストを持ちます。']
];

let questions = [], index = 0, score = 0, locked = false, selected = [];
const tray = document.querySelector('#typegrid');
const root = document.querySelector('#quiz');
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
  const unique = new Map();
  for (const entry of [...bank, ...extraBank]) unique.set(entry[0], entry);
  const pool = [...unique.values()];
  const chosen = [];
  for (const [category, count] of [['進化', 4], ['ウルトラビースト', 2], ['パラドックス', 2], ['注目', 2]]) {
    const candidates = shuffle(pool.filter(entry => entry[3] === category && !chosen.includes(entry)));
    chosen.push(...candidates.slice(0, count));
  }
  questions = shuffle(chosen);
  index = 0;
  score = 0;
  render();
}
function render() {
  if (index === questions.length) {
    root.innerHTML = `<div class="end"><h2>結果</h2><p>10問中 <b>${score}問</b> 正解！</p><button id="again">もう一度あそぶ</button></div>`;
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
    <section class="episode-box" id="episode-box" hidden><h3>${name}のエピソード</h3><p class="episode-note">投稿は公開され、ほかの人にも表示されます。個人情報は書かないでください。</p><form class="episode-form" id="episode-form"><textarea id="episode-text" maxlength="240" placeholder="思い出や小ネタを投稿" aria-label="${name}のエピソード" required></textarea><button type="submit">投稿</button></form><p class="episode-status" id="episode-status" aria-live="polite"></p><div class="episode-list" id="episode-list"></div></section>
    <button class="check" id="check" disabled>このタイプで回答</button><button class="next" id="next" hidden>${index === 9 ? '結果を見る' : 'つぎの問題へ'}</button></div>`;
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
    const hit = selected.length === answer.length && answer.every(t => selected.includes(t));
    if (hit) score++;
    const feedback = root.querySelector('#feedback');
    feedback.className = 'feedback ' + (hit ? 'good' : 'bad');
    feedback.textContent = `${hit ? 'せいかい！' : 'ざんねん！正解は'} ${answer.join('・')}タイプ`;
    root.querySelector('.score').textContent = `${score}問正解`;
    root.querySelector('.progress i').style.width = `${(index + 1) * 10}%`;
    root.querySelector('#next').hidden = false;
    root.querySelector('#episode-box').hidden = false;
    renderEpisodes(name);
    updateSelection();
  };
  root.querySelector('#episode-form').onsubmit = async event => {
    event.preventDefault();
    const text = root.querySelector('#episode-text').value.trim();
    if (!text) return;
    if (!supabaseUrl || !supabaseKey) {
      root.querySelector('#episode-status').textContent = '共有投稿の接続設定がまだありません';
      return;
    }
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/pokemon_episodes`, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({ pokemon: name, body: text })
      });
      if (!response.ok) throw new Error(`投稿できませんでした (${response.status})`);
      root.querySelector('#episode-text').value = '';
      root.querySelector('#episode-status').textContent = '投稿しました';
      await renderEpisodes(name);
    } catch (error) {
      root.querySelector('#episode-status').textContent = '投稿できませんでした。接続設定を確認してください';
    }
  };
  root.querySelector('#next').onclick = () => { index++; render(); };
  updateSelection();
}
async function renderEpisodes(name) {
  const list = root.querySelector('#episode-list');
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
      select: 'id,pokemon,body,created_at',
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
      const item = document.createElement('p');
      item.className = 'episode-item';
      item.textContent = post.body;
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


