# ServisIn API (PWS)

Backend REST API untuk aplikasi **ServisIn** (aplikasi mobile pencatatan jadwal dan pemesanan jasa servis panggilan berbasis Android), dilengkapi autentikasi JWT, operasi CRUDS, upload bukti pembayaran (`multer`), dan dokumentasi/pengujian interaktif **Swagger UI**.

* **Repository Backend (PWS):** `https://github.com/devano2068/0219_ServiceIn_PWS`
* **Repository Android:** `https://github.com/devano2068/0219_ServisIn`

---

## 1. Teknologi
* **Runtime & Framework:** Node.js, Express
* **ORM & Database:** Sequelize, MySQL (XAMPP — `servisin_db`)
* **Keamanan & Auth:** JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
* **Upload File:** `multer` (folder `uploads/`)
* **Dokumentasi API:** `swagger-ui-express` (`/api-docs`)

---

## 2. Cara Menjalankan

```bash
git clone [https://github.com/devano2068/0219_ServiceIn_PWS.git](https://github.com/devano2068/0219_ServiceIn_PWS.git)
cd 0219_ServiceIn_PWS
npm install
cp .env.example .env     # atau Copy-Item .env.example .env di PowerShell, lalu isi DB_* dan JWT_SECRET

---

## Deployment (Vercel)

1. Import repository ini ke Vercel.
2. Isi Environment Variables sesuai `.env.example` (database harus bisa diakses dari internet).
3. Deploy, lalu cek `/api/health` dan `/api-docs`.


Swagger : https://0219-service-in-pws-5of2.vercel.app/api-docs/
