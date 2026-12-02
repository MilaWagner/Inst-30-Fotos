import { evaluate, json } from './_ai.js';
import { tasks } from '../../funnel/content.js';
export const config = { path: '/api/task' };
export default async (req) => {
  try {
    const { task, answer } = await req.json();
    const a = String(answer || '').trim().slice(0, 8000);
    if (!tasks[task]) return json({ error: 'Нет такого задания' }, 404);
    if (a.length < 30) return json({ error: 'Ответ слишком короткий' }, 400);
    return json(await evaluate(task, a));
  } catch (e) { return json({ error: 'Ошибка, попробуйте ещё раз' }, 500); }
};
