import { db } from './db.js';
import { curatorReply, evaluate } from './ai.js';

const now = () => Date.now();
export const touch = id => db.prepare('UPDATE users SET last_active=?, reminded_at=0 WHERE id=?').run(now(), id);

export async function chat(user, text) {
  touch(user.id);
  db.prepare('INSERT INTO messages(user_id,role,content,created) VALUES(?,?,?,?)').run(user.id, 'user', text, now());
  const reply = await curatorReply(user.id, text);
  db.prepare('INSERT INTO messages(user_id,role,content,created) VALUES(?,?,?,?)').run(user.id, 'assistant', reply, now());
  return reply;
}

export async function submit(user, task, answer) {
  touch(user.id);
  const r = await evaluate(task, answer);
  db.prepare('INSERT INTO submissions(user_id,task,answer,verdict,score,feedback,created) VALUES(?,?,?,?,?,?,?)')
    .run(user.id, task, answer, r.verdict, r.score, r.feedback, now());
  return r;
}

export function progress(userId) {
  const rows = db.prepare('SELECT task, verdict, score, feedback FROM submissions WHERE user_id=? ORDER BY id').all(userId);
  const best = {};
  for (const r of rows) if (!best[r.task] || r.verdict === 'accepted') best[r.task] = r;
  return best;
}
