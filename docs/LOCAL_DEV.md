# Lokal geliştirme

Site yalnız tarayıcıda çalışır: veritabanı, sunucu tarafı, Docker, `.env` dosyası ve seed adımı yoktur.

## Kurulum
Gerekenler: Node 22 (CI ile aynı ana sürüm) ve npm.

```bash
npm ci
npx playwright install chromium   # yalnız E2E testleri için, ilk kurulumda
```

## Başlatma
```bash
npm run dev
```
Site http://localhost:3000 adresinde açılır (`vite.config.ts`). Port doluysa Vite sıradaki boş portu kullanır ve adresi terminale yazar. Sunucu `0.0.0.0` üzerinde dinler, yani aynı ağdaki cihazlardan da açılabilir.

Yayındaki gibi derlenmiş hali görmek için `npm run build`, ardından `npm run preview` (http://localhost:4173).

## Testler
```bash
npm run typecheck   # tip denetimi
npm test            # Vitest birim testleri (tests/unit)
npm run build       # production derlemesi (dist/)
npm run test:e2e    # Playwright (tests/e2e), masaüstü ve telefon
```
Lint script'i yoktur.

`npm run test:e2e` siteyi kendisi derleyip 4173 portunda sunar. Lokalde 4173'te çalışan bir sunucu varsa testler onu kullanır ve bu klasördeki kodu denemez; testten önce o sunucuyu (ör. açık kalmış `npm run preview`) kapatın.

## Sıfırlama
**Tarayıcıda saklananlar** (`localStorage`, adres ve port başına ayrıdır):

| Anahtar | İçerik | Nasıl silinir |
|---|---|---|
| `qa-lab-progress` | QA Lab ilerlemesi (ad, karakter, bulgular, karar) | Profil panelindeki `Reset progress` (Türkçe: `İlerlemeyi sıfırla`) düğmesi |
| `site-language` | Seçilen dil | Tarayıcının site verilerini temizlemek |
| `matrix-intro-seen` | Açılış animasyonunun görüldüğü | Tarayıcının site verilerini temizlemek |

Hepsini birden silmek için tarayıcının geliştirici araçlarından o adresin site verilerini temizleyin.

**Kurulum ve üretilen dosyalar:** `node_modules/`, `dist/`, `test-results/` ve `playwright-report/` klasörlerini silip `npm ci` çalıştırın.
