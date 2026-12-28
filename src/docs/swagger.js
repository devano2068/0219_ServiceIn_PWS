// Spesifikasi OpenAPI 3.0 ServisIn API

const json = (schema, example) => ({ "application/json": { schema, ...(example && { example }) } });
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });

const ok = (description, example) => ({ description, content: json({ type: "object" }, example) });
const fail = (description, message) => ({ description, content: json(ref("Error"), { message }) });

const E400 = (msg) => fail("Validasi gagal / request tidak sesuai", msg);
const E401 = fail("Token tidak ada, tidak valid, atau kedaluwarsa", "Token tidak valid atau kedaluwarsa");
const E403 = fail("Role tidak memiliki akses", "Akses ditolak");
const E404 = (msg) => fail("Data tidak ditemukan", msg);
const E500 = fail("Kesalahan server (termasuk database tidak terhubung)", "Terjadi kesalahan pada server");

const idParam = [{ name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }];
const query = (name, description, schema) => ({ name, in: "query", required: false, description, schema });
const body = (required, properties, type = "application/json") => ({
  required: true,
  content: { [type]: { schema: { type: "object", required, properties } } },
});

const str = (example) => ({ type: "string", example });
const int = (example) => ({ type: "integer", example });
const statusBooking = ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
const metode = ["TRANSFER", "EWALLET", "TUNAI"];

// Contoh data
const user = { id_user: 2, nama_lengkap: "Budi", email: "budi@mail.com", role: "PELANGGAN" };
const service = { id_service: 1, nama_layanan: "Cuci AC", deskripsi: "Servis AC split", harga: "75000.00", estimasi_menit: 60, is_active: true };
const technician = { id_technician: 1, nama_teknisi: "Rudi", spesialisasi: "AC", no_hp: "08129876543", status_ketersediaan: "AVAILABLE" };
const booking = { id_booking: 1, id_user: 2, id_service: 1, id_technician: null, tanggal_servis: "2026-12-30", jam_servis: "10:00:00", alamat_servis: "Kasihan, Bantul", catatan: "Cek freon", total_biaya: "75000.00", status_booking: "PENDING" };
const transaction = { id_transaction: 1, id_booking: 1, kode_transaksi: "TRX-1798512000000", jumlah_bayar: "75000.00", metode_pembayaran: "TRANSFER", status_pembayaran: "WAITING_VERIFICATION", bukti_lokal_path: "uploads/bukti-1798512000000.jpg", paid_at: null };

// Endpoint yang wajib login. roles menentukan siapa yang boleh.
const secured = (tag, summary, roles, op) => ({
  tags: [tag],
  summary,
  description: [
    `**Role:** ${roles.join(", ")}`,
    "**Header:** `Authorization: Bearer <token>` (token dari `/api/auth/login`)",
    op.description,
  ].filter(Boolean).join("\n\n"),
  security: [{ bearerAuth: [] }],
  ...(op.parameters && { parameters: op.parameters }),
  ...(op.requestBody && { requestBody: op.requestBody }),
  responses: {
    ...op.responses,
    401: E401,
    ...(roles.length === 1 && { 403: E403 }),
    500: E500,
  },
});

const ADMIN = ["ADMIN"];
const PELANGGAN = ["PELANGGAN"];
const SEMUA = ["ADMIN", "PELANGGAN"];

const serviceFields = {
  nama_layanan: str("Cuci AC"),
  deskripsi: str("Servis AC split"),
  harga: { type: "number", example: 75000 },
  estimasi_menit: int(60),
  is_active: { type: "boolean", example: true },
};
const technicianFields = {
  nama_teknisi: str("Rudi"),
  spesialisasi: str("AC"),
  no_hp: str("08129876543"),
  status_ketersediaan: { type: "string", enum: ["AVAILABLE", "ASSIGNED", "INACTIVE"] },
};
const jadwalFields = {
  tanggal_servis: { type: "string", format: "date", example: "2026-12-30" },
  jam_servis: str("10:00:00"),
  alamat_servis: str("Kasihan, Bantul"),
  catatan: str("Cek freon"),
};

