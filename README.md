# Vexira VPN Web

Bu repo mevcut Next.js tanıtım sitesini ve VPN yönetim panelini içerir.

- Kök dizin: mevcut çok dilli Next.js tanıtım sitesi. `npm ci`, `npm run dev`; üretim için `npm run build` ve `npm start`.
- [admin/](admin/README.md): React + TypeScript + Vite yönetim paneli. SSH üzerinden WireGuard sunucusu kurma ve kurulum takibi, sunucu/kullanıcı/konum yönetimi ve uygulama ayarları.

Panel geliştirme: `cd admin`, `npm ci`, `npm run dev`. Backend varsayılan olarak `http://127.0.0.1:5000`; panel `/api` proxy kullanır. Panel üretim çıktısı `admin/dist`; backend `.env` içinde `WEB_DIST_PATH=../VpnWebUi/admin/dist` ayarlanarak aynı origin üzerinden sunulur. Kök Next.js sitesi ayrı çalıştırılır.

[Backend kurulumu ve SSH gereksinimleri](https://github.com/tebr1z/VexiraVpnBackend/blob/main/docs/SETUP.md). Gerçek `.env` veya SSH bilgilerini repoya eklemeyin.
