# Okul Kulüp Yönetim Sistemi (Club Management System)

Bu proje, öğrencilerin okul kulüplerine kayıt olmasını, etkinlikleri takip etmesini ve yöneticilerin kulüp faaliyetlerini organize etmesini sağlayan **Full-Stack** bir web uygulamasıdır. 

Bir siber güvenlik ve yazılım analisti adayı olarak bu projeyi; **modern web mimarisini (Frontend & Backend haberleşmesi)** derinlemesine kavramak ve **güvenli yazılım geliştirme (Secure Coding)** pratiklerini gerçek bir senaryoda uygulamak amacıyla geliştirdim.

## Siber Güvenlik ve Mimari Yaklaşımlar
Sadece çalışan bir kod yazmak yerine, güvenli ve izole bir sistem inşa etmeye odaklanılmıştır:
* **Sır Yönetimi (Secret Management):** MongoDB veritabanı bağlantıları ve Google API anahtarları gibi hassas veriler `.env` dosyalarında izole edilmiş ve `.gitignore` politikalarıyla GitHub'a sızması (Credential Leakage) engellenmiştir.
* **Olay Müdahalesi (Incident Response):** Geliştirme sürecinde CI/CD ve versiyon kontrol aşamalarında yaşanabilecek olası sızıntılara karşı "Key Rotation" (Anahtar Döndürme) ve Git geçmişi temizleme protokolleri başarıyla uygulanmıştır.
* **Modüler Yapı (Separation of Concerns):** Backend ve Frontend mimarileri birbirinden tamamen izole edilerek güvenli bir veri akışı (API Gateway) sağlanmıştır.
* **Yapay Zeka Entegrasyonu:** Geliştirme sürecinde AI kod asistanları kullanılmış, ancak üretilen kodlar güvenlik ve performans süzgecinden geçirilerek sisteme kontrollü bir şekilde entegre edilmiştir.

## Kullanılan Teknolojiler

**Frontend:**
* React.js
* HTML5 / CSS3

**Backend & Veritabanı:**
* Node.js & Express.js
* MongoDB Atlas (NoSQL)
* Google API Entegrasyonu

**Güvenlik & Operasyon:**
* Git & GitHub (Versiyon Kontrolü)
* Environment Variables (Çevre Değişkenleri İzolasyonu)

## Kurulum ve Çalıştırma (Geliştiriciler İçin)

Projeyi kendi lokal ortamınızda güvenli bir şekilde çalıştırmak için aşağıdaki adımları izleyin:

**1. Depoyu Klonlayın:**
```bash
git clone [https://github.com/ensaryldrm/kulup-sistemi.git](https://github.com/ensaryldrm/kulup-sistemi.git)
```

**2. Backend Kurulumu:**
```bash
cd backend
npm install
```
*(Not: Güvenlik politikaları gereği `.env` dosyası repoda bulunmamaktadır. `backend` dizini içine kendi MongoDB URI ve Google API Key'inizi içeren bir `.env` dosyası oluşturmalısınız.)*
```bash
npm start
```

**3. Frontend Kurulumu:**
```bash
cd ../frontend
npm install
npm start
```

## Geliştirici
**Ensar Yıldırım**
*Siber Güvenlik Meraklısı & Full-Stack Geliştirici*
* [LinkedIn Profilim](https://www.linkedin.com/in/ensaryldrm/)
* [TryHackMe Profilim](https://tryhackme.com/p/EnsarYldrm)
