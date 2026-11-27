# turan-portfolio

Turan Aymış'ın kişisel portfolyo sitesi (Software QA Engineer): profil, deneyim, yetkinlikler, projeler, iletişim. TR/EN içerik, terminal/komut paleti/oyunlaştırma gibi etkileşimli öğeler. Canlı: https://www.turanaymis.com — Repo: https://github.com/TuranAymis/turan-portfolio

## Stack
- Dil/framework: React 19 + TypeScript 5.8, Vite 6, Tailwind CSS 3 (PostCSS), React Router 7 (BrowserRouter), react-helmet-async (SEO), lucide-react
- Paket yöneticisi: npm (`.npmrc`: `legacy-peer-deps=true`); Node 22 ile doğrulandı (`nvm use 22`)
- Yayın: Netlify (`public/_redirects` ile SPA yönlendirmesi)

## Komutlar
- Kurulum: `npm ci`
- Çalıştır: `npm run dev`
- Test: `npm test` (Vitest birim testleri, `tests/unit`), `npm run test:e2e` (Playwright, `tests/e2e`; production build'i kendisi derleyip 4173'te sunar; ilk kurulumda `npx playwright install chromium`)
- Typecheck/build: `npm run typecheck`, `npm run build` (çıktı `dist/`), `npm run preview`. Lint script'i yok.
- CI: `.github/workflows/ci.yml` (push/PR: typecheck, unit, build, E2E). Yayın Netlify'dan ayrıca yapılır.

## Yapı
Kök dizinde düz yapı (`src/` yok):
- `pages/` — Home, About, Experience, Skills, Projects, Contact sayfaları
- `components/` — Terminal, CommandPalette, Sidebar, MainLayout, SEO, oyun/bug katmanları, `ui/`
- `context/`, `hooks/` — durum yönetimi (App, Locale, Terminal, Game, Bug) ve ilgili hook'lar
- `data/content.ts` — TR/EN içerik verisi (metin değişiklikleri buradan)
- `utils/` — iletişim formu ve test-suite işleyicileri
- `public/` — favicon, og görseli, `resume.pdf` (CV), `sitemap.xml`, `robots.txt`, `_redirects`

## Konvansiyonlar
- İçerik değişiklikleri `data/content.ts` üzerinden; TR ve EN birlikte güncellenir.
- CV değişikliği: `public/resume.pdf`. Sayfa/URL eklenince `sitemap.xml` ve sayfa başına canonical URL (SEO bileşeni) güncellenir.
- Repo public: gizli anahtar ve `.env` commit edilmez.
- Yeni npm paketi eklemeden önce sor.
- İçerik/SEO değişince testler güncellenir (`tests/unit/content.test.ts` CV verilerini ve EN/TR eşitliğini, `tests/e2e/site.spec.ts` sayfaları ve SEO etiketlerini doğrular).
- Dil seçici iki yerde: masaüstü üst çubuğu (`hidden md:flex`) ve mobil başlık (`md:hidden`); E2E testleri görünür olanı kullanır (`select:visible`).

## Trello
- Pano: **Project Lab** — `6a5dc1043858581afd499798` — https://trello.com/b/LIRKwcEL/project-lab
- Kart önekleri: `Portfolio | Görev`. Renkli etiket kullanılmaz.
- Sütunlar, kodla–test et–kapat akışı ve ACTION REQUIRED filtresi: kök `projectLab/CLAUDE.md`.
