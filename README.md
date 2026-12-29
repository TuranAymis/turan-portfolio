## Canlı Proje Özeti

**Durum (29 Aralık 2026):** Yayında (turanaymis.com, Netlify). Proje tamamlandı; bakım modunda, yalnız içerik güncellemesi. QA Lab yenilemesi `qa-lab` dalında sürüyor; canlı siteye henüz çıkmadı.

**Son Tamamlananlar:**
- 2027 içerik güncellemesi: yayındaki web ürünleri (DevToolbox, Kurala, To-Do: Quest) ve Medium yazıları eklendi, eskiyen bilgi ve kapalı bağlantılar çıkarıldı, bağlantı önizlemesi JavaScript'siz çalışıyor (29 Aralık 2026).
- İletişim adresi güncellendi (PR #2, 4 Aralık 2026).
- Notion iş analizi repoya taşındı, canlı özet eklendi (PR #1, 2 Aralık 2026).
- Portfolyo v5 CV'ye göre güncellendi (12 Kasım 2026).
- Açılış (boot) animasyonu yalnızca ilk ziyarette gösteriliyor (1 Ekim 2026).

**Senden Beklenenler:**
- Yapılacak bir iş yok; yalnız içerik güncellemesi olduğunda `data/content.ts` (TR ve EN birlikte) ve `public/resume.pdf` güncellenir.
- `main`'e merge canlı siteyi günceller: PR'ları sen onaylayıp merge edersin.

Ayrıntılı durum ve bakım notları: [`docs/PRODUCT_ANALYSIS.md`](docs/PRODUCT_ANALYSIS.md).

---

<div align="center">

# Turan Aymış — Personal Portfolio

Senior Software QA Engineer olarak deneyimlerimi, teknik yetkinliklerimi, projelerimi ve profesyonel geçmişimi sunduğum kişisel portfolyo web sitesi.

[English](#english) · [Türkçe](#türkçe) · [Live Website](https://www.turanaymis.com)

<br>

[![Website](https://img.shields.io/badge/Live_Website-turanaymis.com-0A66C2?style=for-the-badge&logo=googlechrome&logoColor=white)](https://www.turanaymis.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

</div>

---

## English

### About the project

This repository contains the source code of my personal portfolio website.

The website presents my professional background, Software QA experience, technical skills, projects, certifications, achievements, and contact information through an interactive and responsive interface.

**Live website:** [www.turanaymis.com](https://www.turanaymis.com)

### Features

- Professional profile and career summary
- Software QA skills and technology overview
- Work experience and project sections
- Certifications and achievements
- Turkish and English content
- Responsive design
- SEO metadata and structured data
- Contact and social media links

### Technology stack

- React 19
- TypeScript
- Vite 6
- React Router
- React Helmet Async
- Lucide React
- Tailwind CSS

### Local installation

#### Requirements

- Node.js
- npm

#### Setup

Clone the repository:

```bash
git clone https://github.com/TuranAymis/turan-portfolio.git
```

Enter the project directory:

```bash
cd turan-portfolio
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local address displayed in the terminal. The default Vite development address is usually:

```text
http://localhost:5173
```

### Production build

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

---

## Türkçe

### Proje hakkında

Bu repository, kişisel portfolyo web sitemin kaynak kodlarını içermektedir.

Web sitesinde profesyonel geçmişim, Software QA deneyimim, teknik yetkinliklerim, projelerim, sertifikalarım, başarılarım ve iletişim bilgilerim etkileşimli ve responsive bir arayüz üzerinden sunulmaktadır.

**Canlı site:** [www.turanaymis.com](https://www.turanaymis.com)

### Özellikler

- Profesyonel profil ve kariyer özeti
- Software QA yetkinlikleri ve kullanılan teknolojiler
- İş deneyimi ve proje bölümleri
- Sertifikalar ve başarılar
- Türkçe ve İngilizce içerik
- Responsive tasarım
- SEO meta etiketleri ve yapılandırılmış veriler
- İletişim ve sosyal medya bağlantıları

### Teknoloji yığını

- React 19
- TypeScript
- Vite 6
- React Router
- React Helmet Async
- Lucide React
- Tailwind CSS

### Yerel kurulum

#### Gereksinimler

- Node.js
- npm

#### Kurulum

Repository’yi klonlayın:

```bash
git clone https://github.com/TuranAymis/turan-portfolio.git
```

Proje klasörüne girin:

```bash
cd turan-portfolio
```

Bağımlılıkları yükleyin:

```bash
npm install
```

Development sunucusunu başlatın:

```bash
npm run dev
```

Terminalde gösterilen yerel adresi tarayıcıda açın. Vite’ın varsayılan development adresi genellikle şöyledir:

```text
http://localhost:5173
```

### Production build

Production build oluşturmak için:

```bash
npm run build
```

Production build’i yerel ortamda incelemek için:

```bash
npm run preview
```

---

## Lisans

Bu proje, kişisel portfolyo web sitemin kaynak kodu olarak geliştirilmektedir.
