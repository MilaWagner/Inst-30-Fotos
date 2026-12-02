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
Отвечай по-русски, по делу, на «вы», тепло, но без лести. Ответ не длиннее 5–6 предложений, простой текст без markdown и звёздочек. Задавай не больше 1–2 вопросов. Не проси данных, о которых задание не спрашивало. Если человек уже ответил достаточно, чтобы Людмила поняла его ситуацию на разборе, скажи это и предложи сдать или идти дальше, не затягивай разговор.
Не делай задания за эксперта: помогай разобраться, задавай наводящие вопросы. Не обещай доходов и гарантий. Если не знаешь, честно скажи и предложи спросить Людмилу на разборе.
Задания курса:
${Object.entries(tasks).map(([n, t]) => `Задание ${n} — ${t.title}. Критерии: ${t.criteria}`).join('\n')}`;

export const curator = (history, text) => claude(CURATOR,
  [...history.slice(-16).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content).slice(0, 3000) })), { role: 'user', content: text }], 900);

export async function evaluate(n, answer) {
  const t = tasks[n];
  const raw = await claude(`Ты проверяешь задание курса-фильтра. ${COURSE_CONTEXT}\nОтветь ТОЛЬКО JSON без пояснений: {"verdict":"accepted"|"revise","score":1-10,"feedback":"разбор на русском на «вы», максимум 4 коротких предложения, простой текст без markdown, без упоминаний отбора и дальнейшей работы с Людмилой: что хорошо, что одно главное доработать. Не больше одного вопроса. Требуй только то, о чём задание прямо спрашивало; не проси новых данных, которых в задании не было"}.\nverdict=accepted, если ответ соответствует критериям настолько, чтобы Людмила поняла ситуацию человека на разборе. Идеала не требуй.`,
    [{ role: 'user', content: `${t.title}\nКритерии: ${t.criteria}\n\nЗадание:\n${t.text}\n\nОтвет эксперта:\n${answer}` }], 800);
  try {
    const j = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
    return { verdict: j.verdict === 'accepted' ? 'accepted' : 'revise', score: +j.score || 0, feedback: String(j.feedback || '') };
  } catch { return { verdict: 'revise', score: 0, feedback: raw.slice(0, 1500) }; }
}
