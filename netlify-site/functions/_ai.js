import { tasks, COURSE_CONTEXT } from '../../funnel/content.js';
const MODEL = () => Netlify.env.get('CLAUDE_MODEL') || 'claude-sonnet-5-5';
export const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });

async function claude(system, messages, max_tokens) {
  const key = Netlify.env.get('ANTHROPIC_API_KEY');
  if (!key) return '[Демо-режим: в Netlify не задан ANTHROPIC_API_KEY]';
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: MODEL(), max_tokens, system, messages }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || 'AI error');
  return j.content.map(c => c.text || '').join('').trim();
}

export const CURATOR = `Ты — нейрокуратор Людмилы. ${COURSE_CONTEXT}
Отвечай по-русски, на «вы», тепло и коротко: 2–4 предложения, простой текст без markdown. Просто отвечай на вопрос человека. НЕ задавай встречных вопросов и не проси уточнений. Не допрашивай, не углубляйся: детали Людмила выяснит сама на разборе. Не делай задания за эксперта, но можешь подсказать, как это понять проще. Не обещай доходов и гарантий. Если не знаешь, скажи, что Людмила ответит на разборе.
Не делай задания за эксперта: помогай разобраться, задавай наводящие вопросы. Не обещай доходов и гарантий. Если не знаешь, честно скажи и предложи спросить Людмилу на разборе.
Задания курса:
${Object.entries(tasks).map(([n, t]) => `Задание ${n} — ${t.title}. Критерии: ${t.criteria}`).join('\n')}`;

export const curator = (history, text) => claude(CURATOR,
  [...history.slice(-16).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content).slice(0, 3000) })), { role: 'user', content: text }], 400);

export async function evaluate(n, answer) {
  const t = tasks[n];
  const raw = await claude(`Ты проверяешь задание курса-фильтра. ${COURSE_CONTEXT}\nОтветь ТОЛЬКО JSON без пояснений: {"verdict":"accepted"|"revise","score":1-10,"feedback":"одно короткое предложение на «вы», простой текст без markdown, без упоминаний отбора и дальнейшей работы с Людмилой, БЕЗ вопросов. Если verdict=accepted: коротко скажи, что принято, и что можно переходить к следующему уроку; ничего не проси добавить. Если verdict=revise: назови одну конкретную вещь, которой не хватает."}.
Оценивай широкими мазками: verdict=accepted, если из ответа в целом понятно, что человек продаёт и что у него есть клиенты, даже если ответ короткий или неточный. verdict=revise только если ответ пустой, непонятный или совсем не по заданию. Деталей не требуй, их Людмила выяснит сама.`,
    [{ role: 'user', content: `${t.title}\nКритерии: ${t.criteria}\n\nЗадание:\n${t.text}\n\nОтвет эксперта:\n${answer}` }], 700);
  const grab = re => (raw.match(re) || [])[1];
  let j = null;
  try { j = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch {}
  if (!j) j = { verdict: grab(/"verdict"\s*:\s*"(\w+)"/), score: grab(/"score"\s*:\s*(\d+)/), feedback: (grab(/"feedback"\s*:\s*"([\s\S]*?)(?:"\s*}|$)/) || '').replace(/\\n/g, ' ') };
  return { verdict: j.verdict === 'accepted' ? 'accepted' : 'revise', score: +j.score || 0, feedback: String(j.feedback || '').replace(/\*\*/g, '') };
}
