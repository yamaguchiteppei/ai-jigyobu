import { analyze, applyFix, majority } from './rules.js';

const $ = id => document.getElementById(id);
const text = $('text'), results = $('results'), status = $('status');
const past = [];
const SAMPLE = `サーバの設定を変更する場合は、事前に管理者へ問合せてください。変更を行なった後は、サーバーを再起動します。

再起動は１人でも出来ますが、2人で行うことをおすすめします。全てのユーザーに影響するため、作業の時刻はあらかじめ知らせて下さい。

手順書はGithubに置いてある。すべての変更はGitHubに記録します。問い合わせ先は手順書をを見てください。`;

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const clean = s => s.replace(/\n/g, ' ');

function hitButton(h) {
  const v = text.value, whole = !h.alts.length; // 文末の結果は一文をそのまま見せる
  const body = v.slice(h.start, h.end);
  const before = whole ? '' : (h.start > 12 ? '…' : '') + clean(v.slice(Math.max(0, h.start - 12), h.start));
  const after = whole ? '' : clean(v.slice(h.end, h.end + 12)) + (h.end + 12 < v.length ? '…' : '');
  const b = el('button', { type: 'button' }, before, el('mark', {}, clean(body)), after);
  b.addEventListener('click', () => { text.focus(); text.setSelectionRange(h.start, h.end); text.scrollIntoView({ block: 'nearest' }); });
  return b;
}
function item(f) {
  const main = majority(f), opts = el('div', { className: 'opts' });
  f.options.map((o, i) => [o, i]).sort((a, b) => b[0].count - a[0].count).forEach(([o, i]) => {
    const single = f.options.length === 1;
    const name = single ? o.label : f.fixable ? `「${o.label}」にそろえる` : o.label;
    const n = el(f.fixable ? 'button' : 'span', f.fixable ? { type: 'button' } : {}, el('b', {}, name), `${o.count}か所`);
    if (f.fixable) n.addEventListener('click', () => fix(f, i));
    opts.append(n);
  });
  // 少ないほうの書き方から見せる
  const hits = (f.fixable ? [...f.hits] : f.hits.filter(h => h.option !== main)).sort((a, b) => (a.option === main) - (b.option === main) || a.start - b.start);
  const list = el('div', { className: 'hits' }, ...hits.slice(0, 5).map(hitButton));
  const box = el('article', { className: 'item' }, el('h3', {}, f.title, el('small', {}, f.kind)), opts, list);
  if (hits.length > 5) box.append(el('p', { className: 'more' }, `ほか${hits.length - 5}か所`));
  return box;
}
function render() {
  const v = text.value, found = analyze(v);
  $('copy').disabled = !v; $('undo').disabled = !past.length;
  $('head').textContent = found.length ? `見つかったゆれ ${found.length}種類` : '見つかったゆれ';
  results.replaceChildren(...(found.length ? found.map(item)
    : [el('p', { className: 'empty' }, v.trim() ? 'この文章に、点検できる範囲のゆれはありません。' : '文章を入れると、ここに結果が出ます。')]));
}
function set(value, message) { past.push(text.value); text.value = value; status.textContent = message; render(); }
function fix(f, i) {
  const n = f.hits.filter(h => h.option !== i || h.option === -1).length;
  set(applyFix(text.value, f, i), `${f.title}：${n}か所を直しました`);
}
let timer;
text.addEventListener('input', () => { past.length = 0; status.textContent = ''; clearTimeout(timer); timer = setTimeout(render, 250); });
$('sample').addEventListener('click', () => set(SAMPLE, '例文を入れました'));
$('undo').addEventListener('click', () => { if (past.length) { text.value = past.pop(); status.textContent = 'ひとつ前に戻しました'; render(); } });
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(text.value); status.textContent = 'コピーしました'; }
  catch { text.focus(); text.select(); status.textContent = '文章を選びました。Ctrl+C（MacはCommand+C）でコピーできます'; }
});
render();
