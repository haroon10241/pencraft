import { verifyToken } from './_auth.js';

export async function onRequestGet({ env }) {
  try {
    if (!env.DB) {
      return Response.json({ error: 'D1 DB binding missing' }, { status: 500 });
    }
    const { results } = await env.DB.prepare(
      'SELECT id, title, category, read_time AS readTime, date, cover, excerpt, content, gallery FROM posts ORDER BY created_at DESC'
    ).all();
    const posts = (results || []).map(r => ({
      ...r,
      gallery: JSON.parse(r.gallery || '[]')
    }));
    return Response.json({ posts });
  } catch (err) {
    return Response.json({ error: String(err.message || err) }, { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    if (!(await verifyToken(request, env))) {
      return Response.json({ error: 'Unauthorized - please log in again' }, { status: 401 });
    }
    if (!env.DB) {
      return Response.json({ error: 'D1 DB binding missing in Cloudflare Settings' }, { status: 500 });
    }
    const body = await request.json();
    const id = 'post-' + Date.now();
    const createdAt = Date.now();
    await env.DB.prepare(
      'INSERT INTO posts (id, title, category, read_time, date, cover, excerpt, content, gallery, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(
      id,
      body.title,
      body.category,
      body.readTime || '4 min read',
      body.date,
      body.cover || '',
      body.excerpt,
      body.content,
      JSON.stringify(body.gallery || []),
      createdAt
    ).run();
    return Response.json({ id, ok: true }, { status: 201 });
  } catch (err) {
    return Response.json({ error: String(err.message || err) }, { status: 500 });
  }
}

export async function onRequestPut({ request, env }) {
  try {
    if (!(await verifyToken(request, env))) {
      return Response.json({ error: 'Unauthorized - please log in again' }, { status: 401 });
    }
    if (!env.DB) {
      return Response.json({ error: 'D1 DB binding missing' }, { status: 500 });
    }
    const body = await request.json();
    await env.DB.prepare(
      'UPDATE posts SET title = ?, category = ?, read_time = ?, cover = ?, excerpt = ?, content = ?, gallery = ? WHERE id = ?'
    ).bind(
      body.title,
      body.category,
      body.readTime || '4 min read',
      body.cover || '',
      body.excerpt,
      body.content,
      JSON.stringify(body.gallery || []),
      body.id
    ).run();
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: String(err.message || err) }, { status: 500 });
  }
}

export async function onRequestDelete({ request, env }) {
  try {
    if (!(await verifyToken(request, env))) {
      return Response.json({ error: 'Unauthorized - please log in again' }, { status: 401 });
    }
    if (!env.DB) {
      return Response.json({ error: 'D1 DB binding missing' }, { status: 500 });
    }
    const { id } = await request.json();
    await env.DB.prepare('DELETE FROM posts WHERE id = ?').bind(id).run();
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: String(err.message || err) }, { status: 500 });
  }
}
