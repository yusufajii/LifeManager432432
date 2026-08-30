# LifeManagerV01

Aplikasi ini sudah dikonfigurasi untuk deployment otomatis ke **GitHub Pages**.

## Cara deploy

1. Pastikan branch utama bernama `main`.
2. Di GitHub repository, buka **Settings → Pages**.
3. Pada **Build and deployment**, pilih **Source: GitHub Actions**.
4. Push perubahan ke branch `main`.

Workflow `.github/workflows/deploy.yml` akan:
- install dependency (`npm ci`)
- build aplikasi Vite
- publish hasil build ke GitHub Pages
