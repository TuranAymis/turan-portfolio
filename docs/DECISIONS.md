# Kararlar

Yalnız repoda yazılı ya da kodda/git geçmişinde görünen kararlar. Yeni teknik kararlar bu tabloya eklenir.

| Tarih | Karar | Neden | Alternatif | Kaynak |
| --- | --- | --- | --- | --- |
| – | React 19 + TypeScript + Vite 6, react-helmet-async (SEO), lucide-react | Etkileşimli tek sayfa uygulaması, sayfa başına SEO | – | `package.json`, `AGENTS.md` |
| 07.12.2025 | `.npmrc` ile `legacy-peer-deps=true` | Netlify kurulumunda peer bağımlılık çakışması | – | `.npmrc`, commit `bedc65f` |
| 13.07.2026 | Tailwind CDN yerine Tailwind 3 + PostCSS build | Derleme zamanı CSS, CDN import map'inin kaldırılması | Tailwind CDN | commit `7ec91e3`, `tailwind.config.js`, `postcss.config.js` |
| 13.07.2026 | BrowserRouter + Netlify SPA yönlendirmesi, sayfa başına canonical URL | Temiz URL'ler ve SEO | HashRouter | commit `89dc344`, `public/_redirects` |
| – | Yayın Netlify'da, git bağlantılı (repo içinde deploy adımı yok) | `main` push'u siteyi yayınlar | – | `AGENTS.md`, Windows deploy tablosu |
| 30.09.2026 | Vitest birim + Playwright E2E, GitHub Actions CI (typecheck, unit, build, e2e) | İçerik/SEO regresyonlarını yakalamak | – | commit `9870b6a`, `.github/workflows/ci.yml` |
| 01.10.2026 | Açılış (boot) animasyonu yalnız ilk ziyarette | Tekrar ziyaretçiyi bekletmemek | Her ziyarette göstermek | commit `daef983`, `docs/PRODUCT_ANALYSIS.md` |
| – | İçerik TR/EN birlikte `data/content.ts` içinde | Tek kaynaktan iki dil | – | `AGENTS.md`, `tests/unit/content.test.ts` |
| – | Yeni npm paketi için önce onay | Proje kuralı (ortak kuraldan daha sıkı) | – | `AGENTS.md` |

TODO (Turan): "–" tarihli kararların tarihi repoda yazılı değil.
