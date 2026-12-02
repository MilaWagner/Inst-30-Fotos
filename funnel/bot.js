import { db } from './db.js';
import { chat, submit, touch, progress } from './core.js';
import { tasks } from './content.js';

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const api = (m, body) => fetch(`https://api.telegram.org/bot${TOKEN}/${m}`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json());
export const send = (chat_id, text) => api('sendMessage', { chat_id, text: text.slice(0, 4000) });

async function handle(msg) {
  const id = String(msg.chat.id), text = (msg.text || '').trim();
  if (!text) return;
  if (text.startsWith('/start')) {
    const code = text.split(' ')[1];
    const u = code && db.prepare('SELECT * FROM users WHERE tg_code=?').get(code);
    if (u) {
      db.prepare('UPDATE users SET tg_chat_id=? WHERE id=?').run(id, u.id);
      return send(id, `Привет, ${u.name}! Бот подключён. Здесь я напомню об уроках, а вы можете задавать вопросы куратору прямо в чате.\n\nСдать задание: /task 1 ваш ответ\nМой прогресс: /progress`);
    }
    return send(id, 'Сначала зарегистрируйтесь на сайте, там будет кнопка «Подключить Telegram».');
  }
  const user = db.prepare('SELECT * FROM users WHERE tg_chat_id=?').get(id);
  if (!user) return send(id, 'Не нашла вас. Зарегистрируйтесь на сайте и нажмите «Подключить Telegram».');
  if (text === '/progress') {
    const p = progress(user.id);
    return send(id, Object.keys(tasks).map(n => `Задание ${n}: ${p[n] ? (p[n].verdict === 'accepted' ? 'принято' : 'на доработке') : 'не сдано'}`).join('\n'));
  }
  const m = text.match(/^\/task\s+([123])\s+([\s\S]+)/);
  if (m) {
    await api('sendChatAction', { chat_id: id, action: 'typing' });
    const r = await submit(user, +m[1], m[2]);
    return send(id, `${r.verdict === 'accepted' ? 'Принято' : 'Нужна доработка'} (оценка ${r.score}/10)\n\n${r.feedback}`);
  }
  if (text.startsWith('/')) return send(id, 'Команды: /task 1 ответ, /progress. Любой другой текст — вопрос куратору.');
  await api('sendChatAction', { chat_id: id, action: 'typing' });
  send(id, await chat(user, text));
}

export async function startBot() {
  if (!TOKEN) return console.log('Бот выключен: нет TELEGRAM_BOT_TOKEN');
  await api('deleteWebhook', {});
  let offset = 0;
  console.log('Telegram-бот запущен');
  (async function loop() {
    for (;;) {
      try {
        const r = await api('getUpdates', { offset, timeout: 30 });
        for (const u of r.result || []) {
          offset = u.update_id + 1;
          if (u.message) handle(u.message).catch(e => console.error('bot', e.message));
        }
      } catch (e) { console.error('poll', e.message); await new Promise(r => setTimeout(r, 5000)); }
    }
  })();
  // Напоминания: нет активности 24 ч и не все задания сданы — раз в сутки
  setInterval(() => {
    const cut = Date.now() - 24 * 3600e3;
    for (const u of db.prepare("SELECT * FROM users WHERE tg_chat_id IS NOT NULL AND last_active<? AND reminded_at<?").all(cut, cut)) {
      const p = progress(u.id);
      if (Object.values(p).filter(x => x.verdict === 'accepted').length >= 3) continue;
      send(u.tg_chat_id, `${u.name}, вы остановились на пути. Загляните на сайт и сдайте следующее задание — куратор поможет, если что-то непонятно.`);
      db.prepare('UPDATE users SET reminded_at=? WHERE id=?').run(Date.now(), u.id);
    }
  }, 3600e3);
}
