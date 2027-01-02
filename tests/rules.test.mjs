import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, applyFix, majority, GROUPS } from '../yuretori/rules.js';

const ids = t => analyze(t).map(f => f.id);
const has = (t, id) => assert.ok(ids(t).includes(id), `${id} が見つからない: ${ids(t)}`);
const none = t => assert.deepEqual(ids(t), [], t);
const fix = (t, id, label) => {
  const f = analyze(t).find(x => x.id === id);
  assert.ok(f, id);
  return applyFix(t, f, f.options.findIndex(o => o.label === label));
};

test('そろった文章では何も出さない', () => {
  none('');
  none('サーバーを再起動します。ユーザーに連絡してください。');
  none('実験を行う。結果は表1に示す。これは予想どおりである。');
  none('ビルでビールを飲みます。カラーの紙からカラの箱を作ります。');
  none('ここまでで終わりです。小さいものの役に立ちます。');
  none('The server is down. We restart the server. Python is fun and the end.');
});
test('辞書の語を見つけ、活用を保って直す', () => {
  assert.equal(fix('実験を行なった。調査を行う。', 'dict:行う', '行〜'), '実験を行った。調査を行う。');
  assert.equal(fix('利用出来ます。変更できます。', 'dict:できる', 'でき〜'), '利用できます。変更できます。');
  assert.equal(fix('問合せはこちら。問い合わせ先です。', 'dict:問い合わせ', '問い合わせ'), '問い合わせはこちら。問い合わせ先です。');
  assert.equal(fix('ご連絡頂きました。ご覧いただけます。', 'dict:いただく', 'いただ〜'), 'ご連絡いただきました。ご覧いただけます。');
});
test('紛らわしい語を取り違えない', () => {
  for (const t of ['出来事を書く。変更できる。', '駅へ行った。実験を行う。', '申込書を出す。申し込みをする。',
    '一致します。連絡いたします。', '正しい。ただしい。', '独特に見える。とくに良い。', '本を書いたし、連絡を致します。', '売上高を見る。売り上げを見る。'])
    assert.deepEqual(ids(t).filter(i => i.startsWith('dict:')), [], t);
});
test('カタカナの長音', () => {
  assert.equal(fix('サーバとサーバー', 'kata:サーバ', 'サーバー'), 'サーバーとサーバー');
  has('ソフトウェアとソフトウエア', 'kata:ソフトウエア');
  has('ヴァイオリンとバイオリン', 'kata:バイオリン');
  assert.equal(analyze('インターフェースとインタフェース').length, 1);
});
test('長い語の一部になっているカタカナのゆれ', () => {
  assert.equal(fix('データサーバを止める。サーバーを見る。', 'kata:サーバ', 'サーバー'), 'データサーバーを止める。サーバーを見る。');
  assert.equal(fix('メールサーバーとファイルサーバ', 'kata:サーバ', 'サーバ'), 'メールサーバとファイルサーバ');
  assert.equal(fix('ユーザガイドを読む。ユーザーに聞く。', 'kata:ユーザ', 'ユーザー'), 'ユーザーガイドを読む。ユーザーに聞く。');
  assert.equal(fix('ユーザインターフェースとユーザー', 'kata:ユーザ', 'ユーザー'), 'ユーザーインターフェースとユーザー');
  assert.equal(fix('データベースサーバとサーバー', 'kata:サーバ', 'サーバー'), 'データベースサーバーとサーバー');
  // 登録していない長い語も、文章のなかに単独で出てくれば区切れる
  assert.equal(fix('キャンペーンを組む。キャンペーンサーバとサーバー。', 'kata:サーバ', 'サーバー'), 'キャンペーンを組む。キャンペーンサーバーとサーバー。');
  // 同じゆれを二重に知らせない
  assert.deepEqual(ids('データサーバとデータサーバーとサーバー'), ['kata:サーバ']);
  // 区切れない語は、これまでどおり語全体で比べる
  has('ホームページとホムページ', 'kata:ホムペジ');
});
test('別の語の一部を、ゆれと取り違えない', () => {
  for (const t of ['レイヤを重ねる。プレイヤーが動く。', 'プリンタを置く。スプリンターが走る。', 'メーターを見る。パラメータを変える。',
    'フィルターを付ける。フィルタリングする。', 'センターに置く。センタリングする。', 'モニターを見る。モニタリングする。',
    'クラスターを作る。クラスタリングする。', 'リングを置く。フィルターとフィルタリング。', 'メモリーを足す。メモリアルホールに行く。',
    'サーバーを置く。サーバルキャットを見る。', 'マスタを直す。マスタードを塗る。', 'データを見る。アップデーターを動かす。',
    'ユーザーに聞く。ユーザビリティを測る。', 'インターを出る。ビューを見る。インタビューをする。', 'ラスタを描く。クラスターを作る。',
    'モータを回す。プロモーターに会う。', 'データサーバーとメールサーバーとサーバー'])
    none(t);
});
test('組み合わせた語も、直すと消え、ほかの字は変わらない', () => {
  const pre = ['データ', 'メール', 'クラウド', 'プロキシ', 'テスト', ''], head = ['サーバ', 'ユーザ', 'プリンタ', 'ブラウザ', 'フォルダ', 'コンピュータ', 'カテゴリ'], post = ['ルーム', 'ガイド', 'リスト', ''];
  for (const h of head) for (const a of pre) for (const b of post) {
    const t = `${a}${h}${b}と${h}ーを見る。`, f = analyze(t);
    assert.equal(f.length, 1, t);
    assert.equal(applyFix(t, f[0], f[0].options.findIndex(o => o.label === h + 'ー')), `${a}${h}ー${b}と${h}ーを見る。`);
    f[0].options.forEach((_, i) => assert.deepEqual(ids(applyFix(t, f[0], i)), [], t));
  }
});
test('英字の大文字と小文字', () => {
  has('GitHubに置く。Githubを開く。', 'latin:github');
  has('Pythonで書く。pythonを使う。', 'latin:python');
});
test('全角と半角', () => {
  assert.equal(fix('3人と４人', 'w:digit', '半角 123'), '3人と4人');
  assert.equal(fix('表（1）と図(2)', 'w:paren', '全角 （ ）'), '表（1）と図（2）');
  assert.equal(fix('はい，そうです。いえ、違います。', 'w:comma', '、'), 'はい、そうです。いえ、違います。');
  assert.equal(fix('ﾃﾞｰﾀを見る', 'x:halfkana', '全角に直す'), 'データを見る');
  none('値は３．１４です。');
});
test('同じ字の重なり', () => assert.equal(fix('本をを読む', 'x:dup', '1字にする'), '本を読む'));
test('文末の混在。引用の中は数えない', () => {
  has('これは試験です。結果は良好である。', 'style');
  none('彼は「もう終わりだ。」と言いました。帰ります。');
});
test('URL、メール、コードは変えない', () => {
  none('GitHubを見ます。https://example.com/github です。');
  none('[手順](docs/a.md)（新版）を読みます。');
  none('`Github` と書かず GitHub と書きます。');
});
test('どの結果も、直すと消える。位置も正しい', () => {
  const t = 'サーバとサーバー。GitHubとGithub。3つと４つ。（あ）と(い)。全てとすべて。本をを読む。ｶﾅ。';
  for (const f of analyze(t)) {
    if (!f.fixable) continue;
    f.options.forEach((_, i) => {
      const after = applyFix(t, f, i);
      assert.ok(!analyze(after).some(x => x.id === f.id), f.id);
    });
    for (const h of f.hits) if (h.option >= 0) assert.equal(t.slice(h.start, h.end), h.alts[h.option]);
    assert.ok(f.options[majority(f)]);
  }
});
test('辞書に同じ見出しや同じ語がない', () => {
  assert.equal(new Set(GROUPS.map(g => g[0])).size, GROUPS.length);
  for (const [name, forms] of GROUPS) assert.equal(new Set(forms.map(f => f.s)).size, forms.length, name);
});
test('長い文章でも固まらない', () => {
  const t = 'サーバーの設定を行なう。ユーザの申込みをGithubで確認します。'.repeat(3000);
  const s = performance.now(); analyze(t);
  assert.ok(performance.now() - s < 4000);
  const k = 'データサーバ'.repeat(20000) + '。' + Array.from({ length: 3000 }, (_, i) => 'メールサーバ' + String.fromCharCode(0x30ab + i % 40, 0x30ab + (i * 7) % 40, 0x30ab + (i >> 5) % 40)).join('。') + '。';
  const s2 = performance.now(); analyze(k);
  assert.ok(performance.now() - s2 < 4000);
});
