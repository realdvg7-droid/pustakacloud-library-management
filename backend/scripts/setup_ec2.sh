#!/bin/bash
# Script Bash Sederhana untuk Tugas-11 (IaaS AWS EC2 Linux)
# Menyiapkan environment Linux, menjalankan HTTP Backend PustakaCloud, dan mengecek status sistem.

echo "=========================================="
echo " PustakaCloud EC2 Linux Provisioning Check"
echo "=========================================="
echo "Hostname   : $(hostname)"
echo "OS Info    : $(uname -srm)"
echo "Date       : $(date)"
echo "CPU Cores  : $(nproc)"
echo "Memory     : $(free -h | awk '/^Mem:/ {print $2 " total, " $4 " free"}')"
echo "Disk Usage : $(df -h / | awk 'NR==2 {print $3 " used / " $2 " total (" $5 ")"}')"
echo ""

# Pastikan Node.js tersedia (Amazon Linux / Ubuntu)
if ! command -v node &> /dev/null; then
  echo "[INFO] Node.js belum terpasang, menginstal Node.js LTS..."
  if command -v apt-get &> /dev/null; then
    sudo apt-get update -y && sudo apt-get install -y nodejs npm curl
  elif command -v dnf &> /dev/null; then
    sudo dnf install -y nodejs curl
  fi
fi

echo "[OK] Node version: $(node -v)"

# Jalankan backend server di background jika file server.js tersedia
if [ -f "./server.js" ]; then
  echo "[INFO] Menjalankan PustakaCloud HTTP Backend pada port 4000..."
  nohup node server.js > backend.log 2>&1 &
  sleep 2
  echo "[INFO] Verifikasi endpoint /api/health:"
  curl -s http://localhost:4000/api/health
  echo ""
else
  echo "[WARN] Jalankan script ini dari direktori backend/ yang berisi server.js"
fi
