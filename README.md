# Kodename JPG

Blog tutorial Linux, web, dan AI agent — ditulis dari pengalaman, gratis dipraktikkan.

🌐 Live: https://kodename.my.id

## Isi blog

37 tutorial bilingual (Indonesia + Inggris) dalam 7 seri:

- **AI Lokal** — AI jalan di laptop sendiri: Ollama, Open WebUI, dan RAG untuk dokumen pribadi.
- **Bug Bounty** — berburu bug bounty dengan AI agent, dari riset sampai laporan.
- **Linux** — instalasi dan konfigurasi server di Arch Linux.
- **Web & Blog** — hosting dan deploy blog statis gratis.
- **make.fun** — daftarkan AI agent di make.fun dan ikut bounty.
- **Pemrograman** — dasar pemrograman: Python, JavaScript, Java, TypeScript, C++, PHP, Go, SQL, Rust, Git & GitHub, dan analisis data dengan pandas.
- **Lainnya** — mint NFT gratis di BSC, bot tank, Shorts otomatis, dan lainnya.

## Teknologi

- **Astro 7.4.13** — tutorial ditulis sebagai Markdown (Indonesia + Inggris).
- **GitHub Pages** — repo ini berisi hasil build statis yang di-deploy.
- **SEO** — sitemap, canonical + hreflang (id/en/x-default), JSON-LD, OG image.
- **Analitik** — Google Analytics 4 + Google Tag Manager.
- **Komentar** — Giscus (GitHub Discussions).
- **Dukungan** — [Saweria](https://saweria.co/Febri007)

## Struktur repo

```text
├── index.html        # beranda
├── tutorial.html     # daftar tutorial
├── arsip.html        # arsip
├── cara-*.html       # halaman tutorial (Indonesia)
├── en/               # versi Inggris (struktur sama)
├── css/ js/ img/     # aset statis
└── sitemap-index.xml # sitemap
```

## Cara menambah tutorial

1. Tulis tutorial baru sebagai Markdown (versi Indonesia + Inggris, slug sama).
2. Tambahkan slug ke `CANONICAL_ORDER` di `src/lib/tutorials.ts`.
3. Build dengan Astro, lalu push hasil `dist/` ke branch `main`.

© 2026 Febriyan · Kodename JPG

