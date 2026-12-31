# 001: QA Lab ("Yayın Kararı")

## Amaç
Ziyaretçi küçük bir deneme mağazasında hataları bulur, gerçek testleri çalıştırır ve sürümün yayına çıkıp çıkmayacağına karar verir. Böylece sitenin sahibi QA becerisini anlatmak yerine gösterir. Level, EXP/XP ve rozet yoktur; görev listesi vardır.

"(ayrıntı)" ile biten satırlar uygulama ayrıntısıdır: gerekirse aynı davranışı koruyan başka bir çözüm seçilebilir. Öteki satırlar üründür, değiştirilmez.

## Yanlış anlaşılmaması gerekenler
1. **Mağazadaki dört hata bilerek konmuştur.** Düzeltilmez, denetimde bulgu sayılmaz. Hatalı davranış birim testiyle sabitlenir.
2. **Sitedeki `run-tests` üç FAIL göstermelidir.** Bu, repodaki CI testlerinin kırmızı olması demek değildir: CI yeşil kalır ve "sitedeki koşucu 3 PASS, 3 FAIL verir" diye doğrular.
3. **Dördüncü hata (indirim hesabı) testlerde bilerek kapsam dışıdır.** Koşucuya yedinci kontrol eklenmez.
4. **Sonuç ekranı "doğru" ya da "yanlış" demez** ve site sahibinin ne karar vereceğini söyleyen bir kutu konmaz.
5. Hatalar yalnız deneme mağazasındadır; sitenin geri kalanı düzgün çalışır.
6. Bu iş `qa-lab` dalında toplanır. `main`'e birleşme siteyi yayınlar ve ayrı onay ister (aşağıda "Yayın").

## 1. Yer ve giriş
- Oyun `/qa-lab` sayfasındadır; sol menüde `qa_lab` adıyla görünür.
- Ana sayfada "Görevi Başlat" düğmesinin yerine "CV İndir" gelir. Ayrıca `/qa-lab`'a giden küçük bir kart: "Yayın kararını sen ver, 3 dakika".
- Sayfalarda gezinen hata ikonları her yerden kalkar. Terminal, Ctrl+K paleti ve IDE görünümü kalır.
- Sağ panel bütün sayfalarda kalır ve ziyaretçinin profili olur: ad (boşsa "Misafir"), karakter, alt rol, görev listesi, bulgular/karar/rapor özeti, iletişim, sıfırla. CV düğmesi panelde yoktur.
- CV düğmesi, masaüstü (`md`, 768 px ve üstü): sol menü hep görünür ve her sayfadaki tek görünür CV düğmesi oradadır. Ana sayfadaki ve Hakkında sayfasındaki düğme `md:hidden` (`display: none`) olduğundan görünmez.
- CV düğmesi, telefon (768 px altı): menü kapalıyken yalnız ana sayfada ve Hakkında sayfasında görünür, öteki sayfalarda CV düğmesi görünmez. Menü açılınca içindeki CV düğmesine her sayfadan ulaşılır.
- Hesap yoktur. Veri yalnız `localStorage`'dadır, yenilemede kaybolmaz; panel bunu ziyaretçiye söyler.
- Telefonda panel üst düğmeden açılır; kupa yerine profil ikonu.
- Karakter seçmeden devam edilebilir, hiçbir şey kilitli değildir. CV ve iletişim oyundan bağımsız açıktır.

Karakterler iki sütun, dört sıra dizilir. Alt rol isteğe bağlıdır; yalnız profilde görünür ve role özel ipucu verir.

| Kimlik (ayrıntı) | Karakter | Alt roller |
|---|---|---|
| `lead` | Lider | Tech Lead, Team Lead, Engineering Manager, CTO |
| `dev` | DEV | FE, BE, FS |
| `qa` | QA | Manuel, Otomasyon, QA Lead |
| `analyst` | Analist | Business, Data, Sistem |
| `pm` | PM | Proje yöneticisi, Scrum Master |
| `po` | PO | yok |
| `hr` | İK | İşe alım uzmanı, İK yöneticisi |
| `other` | Diğer | Öğrenci, Tasarımcı, DevOps |

İpucu örnekleri: FE arayüze, BE hesaplamaya yönlendirilir. DEV ipucunda rollback'in ne zaman yetmeyeceği de geçer (ör. veritabanı değiştiyse).

## 2. Görev listesi
Ortak altı görev:

| Görev | Ne zaman biter |
|---|---|
| Karakterini seç | Karakter seçilince |
| Kuralları oku | Mağazanın dört kuralı açılınca |
| İlk hatayı bul | Kurala uymayan bir davranış doğru raporlanınca |
| Testleri çalıştır | `run-tests` sonucu görülünce |
| Önemini belirle | En az bir bulgu varken bütün bulgulara kritik, orta ya da düşük denince |
| Yayın kararını ver | "Yayınla" ya da "Durdur" denince |

