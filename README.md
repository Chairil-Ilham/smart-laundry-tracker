# Smart Laundry Order & Machine Status Tracker

Sistem manajemen transaksi pesanan laundry dan pemantauan status unit mesin cuci/pengering lintas platform berbasis **NestJS (Clean Layering + BFF)** dan **React + Vite + Tailwind CSS**.

Proyek 1 — Mata Kuliah **Rekayasa Perangkat Lunak Lintas Platform (TIS25031P)**  
Fakultas Teknologi Informasi dan Komunikasi, Universitas Semarang

---

## Anggota Kelompok

| No | Nama Mahasiswa | NIM |
| :-: | :--- | :--- |
| 1 | Chairil Muhammad Ilham | G.231.24.0083 |
| 2 | Ersa Pratama Marnendra | G.231.24.0072 |
| 3 | Farrel Surya Dinata | G.231.24.0101 |

---

## Fitur Utama & Spesifikasi Teknis

1. **Backend NestJS dengan Arsitektur Clean Layering**:
   - **Domain Layer**: Entitas `LaundryMachine` dan `LaundryOrder` lengkap dengan aturan bisnis (validasi berat $> 0\text{ kg}$, pengecekan ketersediaan mesin `IDLE`, kalkulasi biaya otomatis, dan pemetaan token status).
   - **Application / BFF Layer**: Pemisahan *Backend for Frontend* untuk klien Desktop (`GET /v1/desktop/dashboard`) dan Mobile (`GET /v1/mobile/operations`).
   - **Infrastructure Layer**: Implementasi *Repository Pattern* (`InMemoryLaundryRepository`) beserta *seed data* operasional awal.
   - **Global Exception Filter**: Menjamin seluruh kesalahan validasi input maupun pelanggaran aturan domain mengembalikan format JSON error yang seragam.
   - **Swagger / OpenAPI**: Dokumentasi REST API interaktif otomatis pada endpoint `/api/docs`.

2. **Frontend Responsif (React + TypeScript + Vite + Tailwind CSS)**:
   - Adaptasi otomatis antara payload lengkap **Desktop BFF** dan payload ringkas lapangan **Mobile BFF**.
   - Penerapan **Design Tokens** konsisten untuk status operasional (`NORMAL`, `WARNING`, `SUCCESS`, `DANGER`).
   - Empat komponen *reusable*: `StatusBadge`, `MachineStatusCard`, `OrderFormInput`, dan `ResponsiveOrderTable`.

---

## Struktur Direktori Repository

```text
smart-laundry-tracker/
├── backend/                          # Layanan REST API & BFF (NestJS)
│   └── src/
│       ├── common/
│       │   ├── exceptions/           # DomainException dengan errorCode spesifik
│       │   └── filters/              # GlobalExceptionFilter (format error JSON standar)
│       ├── domain/
│       │   ├── entities/             # LaundryMachine & LaundryOrder
│       │   └── repositories/         # Kontrak interface ILaundryRepository
│       ├── infrastructure/
│       │   └── repositories/         # InMemoryLaundryRepository + data awal
│       ├── application/
│       │   ├── dto/                  # CreateOrderDto & UpdateMachineStatusDto
│       │   ├── services/             # LaundryService (orkestrasi & pembentukan BFF)
│       │   └── controllers/          # DesktopBffController, MobileBffController, SharedOperationsController
│       ├── app.module.ts
│       └── main.ts
├── frontend/                         # Antarmuka Web Responsif (React + Vite + Tailwind CSS)
│   └── src/
│       ├── types/                    # Definisi tipe payload BFF & ApiErrorResponse
│       ├── services/                 # Klien HTTP Fetch ke NestJS BFF
│       ├── components/               # StatusBadge, MachineStatusCard, OrderFormInput, ResponsiveOrderTable
│       ├── App.tsx
│       └── main.tsx
└── README.md
```

---

