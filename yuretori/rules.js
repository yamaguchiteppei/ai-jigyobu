// ゆれとりの点検ルール。画面とは切り離してあり、tests/ から直接試せる。
// 語を足すときは GROUPS に1行足し、tests/rules.test.mjs に例を足す。

// 書き方が分かれやすい語。s が置きかわる部分、a は直後、b は直前の条件。
const NOUN_TAIL = '(?!書|者|用|先|日|番|金|期|高|所|票)';
const w = (...forms) => forms.map(f => (typeof f === 'string' ? { s: f } : f));
export const GROUPS = [
  ['行う', w({ s: '行な', a: '(?=[わいうえおっ])' }, { s: '行', a: '(?=[わいうえお])' })],
  ['できる', w({ s: '出来', a: '(?=[るなまたてずそ]|れば)' }, { s: 'でき', a: '(?=[るなまたてずそ]|れば)' })],
  ['わかる', w({ s: '分か', a: '(?=[らりるっ])' }, { s: '解か', a: '(?=[らりるっ])' }, { s: '判か', a: '(?=[らりるっ])' }, { s: 'わか', a: '(?=[らりるっ])' })],
  ['ください', w('下さい', 'ください')],
  ['いただく', w({ s: '頂', a: '(?=[かきくけいこ])' }, { s: 'いただ', a: '(?=[かきくけいこ])' })],
  ['いたします', w({ s: '致し', a: '(?=[まてた])', b: '(?<!一)' }, { s: 'いたし', a: '(?=[まてた])' })],
  ['ございます', w('御座います', 'ございます')],
  ['ありがとう', w('有り難う', '有難う', 'ありがとう')],
  ['よろしく', w('宜しく', 'よろしく')],
  ['すべて', w('全て', '総て', 'すべて')],
  ['さまざま', w('様々', 'さまざま')],
  ['いろいろ', w('色々', 'いろいろ')],
  ['たくさん', w('沢山', 'たくさん')],
  ['ほとんど', w('殆ど', 'ほとんど')],
  ['まったく', w('全く', 'まったく')],
  ['もちろん', w('勿論', 'もちろん')],
  ['ぜひ', w('是非', 'ぜひ')],
  ['あらかじめ', w('予め', 'あらかじめ')],
  ['必ず', w('必ず', 'かならず')],
  ['再び', w('再び', 'ふたたび')],
  ['例えば', w('例えば', 'たとえば')],
  ['特に', w({ s: '特に', b: '(?<!独)' }, 'とくに')],
  ['一つ', w({ s: '一つ' }, { s: '1つ', b: '(?<![0-9.])' }, { s: '１つ', b: '(?<![０-９．])' }, 'ひとつ')],
  ['および', w('及び', 'および')],
  ['または', w('又は', { s: 'または', b: '(?<!ま)' })],
  ['ただし', w('但し', { s: 'ただし', a: '(?![いくかけ])' })],
  ['あるいは', w('或いは', '或は', 'あるいは')],
  ['こと', w({ s: '事', b: '(?<=[るたいう])', a: '(?=[をがはもにで])' }, { s: 'こと', b: '(?<=[るたいう])', a: '(?=[をがはもにで])' })],
  ['ため', w({ s: '為', b: '(?<=[るたいうの])', a: '(?=[にの、，])' }, { s: 'ため', b: '(?<=[るたいうの])', a: '(?=[にの、，])' })],
  ['子ども', w('子供', '子ども', { s: 'こども', b: '(?<!ど)' })],
  ['私', w({ s: '私', a: '(?=[はがのをにもと])' }, { s: 'わたし', a: '(?=[はがのをにもと])' })],
  ['問い合わせ', w('問い合わせ', '問合わせ', '問い合せ', { s: '問合せ' })],
  ['打ち合わせ', w('打ち合わせ', '打合わせ', '打ち合せ', '打合せ')],
  ['組み合わせ', w('組み合わせ', '組合わせ', '組み合せ', '組合せ')],
  ['申し込み', w('申し込み', '申込み', { s: '申込', a: NOUN_TAIL })],
  ['取り組み', w('取り組み', '取組み', { s: '取組', a: NOUN_TAIL })],
  ['見積もり', w('見積もり', '見積り', { s: '見積', a: NOUN_TAIL })],
  ['手続き', w('手続き', { s: '手続', a: NOUN_TAIL })],
  ['引っ越し', w('引っ越し', '引越し', { s: '引越', a: NOUN_TAIL })],
  ['売り上げ', w('売り上げ', '売上げ', { s: '売上', a: NOUN_TAIL })],
  ['締め切り', w('締め切り', '締切り', '〆切', { s: '締切', a: NOUN_TAIL })],
  ['割り当て', w('割り当て', '割当て', { s: '割当', a: NOUN_TAIL })],
  ['読み込み', w('読み込み', '読込み', { s: '読込', a: NOUN_TAIL })],
  ['書き込み', w('書き込み', '書込み', { s: '書込', a: NOUN_TAIL })],
  ['インターフェース', w('インターフェイス', 'インターフェース', 'インタフェース')],
  ['ウェブ', w({ s: 'Web', b: '(?<![A-Za-z])', a: '(?![A-Za-z])' }, 'ウェブ')],
  ['メール', w(...['E-mail', 'e-mail', 'Email', 'email', 'Eメール', 'eメール'].map(s => ({ s, b: '(?<![A-Za-z])', a: '(?![A-Za-z])' })))],
];

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const VERBS = new Set(['行う', 'できる', 'わかる', 'いただく', 'いたします']); // 語の途中まで表示するもの
const DICT = GROUPS.map(([title, forms]) => {
  const order = forms.map((f, i) => ({ ...f, i })).sort((x, y) => y.s.length - x.s.length);
  return { title, forms, order, re: new RegExp(order.map(f => `(${f.b || ''}${esc(f.s)}${f.a || ''})`).join('|'), 'g') };
});

