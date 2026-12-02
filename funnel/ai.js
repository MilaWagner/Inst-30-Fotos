import Anthropic from '@anthropic-ai/sdk';
import { tasks, COURSE_CONTEXT } from './content.js';
import { db } from './db.js';

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;

const CURATOR = `Ты — нейрокуратор Людмилы. ${COURSE_CONTEXT}
Отвечай по-русски, на «вы», тепло и коротко: 2–4 предложения, простой текст без markdown. Просто отвечай на вопрос человека. НЕ задавай встречных вопросов и не проси уточнений. Не допрашивай, не углубляйся: детали Людмила выяснит сама на разборе. Не делай задания за эксперта, но можешь подсказать, как это понять проще. Не обещай доходов и гарантий. Если не знаешь, скажи, что Людмила ответит на разборе.
Не делай задания за эксперта: помогай разобраться, задавай наводящие вопросы. Не обещай доходов и гарантий. Если не знаешь, честно скажи и предложи спросить Людмилу на разборе.
Задания курса:
${Object.entries(tasks).map(([n, t]) => `Задание ${n} — ${t.title}. Критерии: ${t.criteria}`).join('\n')}`;

export async function curatorReply(userId, text) {
  if (!client) return '[Демо-режим: ключ ANTHROPIC_API_KEY не задан, куратор пока не подключён.]';
  const hist = db.prepare('SELECT role, content FROM messages WHERE user_id=? ORDER BY id DESC LIMIT 20').all(userId).reverse();
  const done = db.prepare('SELECT task, verdict FROM submissions WHERE user_id=? ORDER BY id').all(userId);
  const ctx = done.length ? `\nСданные задания этого человека: ${done.map(d => `№${d.task} (${d.verdict})`).join(', ')}.` : '';
  const res = await client.messages.create({
    model: MODEL, max_tokens: 400, system: CURATOR + ctx,
    messages: [...hist, { role: 'user', content: text }],
  });
  return res.content.map(c => c.text || '').join('').trim();
}

export async function evaluate(task, answer) {
  if (!client) return { verdict: 'revise', score: 0, feedback: '[Демо-режим: ключ ANTHROPIC_API_KEY не задан, проверка недоступна.]', knows_product: false };
  const t = tasks[task];
  const res = await client.messages.create({
    model: MODEL, max_tokens: 700,
    system: `Ты проверяешь задание курса-фильтра. ${COURSE_CONTEXT}\nОтветь ТОЛЬКО JSON без пояснений: {"verdict":"accepted"|"revise","score":1-10,"feedback":"одно короткое предложение на «вы», простой текст без markdown, без упоминаний отбора и дальнейшей работы с Людмилой, БЕЗ вопросов. Если verdict=accepted: коротко скажи, что принято, и что можно переходить к следующему уроку; ничего не проси добавить. Если verdict=revise: назови одну конкретную вещь, которой не хватает."}.
Оценивай широкими мазками: verdict=accepted, если из ответа в целом понятно, что человек продаёт и что у него есть клиенты, даже если ответ короткий или неточный. verdict=revise только если ответ пустой, непонятный или совсем не по заданию. Деталей не требуй, их Людмила выяснит сама. knows_product=false, если эксперт не показал, что именно он продаёт и что это уже покупали.`,
    messages: [{ role: 'user', content: `${t.title}\nКритерии: ${t.criteria}\n\nЗадание:\n${t.text}\n\nОтвет эксперта:\n${answer}` }],
  });
  const raw = res.content.map(c => c.text || '').join('');
  const grab = re => (raw.match(re) || [])[1];
  let j = null;
  try { j = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch {}
  if (!j) j = { verdict: grab(/"verdict"\s*:\s*"(\w+)"/), score: grab(/"score"\s*:\s*(\d+)/), feedback: (grab(/"feedback"\s*:\s*"([\s\S]*?)(?:"\s*}|$)/) || '').replace(/\\n/g, ' ') };
  return { verdict: j.verdict === 'accepted' ? 'accepted' : 'revise', score: +j.score || 0, feedback: String(j.feedback || '').replace(/\*\*/g, ''), knows_product: !!j.knows_product };
}
