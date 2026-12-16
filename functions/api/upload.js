import { verifyToken } from './_auth.js';

export async function onRequestPost({ request, env }) {
  if (!(await verifyToken(request, env))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const form = await request.formData();
  const file = form.get('file');
  if (!file || typeof file === 'string') {
    return Response.json({ error: 'No file provided' }, { status: 400 });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  const base64Data = btoa(binary);
  const ext = (file.name && file.name.split('.').pop()) || 'jpg';
  const key = `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  await env.DB.prepare(
    'INSERT INTO media (key, content_type, data, created_at) VALUES (?, ?, ?, ?)'
  ).bind(key, file.type || 'image/jpeg', base64Data, Date.now()).run();
  return Response.json({ url: `/api/media/${key}` });
}
