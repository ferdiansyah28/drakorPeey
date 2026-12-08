// Vercel Serverless Function: POST /api/profil  { judul, film }
// Butuh environment variable ANTHROPIC_API_KEY (opsional: CLAUDE_MODEL)
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Gunakan POST' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).json({ error: 'ANTHROPIC_API_KEY belum diatur' });

  // hanya terima permintaan dari website sendiri
  const origin = req.headers.origin || '';
  try {
    if (origin && new URL(origin).host !== req.headers.host) return res.status(403).json({ error: 'Ditolak' });
  } catch (e) { return res.status(403).json({ error: 'Ditolak' }); }

  const { judul, film } = req.body || {};
  if (typeof judul !== 'string' || !judul.trim() || judul.length > 100) {
    return res.status(400).json({ error: 'Judul tidak valid' });
  }

  const prompt = `Buat profil singkat untuk ${film ? 'film' : 'drama'} Korea berjudul "${judul.trim()}".
Balas HANYA dengan JSON valid tanpa markdown, dengan kunci:
- "tahun": string tahun tayang
- "pemeran": array berisi maksimal 4 nama pemeran utama
- "episode": string, misalnya "16 episode" (untuk film isi durasi, misalnya "120 menit")
- "platform": string tempat tayang/streaming utama
- "sinopsis": 2 sampai 3 kalimat dalam Bahasa Indonesia, tanpa spoiler
Jika tidak yakin pada suatu data, kosongkan (string kosong atau array kosong), jangan mengarang. Jika judul tidak dikenal, kosongkan semua.`;

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.CLAUDE_MODEL || 'claude-haiku-5-5',
        max_tokens: 600,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'Gagal menghubungi AI' });
    const data = await r.json();
    const text = (data.content || []).map(c => c.text || '').join('');
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return res.status(502).json({ error: 'Format tidak valid' });
    const j = JSON.parse(m[0]);
    res.status(200).json({
      tahun: String(j.tahun || ''),
      pemeran: Array.isArray(j.pemeran) ? j.pemeran.slice(0, 4).map(String) : [],
      episode: String(j.episode || ''),
      platform: String(j.platform || ''),
      sinopsis: String(j.sinopsis || '')
    });
  } catch (e) {
    res.status(500).json({ error: 'Terjadi kesalahan' });
  }
};
