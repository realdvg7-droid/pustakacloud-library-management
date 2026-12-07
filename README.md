# PustakaCloud — Library Management System

Proyek aplikasi web terintegrasi untuk mata kuliah **CAK3EAB3 Komputasi Awan dan Terdistribusi** (Tugas 9 – Tugas 12), **Kelompok Anak Kampung (IF-12-02)**, Program Studi S1 Informatika, Universitas Telkom.

## Anggota Kelompok
1. **Ikhfina Kamalia Rahmah** (`103112400090`)
2. **Najwa Mahira** (`103112400091`)
3. **Nabila Zain** (`103112400137`)
4. **Putri Kharisma Cahya Salsabillah** (`103112400226`)

## Arsitektur & Ketentuan
- **3 Entitas dengan CRUD Lengkap:** `Books`, `Members`, `Loans`
- **Tanpa Database:** Seluruh persistensi data menggunakan struktur **JSON / Dictionary** in-memory (`backend/data/libraryStore.js`)
- **Komunikasi HTTP:** Front-end React + Vite berkomunikasi dengan Back-end Node.js HTTP Server melalui REST API (`/api/books`, `/api/members`, `/api/loans`, `/api/auth/login`, `/api/auth/register`)
- **Halaman Front-End:** Dashboard (`/`), Login (`/login`), Register (`/register`), dan Halaman Khusus Profil Anggota (`/profil-anggota`)

## Menjalankan Secara Lokal

### 1. Backend HTTP Server
```bash
cd backend
npm start
# Berjalan di http://localhost:4000
```

### 2. Frontend React + Vite
```bash
cd frontend
npm install
npm run dev
# Atau untuk terhubung langsung ke backend lokal:
# VITE_API_URL=http://localhost:4000 npm run dev
```

## Script Provisioning AWS EC2 (Tugas-11)
Lihat `backend/scripts/setup_ec2.sh` untuk script bash pada instance Linux AWS EC2.
