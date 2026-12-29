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
| 29.12.2026 | Proje kartlarında yalnız ziyaretçinin açabildiği bağlantılar; Orbit kartı (depoları özel) ve kod içermeyen Vento tanıtım deposu çıkarıldı, sürüm numarası yazılmıyor | Kırık bağlantı ve eskiyen bilgi bırakmamak | Kartı bağlantısız tutmak | `data/content.ts`, `tests/unit/content.test.ts` |
| 29.12.2026 | Deneyim kartlarındaki test kapsamı yüzdeleri kaldırıldı | CV'de ve LinkedIn'de dayanağı yok | Yüzdeleri tutmak | `data/content.ts`, `types.ts` |
| 29.12.2026 | `index.html` içinde `data-rh` işaretli statik og etiketleri; sayfa başına değerler yine `components/SEO.tsx`ten | LinkedIn ve WhatsApp önizlemesi JavaScript çalıştırmaz | Sunucu tarafı render | `index.html`, `components/SEO.tsx` |
| 29.12.2026 | QA Lab mağazası kural fonksiyonlarını parametre alır (`createStore(rules)`); bozulan kurallar mağazadan bağımsız ve ziyaretçinin gördüğü ara toplama göre hesaplanır | Aynı koşucu düzeltilmiş kurallarla da çalışır; tükenen ürünle 500 TL'yi geçen sepette `minimum` değil `stock` bozulmuş sayılır | Kuralları mağazaya gömmek; ara toplamı tükenen ürün olmadan hesaplamak | `lab/`, `tests/unit/lab.test.ts` |
| 29.12.2026 | QA Lab ilerlemesi tek `qa-lab-progress` anahtarında, `version: 1` ile saklanır; kayıt metin değil kimlik tutar. Bilinmeyen sürüm ya da bozuk JSON boş ilerleme sayılır, geçerli kayıttaki tanınmayan alan tek başına boşa döner | Site her durumda açılır, dil değişince kayıt geçerli kalır | Bozuk alanda bütün kaydı atmak | `lab/progress.ts`, `hooks/useGameState.ts`, `docs/specs/001-qa-lab.md` |
| 29.12.2026 | İlerleme bir `useEffect` içinde değil, güncelleme anında yazılır; sıfırlama anahtarı siler. Açılış animasyonunun `matrix-intro-seen` anahtarına dokunulmaz | Effect, sıfırlamadan hemen sonra boş kaydı yeniden yazardı; animasyon ilerleme değildir | Durumu effect ile eşitlemek | `lab/progress.ts`, `hooks/useGameState.ts`, `docs/specs/001-qa-lab.md` |
| 29.12.2026 | Görev listesi saklanmaz; `getTaskList(progress)` onu karakter ve ilerlemeden her seferinde hesaplar. `progress.ts`'teki yeni alanları sonraki kartlar doldurur: test/hata/rapor adımları, `mostHarmful`, `mustFix` ve karar | Karakter değişince ortak ilerleme kendiliğinden korunur, liste ile kayıt ayrışamaz | Biten görevleri kaydetmek | `lab/tasks.ts`, `lab/progress.ts`, `tests/unit/tasks.test.ts` |
| 29.12.2026 | Lider'in kararı ayrı alanda (`leadDecision`) durur | Lider senaryosunun seçenekleri farklı (`keep_live` var, `publish` ve `stop` yok); tek alanda karakter değişince geçersiz karar kalırdı | Tek `decision` alanı | `lab/progress.ts`, `docs/specs/001-qa-lab.md` |
| 29.12.2026 | Senin yerine karar: İK'nın "öne çıkan projeyi aç" görevi, Projeler sayfasında öne çıkan bir kartın bağlantısına tıklanınca biter | Kartlar aynı sayfada açık duruyor, ayrı proje sayfası yok; bağlantı tek açma eylemi | Sayfayı ziyaret edince bitirmek | `pages/ProjectsPage.tsx` |
| 29.12.2026 | QA Lab bulgusu, bildirildiği sepeti (ürün kimlikleri ve kupon kodu) saklar; beklenen ve görünen sonuç her gösterimde bu sepetten hesaplanır. Okunamayan sepet atılır, bulgu kalır; kayıt sürümü 1 kalır | Dil değişince kanıt da çevrilir, kayıt ile mağaza ayrışmaz, eski kayıtlar geçerli kalır | Metni ya da tutarları saklamak | `lab/progress.ts`, `lab/findings.ts`, `utils/cartEvidence.ts` |
| 29.12.2026 | Senin yerine karar: QA Lab sayfasındaki test düğmesi sonucu yalnız sayfada gösterir, terminali açmaz. Palet ve `run-tests` eskisi gibi terminale yazar | Terminal açılınca odağı alıyor ve telefonda ekranın büyük bölümünü örtüyor | Sonucu iki yerde birden göstermek | `pages/QaLabPage.tsx` |
| 29.12.2026 | Senin yerine karar: sepet yalnız mağazanın gösterdiği sonucu yazar; beklenen sonuç, hata doğru bildirilince bulguda çıkar | Beklenen tutar baştan görünürse hata kendini ele verir | Beklenen sonucu sepette göstermek | `pages/QaLabPage.tsx` |
| – | İçerik TR/EN birlikte `data/content.ts` içinde | Tek kaynaktan iki dil | – | `AGENTS.md`, `tests/unit/content.test.ts` |
| – | Yeni npm paketi için önce onay | Proje kuralı (ortak kuraldan daha sıkı) | – | `AGENTS.md` |

TODO (Turan): "–" tarihli kararların tarihi repoda yazılı değil.
