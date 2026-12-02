import { lessons, tasks, BOOKING_URL } from '../../funnel/content.js';
import { json } from './_ai.js';
export const config = { path: '/api/content' };
export default async () => json({ booking: BOOKING_URL, lessons, tasks: Object.fromEntries(Object.entries(tasks).map(([n, t]) => [n, { title: t.title, text: t.text, copy: t.copy }])) });
