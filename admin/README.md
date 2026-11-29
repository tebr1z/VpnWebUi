# Vexira VPN yönetim paneli

React + TypeScript + Vite. SSH ile WireGuard kurulumu, canlı kurulum takibi, sunucu / kullanıcı / konum yönetimi ve uygulama ayarları.

Kurulum ve API yapılandırması için [backend kurulum rehberi](https://github.com/tebr1z/VexiraVpnBackend/blob/main/docs/SETUP.md) dosyasını kullanın.

```powershell
npm ci
npm run dev
npm run build
```

Varsayılan API yolu `/api`. Geliştirmede Vite, istekleri `http://127.0.0.1:5000` adresine iletir. Ayrı API için `.env.example` dosyasına bakın. Üretim çıktısı `dist/`; Express backend aynı origin üzerinden bu klasörü sunabilir.

Tarayıcı QA için `Server/tests/preview.js` yalnızca sahte test verisi sunar ve gerçek SSH işlemi yapmaz. Bu test sunucusunu üretimde çalıştırmayın.

Backend `.env`: `WEB_DIST_PATH=../VpnWebUi/admin/dist` (yan yana checkoutlar için). Bu panel web reposunun kök dizinindeki Next.js tanıtım sitesinden bağımsızdır.
