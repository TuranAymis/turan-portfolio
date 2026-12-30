# Turan Aymış Portfolio — Ürün Analizi ve Doküman Arşivi

> **Kaynak:** Notion "Portfolio | Bitti" → "İş Analizi ve Ürün Dokümanları" (`425165d9bca981fda0d3ce2f63a216f4`). Ana sayfa: `2bc165d9bca9804789ccc8f24fd7a5d7`.
> **Arşiv tarihi:** 2026-12-02. Ana sayfa özeti 28 Kasım 2026; "Güncel Durum — 16.10.2026" alt belgesi 16 Ekim 2026 tarihli.
> **Kural:** Bu dosya yeni iş analizinin tek kaynağıdır. Notion sayfaları salt okunur arşiv olarak kalır.

## Güncel ürün (30 Aralık 2026)

Turan Aymış'ın Software QA portfolyosu: profil, deneyim, yetkinlikler, projeler ve iletişim; Türkçe ve İngilizce. Terminal, Ctrl+K komut paleti ve IDE görünümü vardır.

Etkileşimli bölüm **QA Lab ("Yayın Kararı")**, `/qa-lab` sayfasındadır. Amaç, site sahibinin QA becerisini anlatmak yerine göstermektir:

- Ziyaretçi bilerek hatalı bir deneme mağazasında (gerçek satış yok) kurala uymayan davranışları bulup bildirir.
- Testleri tarayıcıda gerçekten çalıştırır, bulgulara önem verir, sürüm için yayın kararını verir ve raporu görür. Sonuç "doğru" ya da "yanlış" demez, puan yoktur.
- Görev listesi seçilen karaktere göre değişir. Lider mağazayı oynamadan hazır bulgular üzerinden karar verir; İK öne çıkan bir projeye ve örnek rapora bakar.
- Hesap yoktur; ilerleme yalnız tarayıcıda (`localStorage`) durur. CV ve iletişim oyundan bağımsız açıktır.

Eski oyunlaştırma (XP, level, rozet, kapsam yüzdesi, sayfalardaki hata ikonları) kaldırılmıştır; yerini QA Lab almıştır. Kurallar, karakterler, görevler ve kapsam dışı işler: [`docs/specs/001-qa-lab.md`](specs/001-qa-lab.md).

Yayın: Cloudflare Pages, git bağlantılı. `main`'e birleşme turanaymis.com'u günceller.

## Bakım notları

- İçerik değişikliği `data/content.ts` üzerinden, TR ve EN birlikte
- CV değişikliği: `public/resume.pdf`; yeni sayfada `sitemap.xml` ve canonical güncellenir

---

# Arşiv (geçmiş kayıt)

Aşağıdaki bölümler yazıldıkları tarihin durumunu anlatır; güncel ürün yukarıdadır. Oyunlaştırma ve Netlify yayını gibi ifadeler artık geçerli değildir.

## Notion ana sayfa özeti (28 Kasım 2026, arşiv)

- **Durum:** Yayında.
- **Son tamamlananlar:** Açılış (boot) animasyonu yalnızca ilk ziyarette gösterilecek şekilde düzenlendi (1 Ekim 2026). Proje turanaymis.com adresinde yayında.
- **Alınan kritik kararlar:** Proje tamamlandı; aktif geliştirme yok, yalnızca içerik güncellemesi yapılır. Türkçe ve İngilizce içerik.
- **Karar ve test bekleyen noktalar:** Project Lab panosunda açık kart ve `ACTION REQUIRED` kartı yok.

---

## İş Analizi ve Ürün Dokümanları (Notion alt sayfası)

Turan Aymış QA portfolyosu oluştur. Vibe Coding ile yapılacak.

> Güncel durum: 16.10.2026

Proje bitti ve yayında: turanaymis.com. Aktif geliştirme yok, yalnızca içerik güncellemesi.

### Teknik

- Repo: TuranAymis/turan-portfolio (21 commit, `main`); çalışma ağacı temiz
- React 19 + TypeScript + Vite 6 + Tailwind CSS 3; Playwright testleri; Türkçe/İngilizce içerik
- Son değişiklik 01.10.2026: açılış (boot) animasyonu yalnızca ilk ziyarette gösteriliyor

### Notlar

- Trello'da bu proje için açık kart yok
- Yerel klasör: `turan-portfolio/` (proje CLAUDE.md dosyası yok)

## Tamamlanan İşler Arşivi (29 Ekim 2026 Öncesi)

Arşivlenen kart sayısı: 9. Kaynak: Trello Web and Games, DONE sütunu; son aktivite 2026-10-29 öncesi.

- Mobil | Dil seçiciyi mobilde erişilebilir yap (son aktivite: 2026-10-06)
- CI | GitHub Actions ile typecheck, unit ve E2E testlerini çalıştır (son aktivite: 2026-10-06)
- Yayın | Değişiklikleri commit edip GitHub'a gönder (son aktivite: 2026-10-06)
- UX | Açılış (Matrix intro) animasyonunu ziyaretçi için gözden geçir (son aktivite: 2026-10-06)
- Test | Vitest birim ve Playwright E2E testlerini yaz (son aktivite: 2026-10-06)
- Kalite | Typecheck hatalarını düzelt (son aktivite: 2026-10-06)
- İçerik | Portfolyoyu CV v4 ve GitHub bilgilerine göre güncelle (son aktivite: 2026-10-06)
- SEO | Çift canonical etiketi hatasını düzelt (son aktivite: 2026-10-06)
- İçerik | Yeni yetkinlik yüzdelerini gerçek seviyeye göre düzelt (son aktivite: 2026-10-06)

---

## Güncel Durum — 16.10.2026 (Notion `3fb165d9bca98141a336c0d1c12e5667`)

> Portfolyo tamamlandı ve yayında: turanaymis.com. Bakım modunda; içerik güncellemeleri dışında yapılacak iş yok.

### Teknik

- Repo: TuranAymis/turan-portfolio (21 commit, son 01.10.2026)
- React 19 + TypeScript, Vite 6, Tailwind 3, React Router 7, SEO (react-helmet-async); Netlify yayını
- Terminal, komut paleti, oyunlaştırma (sonradan kaldırıldı, yerine QA Lab geldi) ve TR/EN içerik

### Son yapılanlar

- İlk açılış animasyonu yalnız ilk ziyarette
- Mobil başlığa dil seçici
- Birim ve e2e testleri, CI (typecheck, unit, build, e2e)
- İçerik CV v4 ve GitHub'a göre güncellendi

### Bakım notları

Geçerli bakım notları yukarıdaki "Bakım notları" bölümündedir.

- Bu projenin Trello kartları artık Project Lab board'unda görünmüyor
