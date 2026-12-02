import Anthropic from '@anthropic-ai/sdk';
import { tasks, COURSE_CONTEXT } from './content.js';
import { db } from './db.js';

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;

const CURATOR = `Ты — нейрокуратор Людмилы. ${COURSE_CONTEXT}
Отвечай по-русски, по делу, на «вы», тепло, но без лести. Ответ не длиннее 5–6 предложений, простой текст без markdown и звёздочек. Задавай не больше 1–2 вопросов. Не проси данных, о которых задание не спрашивало. Если человек уже ответил достаточно, чтобы Людмила поняла его ситуацию на разборе, скажи это и предложи сдать или идти дальше, не затягивай разговор.
Не делай задания за эксперта: помогай разобраться, задавай наводящие вопросы. Не обещай доходов и гарантий. Если не знаешь, честно скажи и предложи спросить Людмилу на разборе.
Задания курса:
${Object.entries(tasks).map(([n, t]) => `Задание ${n} — ${t.title}. Критерии: ${t.criteria}`).join('\n')}`;

export async function curatorReply(userId, text) {
  if (!client) return '[Демо-режим: ключ ANTHROPIC_API_KEY не задан, куратор пока не подключён.]';
  const hist = db.prepare('SELECT role, content FROM messages WHERE user_id=? ORDER BY id DESC LIMIT 20').all(userId).reverse();
  const done = db.prepare('SELECT task, verdict FROM submissions WHERE user_id=? ORDER BY id').all(userId);
  const ctx = done.length ? `\nСданные задания этого человека: ${done.map(d => `№${d.task} (${d.verdict})`).join(', ')}.` : '';
  const res = await client.messages.create({
    model: MODEL, max_tokens: 1200, system: CURATOR + ctx,
    messages: [...hist, { role: 'user', content: text }],
  });
  return res.content.map(c => c.text || '').join('').trim();
}

export async function evaluate(task, answer) {
  if (!client) return { verdict: 'revise', score: 0, feedback: '[Демо-режим: ключ ANTHROPIC_API_KEY не задан, проверка недоступна.]', knows_product: false };
  const t = tasks[task];
  const res = await client.messages.create({
    model: MODEL, max_tokens: 1200,
    system: `Ты проверяешь задание курса-фильтра. ${COURSE_CONTEXT}\nОтветь ТОЛЬКО JSON без пояснений: {"verdict":"accepted"|"revise","score":1-10,"knows_product":true|false,"feedback":"разбор на русском на «вы», максимум 4 коротких предложения, простой текст без markdown, без упоминаний отбора и дальнейшей работы с Людмилой: что хорошо, что одно главное доработать. Не больше одного вопроса. Требуй только то, о чём задание прямо спрашивало; не проси новых данных, которых в задании не было"}.\nverdict=accepted, если ответ соответствует критериям настолько, чтобы Людмила поняла ситуацию человека на разборе. Идеала не требуй. knows_product=false, если эксперт не показал, что именно он продаёт и что это уже покупали.`,
    messages: [{ role: 'user', content: `${t.title}\nКритерии: ${t.criteria}\n\nЗадание:\n${t.text}\n\nОтвет эксперта:\n${answer}` }],
  });
  const raw = res.content.map(c => c.text || '').join('');
  try {
    const j = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
    return { verdict: j.verdict === 'accepted' ? 'accepted' : 'revise', score: +j.score || 0, feedback: String(j.feedback || ''), knows_product: !!j.knows_product };
  } catch { return { verdict: 'revise', score: 0, feedback: raw.slice(0, 1500), knows_product: false }; }
}