// URL、メールアドレス、`コード`、Markdownのリンク先は点検しない。位置がずれないよう同じ長さで伏せる。
const mask = t => t.replace(/(?<=\])\([^()\s]+\)|https?:\/\/[^\s、。，．）」』]+|[\w.+-]+@[\w-]+\.[\w.-]+|`[^`\n]*`/g, m => '\u0000'.repeat(m.length));

// 見つけた語のまとまりを、2種類以上あるときだけ結果にする
function grouped(id, kind, title, labels, hits) {
  const count = labels.map((_, i) => hits.filter(h => h.option === i).length);
  const used = labels.map((_, i) => i).filter(i => count[i] > 0);
  if (used.length < 2) return null;
  return {
    id, kind, title, fixable: true,
    options: used.map(i => ({ label: labels[i], count: count[i] })),
    hits: hits.map(h => ({ start: h.start, end: h.end, option: used.indexOf(h.option), alts: used.map(i => h.alts[i]) })),
  };
}

function dictionary(t) {
  return DICT.map(g => {
    const hits = [];
    for (const m of t.matchAll(g.re)) {
      const f = g.order[m.slice(1).findIndex(x => x !== undefined)];
      hits.push({ start: m.index, end: m.index + f.s.length, option: f.i, alts: g.forms.map(x => x.s) });
    }
    return grouped('dict:' + g.title, '書き方', g.title, g.forms.map(f => (VERBS.has(g.title) ? f.s + '〜' : f.s)), hits);
  });
}

const SMALL = { ァ: 'ア', ィ: 'イ', ゥ: 'ウ', ェ: 'エ', ォ: 'オ' };
const VU = { ヴァ: 'バ', ヴィ: 'ビ', ヴェ: 'ベ', ヴォ: 'ボ', ヴ: 'ブ' };
export function katakanaKey(word) {
  const base = word.replace(/ヴ[ァィェォ]?/g, m => VU[m]).replace(/[ァィゥェォ]/g, c => SMALL[c]);
  const bare = base.replace(/ー/g, '');
  if (bare.length >= 4) return bare;                 // 長い語は途中の「ー」の違いも同じ語とみなす
  const stem = base.replace(/ー+$/, '');
  return stem.length >= 3 ? stem : base;             // 短い語(ビル/ビール、カラ/カラー)は混同しない
}
// 同じキーの語をまとめ、書き方が2種類以上あるものを結果にする
function collect(list, keyOf, prefix, kind, skip) {
  return [...groupBy(list, x => keyOf(x.text))].map(([key, same]) => {
    const labels = [...new Set(same.map(x => x.text))];
    if (labels.length < 2 || (skip && skip(labels, same))) return null;
    return grouped(prefix + key, kind, labels[0], labels, same.map(x => ({ ...x, option: labels.indexOf(x.text), alts: labels })));
  });
}
function groupBy(list, keyOf) {
  const map = new Map();
  for (const x of list) { const k = keyOf(x); if (!map.has(k)) map.set(k, []); map.get(k).push(x); }
  return map;
}
const words = (t, re) => [...t.matchAll(re)].map(m => ({ start: m.index, end: m.index + m[0].length, text: m[0] }));

// 長いカタカナ語を区切るための部品。語全体をこの部品だけで区切れるときに限り、部品ごとに比べる。
// 「プ|レイヤー」「フィルタ|リング」「アップ|データー」のように別の語を切ってしまう部品(1字、リング、アップなど)は足さない。
const PARTS = `
サーバー ユーザー コンピューター プリンター ブラウザー フォルダー スキャナー ルーター モニター センター センサー タイマー カウンター メンバー メーカー
ドライバー アダプター コネクター コントローラー プロバイダー エディター フィルター バッファー ヘッダー フッター レイヤー マネージャー オペレーター
デザイナー パラメーター スピーカー マーカー メモリー カテゴリー エントリー ディレクトリー ライブラリー リポジトリー プロキシー プロパティー セキュリティー
コミュニティー バッテリー キャラクター マスター クラスター スケジューラー コンパイラー デバッガー インストーラー レーザー レンダラー コンテナー ウィンドウ
インターフェース インターフェイス インターネット ソフトウェア ハードウェア ミドルウェア ファームウェア ゲートウェイ
データ ファイル メール ウェブ アプリ アプリケーション クラウド ローカル リモート ホスト ゲスト テスト ログ ログイン アカウント ページ ホーム サイト
システム ネット ネットワーク プログラム プロジェクト チーム グループ サポート サービス ガイド マニュアル コード キー ボード カード ケース リスト テーブル ベース
バックアップ メイン サブ マルチ シングル ゲーム カラー インク ジェット デジタル ビデオ オーディオ フラッシュ キャッシュ デバイス ハード ディスク ソフト テキスト
ソース イベント ルーム ラック エラー メッセージ リクエスト レスポンス パスワード アクセス コントロール パネル スマート フォン タッチ モバイル エージェント
クライアント セッション トークン スクリプト タスク ジョブ バッチ リソース ビジネス コール ストレージ バージョン サンプル ダミー マップ モード メニュー ボタン
アイコン フォント フォーム`.trim().split(/\s+/);
const PART_KEYS = new Set(PARTS.map(katakanaKey));
const PART_MAX = 12, WORD_MAX = 40; // 部品と語の長さの上限。長いカタカナの列で固まらないため
// 語を部品に区切り、部品の長さの列を返す。区切れなければ null。区切り方がいくつもあれば、いちばん細かいもの
function splitWord(word, known) {
  const n = word.length;
  if (n > WORD_MAX) return null;
  const best = Array(n + 1).fill(null);
  best[n] = [];
  for (let i = n - 1; i >= 0; i--) {
    if (/[ーァィゥェォャュョッン]/.test(word[i])) continue; // 語の頭にこない字では区切らない
    for (let len = 2; len <= PART_MAX && i + len <= n; len++) {
      const rest = best[i + len];
      if (!rest || (i === 0 && len === n) || (best[i] && best[i].length > rest.length)) continue;
      if (known.has(katakanaKey(word.slice(i, i + len)))) best[i] = [len, ...rest];
    }
  }
  return best[0];
}
const KATA_IN_DICT = /インタ.?フェ/;
function katakana(t) {
  const list = words(t, /[ァ-ヺ][ァ-ヺー]+/g);
  // 文章のなかの語も部品とみなす。短い語は別の語の一部と重なりやすいので、「ー」を除いて4字以上に限る
  const known = new Set(PART_KEYS);
  for (const x of list) if (x.text.length <= PART_MAX && x.text.replace(/ー/g, '').length >= 4) known.add(katakanaKey(x.text));
  const memo = new Map();
  const split = s => { if (!memo.has(s)) memo.set(s, splitWord(s, known)); return memo.get(s); };
  const parts = [];
  for (const same of groupBy(list, x => katakanaKey(x.text)).values()) {
    // 同じ語の書き方のうち、ひとつでも区切れないものがあれば、語全体で比べる
    if (!same.every(x => split(x.text))) { parts.push(...same); continue; }
    for (const x of same) {
      let p = x.start;
      for (const len of split(x.text)) { parts.push({ start: p, end: p + len, text: t.slice(p, p + len) }); p += len; }
    }
  }
  parts.sort((a, b) => a.start - b.start);
  return collect(parts, katakanaKey, 'kata:', 'カタカナ', l => KATA_IN_DICT.test(l[0]));
}

// 英単語の大文字・小文字。先頭だけの違いは、和文に挟まれているときに限る(英文の文頭を除くため)
const JA = /[ぁ-んァ-ヶー一-龠、。「」（）]/;
const latin = t => collect(words(t, /[A-Za-z][A-Za-z0-9]{2,}/g), s => s.toLowerCase(), 'latin:', '英字', (labels, list) => {
  if (['web', 'email', 'mail'].includes(labels[0].toLowerCase())) return true;
  const tail = new Set(labels.map(s => s.slice(1)));
  if (tail.size > 1) return false;
  return !list.every(x => JA.test(t.slice(0, x.start).trimEnd().slice(-1)) || JA.test(t.slice(x.end).trimStart()[0] || ''));
});

const toHalf = s => s.replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
const toFull = s => s.replace(/[!-~]/g, c => String.fromCharCode(c.charCodeAt(0) + 0xfee0));
function pair(t, id, title, labels, reA, reB, toA, toB) {
  const hits = [];
  for (const m of t.matchAll(reA)) hits.push({ start: m.index, end: m.index + m[0].length, option: 0, alts: [m[0], toB(m[0])] });
  for (const m of t.matchAll(reB)) hits.push({ start: m.index, end: m.index + m[0].length, option: 1, alts: [toA(m[0]), m[0]] });
  hits.sort((a, b) => a.start - b.start);
  return grouped(id, '全角と半角', title, labels, hits);
}
const punct = map => s => s.replace(/./g, c => map[c] ?? c);
function width(t) {
  return [
    pair(t, 'w:digit', '数字', ['半角 123', '全角 １２３'], /[0-9]+/g, /[０-９]+/g, toHalf, toFull),
    pair(t, 'w:alpha', '英字', ['半角 ABC', '全角 ＡＢＣ'], /[A-Za-z]+/g, /[Ａ-Ｚａ-ｚ]+/g, toHalf, toFull),
    pair(t, 'w:paren', 'かっこ', ['全角 （ ）', '半角 ( )'], /[（）]/g, /[()]/g, toFull, toHalf),
    pair(t, 'w:comma', '読点', ['、', '，'], /、/g, /，/g, punct({ '，': '、' }), punct({ '、': '，' })),
    pair(t, 'w:period', '句点', ['。', '．'], /。/g, /．(?![0-9０-９])/g, punct({ '．': '。' }), punct({ '。': '．' })),
    pair(t, 'w:mark', '感嘆符と疑問符', ['全角 ！？', '半角 !?'], /[！？]/g, /(?<=[ぁ-んァ-ヶー一-龠！？!?])[!?]/g, toFull, toHalf),
  ];
}

// 常に知らせるもの(ゆれではなく、ほぼ書き間違い)
function always(t) {
  const out = [];
  const half = [...t.matchAll(/[｡-ﾟ]+/g)];
  if (half.length) out.push({ id: 'x:halfkana', kind: '全角と半角', title: '半角カタカナ', fixable: true,
    options: [{ label: '全角に直す', count: half.length }],
    hits: half.map(m => ({ start: m.index, end: m.index + m[0].length, option: -1, alts: [m[0].normalize('NFKC')] })) });
  const dup = [...t.matchAll(/をを|がが|にに|(?<!も)のの|(?<!ま)でで|、、|。。/g)];
  if (dup.length) out.push({ id: 'x:dup', kind: '重なり', title: '同じ字の重なり', fixable: true,
    options: [{ label: '1字にする', count: dup.length }],
    hits: dup.map(m => ({ start: m.index, end: m.index + 2, option: -1, alts: [m[0][0]] })) });
  return out;
}

// 文末の「です・ます」と「だ・である」
const POLITE = /(です|ます|でした|ました|ません|ませんでした|でしょう|ましょう|ください|下さい)(か|ね|よ|が)?$/;
const PLAIN = /(である|であった|だ|だった|だろう|ない|なかった|[ぁ-ん一-龠][るうくすつむぶぐぬたい])$/;
export function sentenceStyle(s) {
  const body = s.replace(/[（(][^）)]*[）)]$/, '');
  if (POLITE.test(body)) return 0;
  return PLAIN.test(body) ? 1 : -1;
}
function style(t) {
  // かぎかっこの中は引用とみなして伏せる
  const u = t.replace(/「[^「」]*」|『[^『』]*』/g, m => '\u0000'.repeat(m.length));
  const hits = [];
  for (const m of u.matchAll(/[^。．！？!?\n]+(?=[。．！？!?])/g)) {
    const lead = m[0].length - m[0].trimStart().length;
    const option = sentenceStyle(m[0].trim());
    if (option >= 0) hits.push({ start: m.index + lead, end: m.index + m[0].length, option, alts: [] });
  }
  const count = [0, 1].map(o => hits.filter(h => h.option === o).length);
  if (!count[0] || !count[1]) return null;
  return { id: 'style', kind: '文末', title: '「です・ます」と「だ・である」', fixable: false,
    options: [{ label: 'です・ます', count: count[0] }, { label: 'だ・である', count: count[1] }], hits };
}

export function analyze(text) {
  const t = mask(text);
  return [style(t), ...dictionary(t), ...katakana(t), ...latin(t), ...width(t), ...always(t)].filter(Boolean);
}
// 選んだ書き方にそろえた文章を返す
export function applyFix(text, finding, option) {
  let out = text;
  for (const h of [...finding.hits].sort((a, b) => b.start - a.start))
    if (h.option !== option || option === -1) out = out.slice(0, h.start) + h.alts[option] + out.slice(h.end);
  return out;
}
// いちばん多く使われている書き方
export const majority = f => f.options.reduce((best, o, i) => (o.count > f.options[best].count ? i : best), 0);
