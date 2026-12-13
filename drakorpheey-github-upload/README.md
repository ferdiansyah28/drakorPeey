# Drakor List Ferdy

Koleksi pribadi K-Drama & film Korea milik Ferdy (191 judul dalam 6 genre) dengan interaksi modern:

- **Acak Drakor (Roulette / Slot Reel)** dengan animasi reel poster, suara tick opsional, dan konfeti.
- **Spotlight Command Palette (`Ctrl+K` / `⌘K`)** untuk pencarian kilat dan aksi cepat.
- **Mode Lorong 3D & Grid** lengkap dengan filter (`Semua`, `Serial`, `Film`, `Sudah Rating`, `Favorit`), tombol panah `‹`/`›`, dan drag mouse.
- **Ambient Glow & Topography** yang berubah warna mengikuti genre aktif.
- **Modal Profil Cinema** dengan navigasi prev/next (`←`/`→`), rating bintang + mood label, tombol favorit, dan copy rekomendasi.
- **Papan Klaper Tambah Drakor** + export/import JSON + sinkronisasi `localStorage` & Vercel `/api/sync`.

## File di Paket Ini
- `index.html` — Aplikasi utama (HTML + CSS + JS)
- `topography.js` — Latar kontur canvas interaktif dengan morph warna dinamis
- `profil-data.js` — Data profil lokal drakor

## Catatan Deploy ke GitHub / Vercel
- Kalau repo lama kamu sudah punya folder `api/` (misalnya `api/sync.js` atau `api/profil.js`), **biarkan folder `api/` tetap ada**, cukup timpa file `index.html`, `topography.js`, dan `profil-data.js`.
- Setelah commit & push ke GitHub, Vercel akan otomatis redeploy website kamu.
