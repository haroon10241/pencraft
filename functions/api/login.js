import { createToken } from './_auth.js';

export async function onRequestPost({ request, env }) {
  try {
    const { password } = await request.json();
    const expected = env.ADMIN_PASSWORD || 'pencraft2026';
    if (password !== expected) {
      return Response.json({ error: 'Invalid passcode' }, { status: 401 });
    }
    const token = await createToken(expected);
    return Response.json({ token });
  } catch {
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }
}
