# Aguilar: Front-End E-Commerce

Tugas Pertemuan 7, E-Business System.
Nama: Gilbert Mic Sumampow (23208050)

Toko sepatu, tas, dan aksesori, dibuat dengan HTML, CSS, dan JavaScript berdasarkan rancangan Pertemuan 6.

## Cara menjalankan
Unduh atau clone repository, lalu buka `index.html` di browser.

## Use Case ke halaman
| Use Case | Halaman |
|---|---|
| Melihat dan memilih produk | index.html, product.html |
| Mengelola keranjang | cart.html |
| Checkout | checkout.html |
| Unggah bukti dan lihat status | checkout.html#pesanan |

## Skenario demo dan pengujian
| Uji | Hasil yang diharapkan | Lulus? |
|---|---|---|
| Klik menu navigasi | Halaman berpindah | |
| Filter kategori | Katalog tersaring | |
| Pilih varian stok 0 (Putih / 41) | Tidak bisa dipilih | |
| Tambah ke keranjang | Jumlah di menu bertambah | |
| Jumlah melebihi stok | Muncul pesan | |
| Checkout form kosong | Pesan error di tiap field | |
| Buat pesanan | Status PENDING, stok berkurang | |
| Unggah bukti | Menunggu verifikasi | |
| Batalkan pesanan | CANCELLED, stok kembali | |
| Layar HP | Katalog 1 kolom | |

## Batasan
Data disimpan di localStorage browser (simulasi). Verifikasi Admin, laporan Owner, dan database dikerjakan pada tahap back-end.

Foto sementara: Unsplash (perlu koneksi internet).
