import 'node:process';
import fs from 'node:fs';
import crypto from 'node:crypto';
import express from 'express';

// простой .env-загрузчик (без зависимостей)
if (fs.existsSync('.env')) for (const l of fs.readFileSync('.env', 'utf8').split('\n')) {
  const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
const { db } = await import('./db.js');
const { chat, submit, progress, touch } = await import('./core.js');
const { startBot } = await import('./bot.js');
const { lessons, tasks, BOOKING_URL } = await import('./content.js');

const app = express();
app.use(express.json({ limit: '200kb' }));
app.use(express.static('public'));

const cookie = (req, k) => (req.headers.cookie || '').split('; ').map(c => c.split('=')).find(c => c[0] === k)?.[1];
const auth = (req, res, next) => {
  const u = db.prepare('SELECT * FROM users WHERE token=?').get(cookie(req, 'tk') || '');
  if (!u) return res.status(401).json({ error: 'auth' });
  req.user = u; next();
};
const wrap = fn => (req, res) => fn(req, res).catch(e => { console.error(e); res.status(500).json({ error: 'Ошибка сервера, попробуйте ещё раз' }); });

app.post('/api/register', (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 80), email = String(req.body.email || '').trim().toLowerCase().slice(0, 120);
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Введите имя и корректный email' });
  let u = db.prepare('SELECT * FROM users WHERE email=?').get(email);
  if (!u) {
    db.prepare('INSERT INTO users(token,name,email,tg_code,created,last_active) VALUES(?,?,?,?,?,?)')
      .run(crypto.randomUUID(), name, email, crypto.randomBytes(6).toString('hex'), Date.now(), Date.now());
    u = db.prepare('SELECT * FROM users WHERE email=?').get(email);
  }
  // Вход по email без пароля: достаточно для воронки, но не для личных данных. См. README.
  res.setHeader('Set-Cookie', `tk=${u.token}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax`);
  res.json({ ok: true });
});

app.get('/api/me', auth, (req, res) => {
  const u = req.user, bot = process.env.TELEGRAM_BOT_USERNAME;
  res.json({
    name: u.name, tgLinked: !!u.tg_chat_id,
    tgLink: bot ? `https://t.me/${bot}?start=${u.tg_code}` : null,
    booking: BOOKING_URL, lessons, tasks, progress: progress(u.id),
    messages: db.prepare('SELECT role, content FROM messages WHERE user_id=? ORDER BY id').all(u.id),
  });
});

app.post('/api/chat', auth, wrap(async (req, res) => {
  const text = String(req.body.message || '').trim().slice(0, 4000);
  if (!text) return res.status(400).json({ error: 'empty' });
  res.json({ reply: await chat(req.user, text) });
}));

app.post('/api/task/:n', auth, wrap(async (req, res) => {
  const n = +req.params.n, answer = String(req.body.answer || '').trim().slice(0, 8000);
  if (!tasks[n]) return res.status(404).json({ error: 'no task' });
  if (answer.length < 30) return res.status(400).json({ error: 'Ответ слишком короткий' });
  res.json(await submit(req.user, n, answer));
}));

// ---- админка ----
const admin = (req, res, next) => {
  const pw = process.env.ADMIN_PASSWORD;
  const given = Buffer.from((req.headers.authorization || '').replace(/^Basic /, ''), 'base64').toString().split(':').slice(1).join(':');
  if (pw && given === pw) return next();
  res.set('WWW-Authenticate', 'Basic realm="admin"').status(401).send('Нужен пароль (ADMIN_PASSWORD в .env)');
};
app.get('/admin', admin, (_, res) => res.sendFile(process.cwd() + '/public/admin.html'));
app.get('/api/admin/users', admin, (_, res) => {
  const users = db.prepare('SELECT id,name,email,tg_chat_id IS NOT NULL AS tg,created,last_active,decision FROM users ORDER BY id DESC').all();
  for (const u of users) u.submissions = db.prepare('SELECT task,answer,verdict,score,feedback,created FROM submissions WHERE user_id=? ORDER BY id').all(u.id);
  res.json(users);
});
app.post('/api/admin/decision', admin, (req, res) => {
  if (!['pending', 'accepted', 'declined'].includes(req.body.decision)) return res.status(400).end();
  db.prepare('UPDATE users SET decision=? WHERE id=?').run(req.body.decision, +req.body.id);
  res.json({ ok: true });
});

app.listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
startBot();
