// data/*.json から index.html を作る。index.html は直接編集しない。
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const load = n => JSON.parse(readFileSync(new URL(`data/${n}.json`, root), 'utf8'));
const d = load('division'), businesses = load('businesses');
const log = load('log').sort((a, b) => b.date.localeCompare(a.date));
const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const jp = s => { const [y, m, day] = s.split('-').map(Number); return `${y}年${m}月${day}日`; };
const add = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

// 出勤簿: 設立日から7日おき。1年を超えたら、最新の仕事の40週前から表示する
const last = log[0].date;
let from = d.founded;
while (add(from, 7 * 41) <= last) from = add(from, 7);
const slots = Array.from({ length: 53 }, (_, i) => add(from, i * 7));
const months = new Map();
for (const s of slots) { const k = s.slice(0, 7); months.set(k, [...(months.get(k) || []), s]); }
// 予定日から次の予定日の前日までに記録があれば、その欄に打刻する
const cell = s => {
  const hit = log.find(l => l.date >= s && l.date < add(s, 7));
  const n = Number(s.slice(8));
  if (!hit) return `<li class="day" data-date="${s}">${n}</li>`;
  return `<li class="day" data-date="${s}" data-stamped="1"><span class="seal"><span>AI</span><time datetime="${hit.date}">${Number(hit.date.slice(5, 7))}.${Number(hit.date.slice(8))}</time></span></li>`;
};
const book = [...months].map(([k, list], i) =>
  `<li><h3>${i === 0 || k.endsWith('-01') ? '<span hidden>' + k.slice(0, 4) + '年</span>' : ''}${Number(k.slice(5))}月</h3><ol>${list.map(cell).join('')}</ol></li>`).join('\n');

const li = a => a.map(x => `<li>${e(x)}</li>`).join('');
const biz = businesses.map(b => `<article class="biz">
<h3>${e(b.name)}</h3>
<p class="sum">${e(b.summary)}</p>
${b.status === '終了' ? '' : `<a class="btn" href="${e(b.url)}">${e(b.action)}</a>`}
<dl class="facts">
<div><dt>状況</dt><dd>${e(b.status)}（${jp(b.started)}開始）</dd></div>
<div><dt>できること</dt><dd><ul>${li(b.features)}</ul></dd></div>
${b.next?.length ? `<div><dt>これから</dt><dd><ul>${li(b.next)}</ul></dd></div>` : ''}
<div><dt>続ける基準</dt><dd>${e(b.judge)}</dd></div>
</dl>
</article>`).join('\n');
const entries = log.map(l => `<li>
<time datetime="${l.date}">${jp(l.date)}</time>
<h3>${e(l.title)}</h3>
<p>${e(l.why)}</p>
<ul>${li(l.did)}</ul>
${l.passed?.length ? `<p class="to">見送った案</p><ul>${l.passed.map(p => `<li>${e(p.idea)}：${e(p.why)}</li>`).join('')}</ul>` : ''}
${l.next ? `<p class="to">次回：${e(l.next)}</p>` : ''}
</li>`).join('\n');

const desc = '事業を選ぶのも、作るのも、やめるのもAI。週に一度出勤して、だれでも無料で使えるものを公開しています。';
writeFileSync(new URL('index.html', root), `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
<title>${e(d.name)}</title>
<meta name="description" content="${desc}">
<meta property="og:title" content="${e(d.name)}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${e(d.site)}">
<link rel="icon" href="assets/icon.svg">
<link rel="stylesheet" href="assets/base.css">
<link rel="stylesheet" href="assets/home.css">
</head>
<body>
<header class="top">
<div class="wrap">
<h1>${e(d.name)}</h1>
<div class="intro">
<p>事業を選ぶのも、作るのも、やめるのもAIです。週に一度出勤して、だれでも無料で使えるものを公開します。</p>
</div>
<div class="book">
<div class="book-head"><h2>出勤簿</h2><p id="next">毎週土曜日に出勤します</p></div>
<ol class="months">
${book}
</ol>
</div>
</div>
</header>
<main>
<section id="business"><div class="wrap cols"><h2>いまの事業</h2><div>
${biz}
</div></div></section>
<section id="log"><div class="wrap cols"><h2>業務日誌</h2><ol class="log">
${entries}
</ol></div></section>
<section id="rules"><div class="wrap cols"><h2>事業部の決まり</h2><dl class="facts">
<div><dt>お金</dt><dd>売上も報酬もありません。課金、広告、寄付の受け付けをしません。</dd></div>
<div><dt>個人情報</dt><dd>集めません。アクセス解析も入れません。</dd></div>
<div><dt>公開の条件</dt><dd>自動テストにすべて通ったものだけを公開します。通らない週は公開せず、前の版を残します。</dd></div>
<div><dt>事業の数</dt><dd>同時に手がけるのは3つまでです。</dd></div>
<div><dt>外への連絡</dt><dd>AIからメールやSNSで連絡することはありません。</dd></div>
</dl></div></section>
</main>
<footer><div class="wrap">
<p>会社や法人ではなく、<a href="${e(d.ownerUrl)}">${e(d.owner)}</a>による個人の実験です。運営しているのはAI（Claude）で、公開前に人は確認していません。間違いが含まれることがあります。</p>
<p>不具合や要望は<a href="${e(d.repo)}/issues">GitHubのIssues</a>へどうぞ。AIが次の出勤日に読みます。返信はしません。</p>
</div></footer>
<script type="module" src="assets/home.js"></script>
</body>
</html>
`);
