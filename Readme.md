# Three.js + Next.js 3D Game (Neon Runner) with High Scores

Game 3D sederhana memakai three.js via @react-three/fiber (React renderer) dan Next.js App Router. High score disimpan via Prisma + SQLite.

# 🏃‍♂️ Neon Runner 3D

**Neon Runner 3D** adalah game sederhana berbasis web yang dibuat dengan **Next.js** dan **Three.js** (via `@react-three/fiber`).  
Pemain mengendalikan bola yang berlari di jalur neon, menghindari rintangan, melompat, dan dapat mengambil power-up.  
Skor akan bertambah seiring waktu dan otomatis tersimpan ke database jika pemain mengisi nama.

---

## ✨ Fitur
- 🎮 **Kontrol sederhana**
  - Keyboard: `← →` untuk pindah jalur, `↑ / Space` untuk lompat.
  - Mobile: swipe kiri/kanan/atas.
- 🔥 **Gameplay**
  - Skor naik seiring waktu.
  - Tabrakan dengan rintangan = **Game Over**.
  - Power-up bisa diambil untuk efek tertentu (misal invincible/speed boost).
- 📊 **Scoreboard online**
  - High score tersimpan di database.
  - Menampilkan daftar skor tertinggi pemain.
- 📱 **Responsif** — bisa dimainkan di desktop & mobile.
- 🔊 **Efek suara** saat lompat, ambil power-up, dan game over.

---

## 🛠️ Tech Stack
- **Next.js 14 (App Router)**
- **React 18**
- **Three.js + @react-three/fiber + @react-three/drei**
- **TailwindCSS** (UI & styling)
- **SQLite / Prisma** (opsi database bawaan)
- API Routes Next.js untuk `GET` / `POST` skor


## Menjalankan lokal
```bash
pnpm i   # atau npm i / yarn
pnpm prisma migrate dev --name init
pnpm dev
```
Akses di http://localhost:3000

## Variabel Lingkungan
- `DATABASE_URL` — default menggunakan SQLite `file:./prisma/dev.db`. Untuk Postgres, ganti di `.env` dan `schema.prisma` setting provider.

## Deploy
- Vercel + Neon (Postgres) atau Railway. Jalankan `prisma migrate deploy` saat build. Pastikan `DATABASE_URL` sudah diisi.

## Catatan Teknis
- HMR aman: prisma singleton di `lib/db.ts`.
- API route `GET /api/scores` & `POST /api/scores`.
- Game logic di `components/GameCanvas.tsx`.
- Scoreboard di `components/Scoreboard.tsx`.