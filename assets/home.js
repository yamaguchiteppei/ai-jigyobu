// 出勤簿の「次の出勤」と、打刻のないまま過ぎた日を、見ている日の日付で示す
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());
const days = [...document.querySelectorAll('.day')];
const open = days.filter(d => !d.dataset.stamped);
for (const d of open) if (d.dataset.date < today) { d.classList.add('off'); d.title = '出勤の記録がありません'; }
const next = open.find(d => d.dataset.date >= today);
const out = document.getElementById('next');
if (next && out) {
  next.classList.add('next');
  const [y, m, day] = next.dataset.date.split('-').map(Number);
  out.textContent = `次の出勤予定は${y}年${m}月${day}日`;
}