## Spesifikasi Endpoint API & BFF

| Platform | Method & Endpoint | Fungsi Utama | Karakteristik Payload |
| :--- | :--- | :--- | :--- |
| **Desktop BFF** | `GET /v1/desktop/dashboard` | Mengambil ringkasan metrik, seluruh unit mesin, dan tabel riwayat pesanan | Payload lengkap untuk dashboard admin/kasir |
| **Mobile BFF** | `GET /v1/mobile/operations` | Mengambil daftar mesin yang sedang beroperasi/aktif di area produksi | Payload ringkas & hemat bandwidth untuk layar kecil |
| **Shared** | `POST /v1/orders` | Membuat transaksi pesanan baru dan mengalokasikannya ke mesin `IDLE` | Validasi DTO & aturan domain ketersediaan mesin |
| **Shared** | `PATCH /v1/machines/:id/status` | Memperbarui status mesin (`IDLE`, `WASHING`, `DRYING`, `COMPLETED`, `MAINTENANCE`) | Memicu pembaruan token status & sinkronisasi order |
| **Shared** | `PATCH /v1/orders/:id/complete` | Menyelesaikan pesanan yang berstatus `IN_PROGRESS` secara langsung | Menandai transaksi selesai & menyinkronkan mesin terkait |
| **Docs** | `GET /api/docs` | Dokumentasi interaktif Swagger UI | Pengujian endpoint langsung dari browser |

### Contoh Format Error Seragam (`GlobalExceptionFilter`)
```json
{
  "statusCode": 400,
  "timestamp": "2026-11-24T10:30:00.000Z",
  "path": "/v1/orders",
  "errorCode": "MACHINE_UNAVAILABLE",
  "message": "Mesin MCH-01 sedang digunakan atau dalam status perawatan."
}
```

---

## Panduan Instalasi & Menjalankan Proyek

### Prasyarat
- **Node.js** versi 18 atau lebih baru
- **npm** versi 9 atau lebih baru

### 1. Menjalankan Backend (NestJS)
Buka terminal pada direktori root proyek, lalu jalankan:
```bash
cd backend
npm install
npm run start:dev
```
- Server Backend aktif di: `http://localhost:3000`
- Dokumentasi Swagger UI tersedia di: `http://localhost:3000/api/docs`

### 2. Menjalankan Frontend (React + Vite)
Buka terminal baru dari direktori root proyek, lalu jalankan:
```bash
cd frontend
npm install
npm run dev
```
- Aplikasi Frontend aktif di: `http://localhost:5173`

---

## Skenario Pengujian End-to-End

1. **Pengujian BFF Lintas Platform**: Buka `http://localhost:5173` pada layar lebar (Desktop) untuk melihat data lengkap dari `/v1/desktop/dashboard`, lalu klik tombol **Mobile BFF** atau perkecil viewport ke `< 768px` untuk beralih ke payload ringkas `/v1/mobile/operations`.
2. **Alur Pembuatan Pesanan**: Input data pelanggan pada form dan pilih unit mesin berstatus `IDLE` (misalnya `MCH-03`), lalu klik **Simpan Transaksi**. Status mesin otomatis berubah menjadi `WARNING • Sedang Mencuci` dan transaksi masuk ke tabel.
3. **Pengujian Error Handling Terpusat**: Input pesanan baru dengan memilih unit mesin yang sedang digunakan (`WASHING`) atau dalam perawatan (`MAINTENANCE`). Sistem akan menampilkan pesan kesalahan terstruktur (`HTTP 400 — MACHINE_UNAVAILABLE`).
4. **Pembaruan Status Mesin & Penyelesaian Order**: Gunakan tombol aksi cepat pada kartu mesin (`Lanjut Pengering` $\rightarrow$ `Tandai Selesai` $\rightarrow$ `Selesaikan & Kosongkan Mesin`) atau tombol **Selesaikan** pada tabel pesanan.