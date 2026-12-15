# FUTBOL IQ PRO — PWA başlangıç paketi

## İçerik
- `index.html`: mevcut uygulamanın telefon uyumlu arayüzü; API token'ı istemez.
- `manifest.webmanifest` + `sw.js`: ana ekrana kurulabilir PWA kabuğu ve çevrimdışı statik dosya önbelleği.
- `icons/`: uygulama simgesinin 192 ve 512 piksel sürümleri.
- `server.js`: football-data.org için aynı-kaynaklı, token'ı sunucuda tutan API proxy.

## Yerelde çalıştırma
1. Node.js 20 veya üstünü kur.
2. Hosting/terminal ortamında `FOOTBALL_DATA_TOKEN` değişkenini ayarla. Gerçek token'ı `.env.example` dosyasına veya kaynak koda yazma.
3. `npm start` komutunu çalıştır.
4. Tarayıcıda `http://localhost:3000` adresini aç.

PWA kurulumu için üretimde HTTPS gerekir. API anahtarı yalnızca sunucuda tutulur; tarayıcıya veya `localStorage`'a gönderilmez.

## Güvenlik notları
- Sunucu yalnızca izin verilen fikstür ve takım geçmişi GET uçlarını proxy eder.
- Basit IP istek sınırı ve upstream zaman aşımı vardır. Üretim ortamında ayrıca platform seviyesinde rate limit, log/izleme, secret manager ve uygun güvenlik başlıkları ekleyin.
- Demo verileri yalnızca API bağlantısı başarısız olduğunda `DEMO MODU` etiketiyle görünür.
- Servis sağlayıcının planı, kota ve lig erişimi değişebilir.