module.exports = {
  openapi: "3.0.0",
  info: {
    title: "ServisIn API",
    version: "1.0.0",
    description: [
      "REST API aplikasi servis panggilan ServisIn.",
      "**Role:** `ADMIN` dan `PELANGGAN`. Teknisi adalah data yang dikelola admin, bukan akun login.",
      "**Autentikasi:** login, salin `token`, klik **Authorize**, lalu tempel token tanpa kata `Bearer`.",
    ].join("\n\n"),
  },
  servers: [{ url: "/" }],
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas: {
      Error: { type: "object", properties: { message: { type: "string" } } },
    },
  },
  paths: {
    "/api/health": {
      get: { tags: ["Health"], summary: "Cek server hidup (tidak mengecek database)", responses: { 200: ok("Server berjalan", { status: "ok", uptime: 12.34 }) } },
    },
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Daftar akun pelanggan (publik)",
        requestBody: body(["nama_lengkap", "email", "password"], {
          nama_lengkap: str("Budi"), email: str("budi@mail.com"), no_hp: str("08123456789"),
          password: { type: "string", minLength: 6, example: "123456" },
        }),
        responses: {
          201: ok("Registrasi berhasil", { message: "Registrasi berhasil", data: user }),
          400: E400("Password minimal 6 karakter"),
          409: fail("Email duplikat", "Email sudah terdaftar"),
          500: E500,
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login (publik)",
        requestBody: body(["email", "password"], { email: str("budi@mail.com"), password: str("123456") }),
        responses: {
          200: ok("Login berhasil", { message: "Login berhasil", token: "eyJhbGciOiJIUzI1NiIs...", user }),
          400: E400("Email dan password wajib diisi"),
          401: fail("Kredensial salah", "Email atau password salah"),
          500: E500,
        },
      },
    },
    "/api/auth/logout": {
      post: secured("Auth", "Logout", SEMUA, {
        description: "Token tidak dicabut di server; hapus token di sisi klien.",
        responses: { 200: ok("OK", { message: "Logout berhasil" }) },
      }),
    },
    "/api/auth/me": {
      get: secured("Auth", "Profil akun yang login", SEMUA, {
        responses: { 200: ok("OK", { data: { ...user, no_hp: "08123456789" } }) },
      }),
    },
    "/api/services": {
      get: secured("Services", "Daftar jasa", SEMUA, {
        parameters: [
          query("q", "Opsional. Cari berdasarkan nama layanan. Jika kosong, semua jasa ditampilkan.", { type: "string" }),
          query("active", "Opsional. `true` = aktif, `false` = nonaktif. Jika tidak dikirim, semua ditampilkan.", { type: "boolean" }),
        ],
        responses: { 200: ok("OK (array kosong jika tidak ada yang cocok)", { data: [service] }) },
      }),
      post: secured("Services", "Tambah jasa", ADMIN, {
        requestBody: body(["nama_layanan", "harga"], serviceFields),
        responses: { 201: ok("Dibuat", { message: "Jasa berhasil ditambahkan", data: service }), 400: E400("notNull Violation: services.harga cannot be null") },
      }),
    },
    "/api/services/{id}": {
      get: secured("Services", "Detail jasa", SEMUA, {
        parameters: idParam,
        responses: { 200: ok("OK", { data: service }), 404: E404("Jasa tidak ditemukan") },
      }),
      put: secured("Services", "Ubah jasa", ADMIN, {
        parameters: idParam,
        requestBody: body(undefined, serviceFields),
        responses: { 200: ok("OK", { message: "Jasa berhasil diperbarui", data: service }), 400: E400("Validation error"), 404: E404("Jasa tidak ditemukan") },
      }),
      delete: secured("Services", "Hapus jasa", ADMIN, {
        parameters: idParam,
        responses: { 200: ok("OK", { message: "Jasa berhasil dihapus" }), 404: E404("Jasa tidak ditemukan") },
      }),
    },
    "/api/bookings": {
      get: secured("Bookings", "Daftar pesanan", SEMUA, {
        description: "Pelanggan hanya melihat pesanannya sendiri; admin melihat semua.",
        parameters: [query("status", "Opsional. Filter status.", { type: "string", enum: statusBooking })],
        responses: { 200: ok("OK", { data: [{ ...booking, service, technician: null, transaction: null }] }) },
      }),
      post: secured("Bookings", "Buat pesanan", PELANGGAN, {
        requestBody: body(["id_service", "tanggal_servis", "jam_servis", "alamat_servis"], { id_service: int(1), ...jadwalFields }),
        responses: { 201: ok("Dibuat", { message: "Pesanan berhasil dibuat", data: booking }), 400: E400("notNull Violation: bookings.alamat_servis cannot be null"), 404: E404("Jasa tidak ditemukan") },
      }),
    },
    "/api/bookings/{id}": {
      put: secured("Bookings", "Ubah jadwal pesanan (status PENDING)", PELANGGAN, {
        parameters: idParam,
        requestBody: body(undefined, jadwalFields),
        responses: { 200: ok("OK", { message: "Jadwal pesanan berhasil diubah", data: booking }), 400: E400("Pesanan tidak dapat diubah"), 404: E404("Pesanan tidak ditemukan") },
      }),
    },
    "/api/bookings/{id}/cancel": {
      patch: secured("Bookings", "Batalkan pesanan (status PENDING)", PELANGGAN, {
        parameters: idParam,
        responses: { 200: ok("OK", { message: "Pesanan dibatalkan", data: { ...booking, status_booking: "CANCELLED" } }), 400: E400("Pesanan tidak dapat dibatalkan"), 404: E404("Pesanan tidak ditemukan") },
      }),
    },
    "/api/bookings/{id}/technician": {
      patch: secured("Bookings", "Tugaskan teknisi", ADMIN, {
        parameters: idParam,
        requestBody: body(["id_technician"], { id_technician: int(1) }),
        responses: { 200: ok("OK", { message: "Teknisi berhasil ditugaskan", data: { ...booking, id_technician: 1 } }), 400: E400("Teknisi tidak tersedia"), 404: E404("Pesanan tidak ditemukan") },
      }),
    },
    "/api/bookings/{id}/status": {
      patch: secured("Bookings", "Ubah status pesanan", ADMIN, {
        parameters: idParam,
        requestBody: body(["status_booking"], { status_booking: { type: "string", enum: statusBooking, example: "IN_PROGRESS" } }),
        responses: { 200: ok("OK", { message: "Status pesanan diperbarui", data: { ...booking, status_booking: "IN_PROGRESS" } }), 400: E400("Status pesanan tidak valid"), 404: E404("Pesanan tidak ditemukan") },
      }),
    },
    "/api/bookings/{id}/payment": {
      post: secured("Bookings", "Kirim pembayaran dan bukti", PELANGGAN, {
        description: "Hanya untuk pesanan milik sendiri, satu transaksi per pesanan. File opsional: JPG/PNG/PDF, maksimal 5 MB. Di Vercel file hanya tersimpan sementara.",
        parameters: idParam,
        requestBody: body(undefined, {
          metode_pembayaran: { type: "string", enum: metode, default: "TRANSFER" },
          bukti: { type: "string", format: "binary" },
        }, "multipart/form-data"),
        responses: { 201: ok("Dibuat", { message: "Bukti pembayaran diunggah", data: transaction }), 400: E400("Bukti harus JPG, PNG, atau PDF"), 404: E404("Pesanan tidak ditemukan") },
      }),
    },
    "/api/technicians": {
      get: secured("Technicians", "Daftar teknisi", ADMIN, { responses: { 200: ok("OK", { data: [technician] }) } }),
      post: secured("Technicians", "Tambah teknisi", ADMIN, {
        requestBody: body(["nama_teknisi"], technicianFields),
        responses: { 201: ok("Dibuat", { message: "Teknisi ditambahkan", data: technician }), 400: E400("notNull Violation: technicians.nama_teknisi cannot be null") },
      }),
    },
    "/api/technicians/{id}": {
      put: secured("Technicians", "Ubah teknisi", ADMIN, {
        parameters: idParam,
        requestBody: body(undefined, technicianFields),
        responses: { 200: ok("OK", { message: "Teknisi diperbarui", data: technician }), 400: E400("Validation error"), 404: E404("Teknisi tidak ditemukan") },
      }),
    },
    "/api/transactions": {
      get: secured("Transactions", "Daftar transaksi", SEMUA, {
        description: "Pelanggan hanya melihat transaksinya sendiri; admin melihat semua.",
        responses: { 200: ok("OK", { data: [{ ...transaction, booking }] }) },
      }),
    },
    "/api/transactions/{id}/verify": {
      patch: secured("Transactions", "Verifikasi pembayaran", ADMIN, {
        description: "`valid: true` mengubah pembayaran ke PAID dan pesanan ke CONFIRMED. Selain itu pembayaran menjadi FAILED.",
        parameters: idParam,
        requestBody: body(["valid"], { valid: { type: "boolean", example: true } }),
        responses: { 200: ok("OK", { message: "Pembayaran diverifikasi", data: { ...transaction, status_pembayaran: "PAID", paid_at: "2026-12-29T03:00:00.000Z" } }), 404: E404("Transaksi tidak ditemukan") },
      }),
    },
  },
};
