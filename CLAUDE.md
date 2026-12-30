@AGENTS.md

## Proje kimliği

- GitHub proje kodu: `PORTFOLIO`. Issue başlığı: `[PORTFOLIO] [No] - Kısa Emir` (repo `TuranAymis/turan-portfolio`, proje Otonom Yazılım Merkezi #2). Etiket kullanılmaz.
- İş takibi yalnız GitHub Projects ve issue'lardadır; Trello ve Notion kullanılmaz (eski kayıtlar `docs/PRODUCT_ANALYSIS.md` arşiv bölümünde).
- Kök kurallar (GitHub Projects akışı, tam otonom git akışı, Karar Bekliyor kriterleri, bağımlılık kuralı): çalışma klasörü kökündeki `CLAUDE.md` → `otonom-merkez/claude/ortak-kurallar.md`.
- Repo herkese açık: issue ve PR metnine yerel yol, kişisel e-posta veya gizli bilgi yazılmaz.
- Merge güvenliği: site Cloudflare Pages'e git bağlantılı; `main`'e her push canlı yayına çıkar (repo içinde deploy adımı yok, `ci.yml` yalnız kalite kontrolü) → tabanı `main` olan PR merge edilmez, kart `Karar Bekliyor`.
- Toplama dalı: QA Lab kartlarının PR'ı `qa-lab` dalına açılır; bu dal yalnız önizleme adresini günceller. Şartname: `docs/specs/001-qa-lab.md`.
