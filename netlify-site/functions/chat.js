import { curator, json } from './_ai.js';
export const config = { path: '/api/chat' };
export default async (req) => {
  try {
    const { message, history = [] } = await req.json();
    const text = String(message || '').trim().slice(0, 4000);
    if (!text) return json({ error: 'empty' }, 400);
    return json({ reply: await curator(history, text) });
  } catch (e) { return json({ error: 'Ошибка, попробуйте ещё раз' }, 500); }
};
