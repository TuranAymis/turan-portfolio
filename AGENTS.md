# turan-portfolio

Turan Aymış'ın kişisel portfolyo sitesi (Software QA Engineer): profil, deneyim, yetkinlikler, projeler, iletişim. TR/EN içerik, terminal, komut paleti ve QA Lab gibi etkileşimli öğeler. Canlı: https://www.turanaymis.com — Repo: https://github.com/TuranAymis/turan-portfolio

## Stack
- Dil/framework: React 19 + TypeScript 5.8, Vite 6, Tailwind CSS 3 (PostCSS), React Router 7 (BrowserRouter), react-helmet-async (SEO), lucide-react
- Paket yöneticisi: npm (`.npmrc`: `legacy-peer-deps=true`); Node 22 ile doğrulandı (`nvm use 22`)
- Yayın: Cloudflare Pages, git bağlantılı (ayar panelde, repo içinde deploy adımı yok). `main` canlı siteyi, `qa-lab` dalı yalnız https://qa-lab.turan-portfolio.pages.dev önizlemesini günceller

## Komutlar
- Kurulum: `npm ci`
- Çalıştır: `npm run dev`
- Test: `npm test` (Vitest birim testleri, `tests/unit`), `npm run test:e2e` (Playwright, `tests/e2e`; production build'i kendisi derleyip 4173'te sunar; ilk kurulumda `npx playwright install chromium`)
- Typecheck/build: `npm run typecheck`, `npm run build` (çıktı `dist/`), `npm run preview`. Lint script'i yok.
- CI: `.github/workflows/ci.yml` (push/PR: typecheck, unit, build, E2E). CI yayın yapmaz; `main`'e her birleşme Cloudflare Pages'te canlıya çıkar.
- Kurulum, başlatma, testler ve sıfırlama adımları: [`docs/LOCAL_DEV.md`](docs/LOCAL_DEV.md).

## Yapı
Kök dizinde düz yapı (`src/` yok):
- `pages/` — Home, About, Experience, Skills, Projects, QaLab, Contact sayfaları
- `components/` — Terminal (komut düğmeleri, `inspect` kodu: TerminalPanel), CommandPalette, Sidebar, MainLayout, SEO, FeedbackModal, ProfilePanel (ad, karakter, görev listesi, iletişim, sıfırlama), QA Lab'ın karar ekranı (ReleaseDecision), Lider senaryosu (LeadScenario) ve raporu (ReleaseReport), `ui/`
- `context/`, `hooks/` — durum yönetimi (App, Locale, Terminal, Game) ve ilgili hook'lar. Üstte açılan her pencere ve menü klavye odağını `useDialogFocus` ile tutar
- `data/content.ts` — TR/EN içerik verisi (metin değişiklikleri buradan)
- `lab/` — QA Lab deneme mağazası, kural hesabı, test koşucusu ve tarayıcıda saklanan ilerleme (`progress.ts`), karakterler (`roles.ts`), görev listesi (`tasks.ts`), hata bildirme ve ipucu (`findings.ts`), yayın kararı ve Lider senaryosu (`release.ts`), `inspect`in gösterdiği gerçek kod (`ruleSource.ts`) (saf kod). `lab/storeRules.ts` içindeki dört hata bilerek konmuştur, düzeltilmez (`docs/specs/001-qa-lab.md`).
- `utils/` — terminal komutları (`terminalCommands.ts`; yardım, düğmeler ve palet bu listeyi kullanır), iletişim formu, test çıktısı, bulgu kanıtı (`cartEvidence.ts`) ve yayın raporu ile e-posta bağlantısı (`releaseReport.ts`) metinleri; seçilen dilin tarayıcıdaki kaydı (`languagePreference.ts`)
- `tests/` — `unit/` (Vitest) ve `e2e/` (Playwright, masaüstü ve telefon); `e2e/full-game.spec.ts` oyunu QA, Lider, İK olarak ve karaktersiz (yalnız klavyeyle) baştan sona oynar
- `public/` — favicon, og görseli, `profile.jpg` (profil fotoğrafı), `resume.pdf` (CV), `sitemap.xml`, `robots.txt`, `_redirects`

## Konvansiyonlar
- İçerik değişiklikleri `data/content.ts` üzerinden; TR ve EN birlikte güncellenir.
- CV değişikliği: `public/resume.pdf`. CV düğmesi masaüstünde sol menüde, telefonda ana sayfada ve Hakkında sayfasındadır. Sayfa/URL eklenince `sitemap.xml` ve sayfa başına canonical URL (SEO bileşeni) güncellenir.
- Repo public: gizli anahtar ve `.env` commit edilmez.
- Yeni npm paketi eklemeden önce sor.
- İçerik/SEO değişince testler güncellenir (`tests/unit/content.test.ts` CV verilerini ve EN/TR eşitliğini, `tests/e2e/site.spec.ts` sayfaları ve SEO etiketlerini doğrular).
- Dil seçici iki yerde: masaüstü üst çubuğu (`hidden md:flex`) ve mobil başlık (`md:hidden`); E2E testleri görünür olanı kullanır (`select:visible`).

## Dokümantasyon
- Canlı durum: `README.md` başındaki "Canlı Proje Özeti".
- İş analizi ve arşiv: `docs/PRODUCT_ANALYSIS.md`; teknik şartnameler: `docs/specs/`; kararlar: `docs/DECISIONS.md`.