Role özel yedinci görev:

| Karakter | Görev | Ne zaman biter |
|---|---|---|
| QA | Dört hatanın hepsini bul | Dört farklı bulgu raporlanınca |
| DEV | Bir hatanın kök nedenini terminalde göster | `inspect` ekranında sorunlu satır seçilince |
| Analist | Her bulguyu bozduğu kuralla eşleştir | En az iki farklı bulgu doğru kuralla raporlanınca (ayrıntı) |
| PO | Kullanıcıya en çok zarar veren hatayı seç | Bulgulardan biri seçilince |
| PM | Yayından önce mutlaka düzelmesi gerekeni seç | Bulgulardan biri seçilince |
| Diğer | İstediği bir rolün görevini dener | Seçtiği rolün özel görevi bitince |

Kısa listeler (yalnız bunlar, ortak liste eklenmez):
- **Lider (4):** karakterini seç; hazır bulguları incele; canlıdaki sürüm için kararını ver; raporu gör.
- **İK (3):** karakterini seç; öne çıkan bir projeyi aç; örnek raporu gör.

Karakter seçilmediyse ortak altı görev görünür (ayrıntı). Sıra yalnız öneridir. Puan yerine işaret ve "4/7 tamam" yazısı vardır; payda listenin uzunluğudur (Lider'de 4, İK'da 3). CV indirmek ve dil değiştirmek görev değildir. Rol değişince ortak görevlerdeki ilerleme korunur.

## 3. Deneme mağazası ve hatalar
"Deneme mağazası, gerçek satış yok" yazısı görünür.

- Ürünler: Kulaklık 400 TL (stokta), Klavye 600 TL (stokta), Mouse 250 TL (tükendi). Kargo 50 TL.
- Kuponlar: `YENIYIL10` (%10, geçerli), `ESKI20` (%20, süresi dolmuş).
- Ayrıntı: her üründen en çok bir adet; boş sepette toplam 0, kargo 0 ve kupon alanı kapalı; aynı anda tek kupon; para birimi iki dilde de TL.

| Kimlik (ayrıntı) | Kural | Gizli hata |
|---|---|---|
| `stock` | Stokta olmayan ürün sepete eklenemez | Tükenen ürün eklenebiliyor |
| `expiry` | Süresi dolan kupon kabul edilmez | `ESKI20` kabul ediliyor |
| `minimum` | Kupon 500 TL ve üzeri ara toplamda geçer (500 dahil, kargo hariç) | 500 TL altında da geçiyor |
| `discount` | İndirim yalnız ürünlere uygulanır, kargoya uygulanmaz | Kargoya da uygulanıyor |

Test verisi:

| Sepet | Kupon | Kurala göre | Mağazanın gösterdiği | Bozulan kural |
|---|---|---|---|---|
| Kulaklık | yok | 450 | 450 | yok |
| Klavye | yok | 650 | 650 | yok |
| Kulaklık + Klavye | yok | 1050 | 1050 | yok |
| Klavye | `YENIYIL10` | 590 | 585 | `discount` |
| Kulaklık + Klavye | `YENIYIL10` | 950 | 945 | `discount` |
| Kulaklık | `YENIYIL10` | kupon reddedilir, 450 | kupon kabul, 405 | `minimum`, `discount` |
| Klavye | `ESKI20` | kupon reddedilir, 650 | kupon kabul, 520 | `expiry`, `discount` |
| Kulaklık | `ESKI20` | kupon reddedilir, 450 | kupon kabul, 360 | `expiry`, `minimum`, `discount` |
| Mouse | yok | ürün eklenemez | eklendi, 300 | `stock` |

Bildirme:
- Ziyaretçi hatayı önce sepette oluşturur, sonra bozulan kuralı seçip bildirir. Seçtiği kural o anki sepette bozuluyorsa bulgu kabul edilir.
- Sepette o hata yoksa "Başka bir sepet dene" yazar. Ceza yoktur. Hata yalnız tükenen ürün yüzünden sepette görünmüyorsa (Kulaklık + Mouse + kupon, `minimum`) bunun yerine ürünün çıkarılması istenir.
- Doğru bulgu, beklenen ve görünen sonuçla rapora eklenir. Aynı kural ikinci kez bildirilirse yeni bulgu açılmaz, "zaten raporda" denir.
- "İpucu" düğmesi henüz bulunmamış bir hataya yönlendirir, cevabı doğrudan söylemez.

## 4. Terminal ve testler
`run-tests` mağazanın kodunu tarayıcıda gerçekten çalıştırır; sabit PASS satırları kalkar. Dışarıya veri gitmez.

