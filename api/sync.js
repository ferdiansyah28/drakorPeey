// Vercel Serverless Function: GET/PUT /api/sync
// Env yang dibutuhkan: SYNC_KEY (kode rahasia buatan sendiri) + kredensial Upstash Redis
// (KV_REST_API_URL / KV_REST_API_TOKEN atau UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN,
// otomatis ditambahkan Vercel saat database dihubungkan ke project).
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const tok = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const key = process.env.SYNC_KEY;
  if (!url || !tok || !key) return res.status(500).json({ error: 'Sinkron belum disetel' });
  if (req.headers['x-sync-key'] !== key) return res.status(401).json({ error: 'Kode salah' });

  const cmd = async a => (await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + tok, 'content-type': 'application/json' },
    body: JSON.stringify(a)
  })).json();

  try {
    if (req.method === 'GET') {
      const r = await cmd(['GET', 'drakor-ferdy']);
      return res.status(200).json(r.result ? JSON.parse(r.result) : {});
    }
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b || typeof b.t !== 'number' || !b.d || typeof b.d !== 'object') return res.status(400).json({ error: 'Data tidak valid' });
      const s = JSON.stringify({ t: b.t, d: b.d });
      if (s.length > 900000) return res.status(413).json({ error: 'Data terlalu besar' });
      await cmd(['SET', 'drakor-ferdy', s]);
      return res.status(200).json({ ok: 1 });
    }
    return res.status(405).json({ error: 'Metode tidak didukung' });
  } catch (e) {
    return res.status(500).json({ error: 'Terjadi kesalahan' });
  }
};
