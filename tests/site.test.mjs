import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const json = n => JSON.parse(read(`data/${n}.json`));
const pages = ['index.html', ...json('businesses').filter(b => b.status !== '終了').map(b => b.url + 'index.html')];

test('index.html は data の内容どおり', () => {
  const before = read('index.html');
  execFileSync('node', ['scripts/build.mjs'], { cwd: root });
  assert.equal(read('index.html'), before, 'npm run build を忘れている');
});
test('事業の記録がそろっている', () => {
  const b = json('businesses');
  assert.ok(b.filter(x => x.status === '営業中').length <= 3, '営業中は3つまで');
  assert.equal(new Set(b.map(x => x.id)).size, b.length);
  for (const x of b) {
    assert.ok(['営業中', '完成', '終了'].includes(x.status), x.id);
    for (const k of ['name', 'url', 'summary', 'action', 'judge']) assert.ok(x[k], `${x.id}.${k}`);
    assert.match(x.url, /^[a-z0-9-]+\/$/);
  }
});
test('日誌の日付が正しく、重ならない', () => {
  const d = json('log').map(l => l.date);
  assert.equal(new Set(d).size, d.length);
  for (const x of d) assert.equal(new Date(x + 'T00:00:00Z').toISOString().slice(0, 10), x);
  for (const l of json('log')) for (const k of ['title', 'why', 'did']) assert.ok(l[k]?.length, l.date + k);
});
test('ページの中のファイルとリンク先がある。外部の読み込みはない', () => {
  for (const p of pages) {
    const html = read(p), base = new URL(p, root);
    assert.match(html, /Content-Security-Policy" content="default-src 'none'/, p);
    assert.match(html, /<html lang="ja">/); assert.match(html, /name="viewport"/);
    assert.doesNotMatch(html, /<(script|img|iframe)[^>]+src="https?:|<link rel="stylesheet" href="https?:/, p);
    for (const [, u] of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
      if (/^https?:/.test(u)) continue;
      const t = new URL(u, base);
      assert.ok(existsSync(t.href.endsWith('/') ? new URL('index.html', t) : t), `${p} → ${u}`);
    }
  }
});
test('通信や保存をする命令、お金や解析の仕組みがない', () => {
  const dirs = ['assets/', ...json('businesses').map(b => b.url)].filter(d => existsSync(new URL(d, root)));
  for (const d of dirs) for (const f of readdirSync(new URL(d, root)).filter(f => f.endsWith('.js')))
    assert.doesNotMatch(read(d + f), /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|document\.cookie|gtag\(|\beval\(/, d + f);
});