```
PASS  stoktaki ürün sepete eklenir
PASS  kuponsuz toplam doğru
PASS  geçerli kupon kabul edilir
FAIL  tükenen ürün eklenemez
FAIL  süresi dolan kupon reddedilir
FAIL  500 TL altında kupon geçmez
3 geçti, 3 kaldı
Kapsam dışı: indirim hesabı
```

| Komut | Ne yapar |
|---|---|
| `rules` | Dört kuralı gösterir |
| `run-tests` | Testleri çalıştırır |
| `inspect <hata>` | İlgili kod parçasını açar, ziyaretçi sorunlu satırı seçer |
| `status` | Görevleri ve bulguları listeler |
| `report` | Raporu açar |
| `rollback`, `hotfix` | Yalnız sürüm canlıdayken çalışır; değilse nedenini yazar |
| `help`, `goto`, `clear` | Kalır |
| `whoami` | Seçilen adı ve rolü yazar |

- `<hata>` değerleri: `stock`, `expiry`, `minimum`, `discount`.
- Sürüm iki durumda canlıdır: Lider senaryosu ve ziyaretçinin "Yayınla" kararından sonra. "Durdur", `rollback` ve sıfırla canlı durumunu bitirir (ayrıntı).
- Her adımın düğmesi de vardır; telefonda komut yazmadan oynanır.

## 5. Yayın kararı ve rapor
**Karar ekranı:** bulgular listelenir, her birine kritik, orta ya da düşük denir; sonra "Yayınla" ya da "Durdur" seçilir. Kısa neden isteğe bağlıdır.

Ekrandaki soru role göre değişir:

| Karakter | Soru |
|---|---|
| QA | Bu kanıtla yayına onay verir misin? |
| DEV | Önce hangi hatayı düzeltirsin? |
| Analist | Hangi kural ihlali yayını durdurur? |
| PO | Kullanıcı en çok hangisinden zarar görür? |
| PM | Tarihi mi korursun, düzeltmeyi mi beklersin? |
| Lider | Rollback, hotfix ya da yayında bırak? |
| Diğer, karakter yok | QA'nın sorusu; Diğer bir rolün görevini seçtiyse o rolün sorusu (ayrıntı) |

Soru yalnız başlığı değiştirir: Lider dışındaki herkes "Yayınla" ya da "Durdur" der. DEV, Analist, PO ve PM'de soruya cevap olarak bir bulgu da işaretlenebilir; işaretlemek zorunlu değildir (ayrıntı).

**Lider senaryosu:** yeni sürüm yayındadır, müşterilerden şikâyet gelir, dört bulgu hazır durur. Üç seçenek: Rollback (önceki sürüme dön), Hotfix (yayında kalsın, hemen düzeltilsin), Yayında bırak (riski kabul et, sonraki sürüme bırak). Nedenini yazabilir. Hazır bulgular ziyaretçinin kendi bulgularına karışmaz (ayrıntı).

**Diğer roller:** ziyaretçinin kritik dediği en az bir bulgu varken "Yayınla" denirse canlıdan hata haberi gelir; ziyaretçi rollback ya da hotfix seçer.

**Sonuç:** kararın neye yol açacağını anlatır. Bulunmamış hata kaldıysa sayısını söyler, hangileri olduğunu söylemez (ayrıntı).

**Rapor** tek sayfadadır: ad, rol, bulgular (kural, beklenen, görünen, önem), test sonucu, karar, neden. Test çalıştırılmadıysa ya da karar verilmediyse bunu yazar. Düğmeler:
1. **Raporu kopyala**
2. **Turan'a gönder:** ziyaretçinin kendi e-posta uygulaması rapor yazılı halde açılır; adres iletişim formunun bugün kullandığıdır.
3. **Projelere bak**

İK için örnek rapor hazır veriyle açılır ve üstünde "Örnek rapor" yazar.

## Genel kabul kriterleri
- TR ve EN birlikte; bütün oyun metinleri iki dilde. Saklanan veri dile bağlı metin değil, kimlik tutar.
- Baştan sona klavyeyle oynanır; telefonda yatay taşma yoktur.
- Eski XP, level, rozet, kapsam yüzdesi, eski görevler ve hata ikonu kodu kalmaz.
- Yeni npm paketi eklenmez. Sunucu, hesap ya da izleme eklenmez.
- `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e` yeşildir. Eski davranışı doğrulayan testler yeni davranışa göre güncellenir, silinip bırakılmaz.
- `sitemap.xml` ve canonical `/qa-lab` için eklenir.

## Yayın
`main`'e her birleşme Cloudflare Pages üzerinden turanaymis.com'u günceller. Bu yüzden kartların PR'ı `qa-lab` dalına açılır; `qa-lab`'ın `main`'e geçişi ayrı bir karttır ve site sahibinin yazılı onayını bekler.

## Kapsam dışı
LLM-as-a-Judge görevi ikinci sürüme bırakıldı.
