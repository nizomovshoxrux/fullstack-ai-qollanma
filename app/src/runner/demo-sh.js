/* Matndagi terminal misollari uchun tayyor loyiha: fayllar, loglar va uch branch’li Git repo.
   Shu buyruqlar misoldan oldin o‘quv terminalida (shell.js) jimgina bajariladi. */
export const DEMO_SH = String.raw`
mkdir -p src docs logs rasmlar scripts kalitlar
cat > package.json <<'EOF'
{
  "name": "dokon",
  "version": "1.4.0",
  "scripts": { "dev": "vite", "test": "vitest", "lint": "eslint ." }
}
EOF
cat > config.js <<'EOF'
export const API = 'http://api.app.uz'
export const LIMIT = 20
export const TIMEOUT = 3000
EOF
cat > src/app.js <<'EOF'
import { login } from './api.js'
// TODO: xatoni foydalanuvchiga ko‘rsatish
console.log('ishga tushdi')
login('ali', 'http://api.app.uz')
EOF
cat > src/api.js <<'EOF'
export const RATE_LIMIT = 100
export async function login(user, base) {
  const res = await fetch(base + '/login', { method: 'POST', body: user })
  return res.json()
}
EOF
cat > src/Profil.vue <<'EOF'
<script setup>
import { useAuth } from './auth'
const { user } = useAuth()
</script>
EOF
echo 'test("login", () => {})' > src/api.test.js
echo '# Do‘kon' > README.md
echo 'Hujjat' > docs/api.md
echo 'JWT_SECRET=sir' > .env
echo 'kalit' > kalitlar/server.pem
cat > deploy.sh <<'EOF'
#!/usr/bin/env bash
set -e
echo "deploy: $1"
EOF
cat > scripts/test.sh <<'EOF'
#!/usr/bin/env bash
echo "testlar o‘tdi"
EOF
cat > odamlar.txt <<'EOF'
Ali ali@app.uz
Malika malika@app.uz
Bobur bobur@app.uz
EOF
cat > sotuv.csv <<'EOF'
sana,shahar,summa
2026-12-01,Toshkent,200
2026-12-01,Samarqand,150
2026-12-02,Toshkent,250
2026-12-02,Buxoro,90
EOF
for i in $(seq 10 33); do echo "2026-12-01 10:$i:00 INFO so‘rov bajarildi" >> server.log; done
echo '2026-12-01 10:35:02 ERROR bazaga ulanib bo‘lmadi' >> server.log
echo '2026-12-01 10:35:03 ERROR favicon.ico topilmadi' >> server.log
echo '2026-12-01 10:35:09 INFO qayta ulandi' >> server.log
cat > access.log <<'EOF'
10.0.0.7 - - [01/Dec/2026:10:12:01 +0500] "GET /api/tasks HTTP/1.1" 200 812
10.0.0.7 - - [01/Dec/2026:10:12:04 +0500] "GET /api/tasks/42 HTTP/1.1" 200 214
185.2.9.41 - - [01/Dec/2026:10:12:09 +0500] "POST /login HTTP/1.1" 401 58
185.2.9.41 - - [01/Dec/2026:10:12:10 +0500] "POST /login HTTP/1.1" 401 58
91.4.18.3 - - [01/Dec/2026:10:13:22 +0500] "GET /api/export HTTP/1.1" 500 31
10.0.0.7 - - [01/Dec/2026:10:14:40 +0500] "GET /favicon.ico HTTP/1.1" 404 9
10.0.0.12 - - [01/Dec/2026:10:15:02 +0500] "GET / HTTP/1.1" 200 5120
91.4.18.3 - - [01/Dec/2026:10:15:30 +0500] "GET /api/export HTTP/1.1" 502 31
EOF
echo 'eski yozuv' > logs/eski.log
touch rasmlar/logo.png banner.png
git init -q
printf 'node_modules/\n.env\n*.log\nkalitlar/\n' > .gitignore
git add . && git commit -qm "Birinchi versiya"
git tag v1.4.0
git switch -qc feature/login
echo 'export const min = 8' > src/parol.js
git add . && git commit -qm "Login: parol uzunligi"
git switch -q main
git switch -qc feature/search
echo 'export const search = q => q.trim()' > src/search.js
git add . && git commit -qm "Qidiruv moduli"
git switch -q main
echo 'O‘rnatish: npm ci' >> README.md
git commit -qam "README: o‘rnatish bo‘limi"
echo '// timeout qo‘shilsin' >> src/api.js
`
