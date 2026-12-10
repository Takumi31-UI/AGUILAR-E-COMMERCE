// Data contoh. Foto sementara dari Unsplash; ganti dengan foto produk Aguilar.
const U = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;
const PRODUK = [
  {id:1,nama:'Aguilar Cloud',kat:'Sepatu',harga:350000,foto:U('1600269452121-4f2416e55c28'),info:'Sneakers putih untuk dipakai setiap hari.',stok:{'Putih / 40':3,'Putih / 42':5,'Putih / 41':0}},
  {id:2,nama:'Aguilar Sprint',kat:'Sepatu',harga:395000,foto:U('1560769629-975ec94e6a86'),info:'Sepatu sport ringan dengan aksen oranye.',stok:{'Putih Oranye / 40':4,'Putih Oranye / 42':2}},
  {id:3,nama:'Aguilar Daily Tote',kat:'Tas',harga:180000,foto:U('1544816155-12df9643f363'),info:'Tote bag lapang untuk buku dan keperluan harian.',stok:{'Krem / All Size':8}},
  {id:4,nama:'Aguilar Campus Pack',kat:'Tas',harga:275000,foto:U('1553062407-98eeb64c6a62'),info:'Ransel ringkas untuk kuliah.',stok:{'Hitam / All Size':5}},
  {id:5,nama:'Aguilar Heritage',kat:'Aksesori',harga:325000,foto:U('1524805444758-089113d48a6d'),info:'Jam tangan klasik bertali cokelat.',stok:{'Cokelat / All Size':4}},
  {id:6,nama:'Aguilar Night',kat:'Aksesori',harga:295000,foto:U('1612817159949-195b6eb9e31a'),info:'Jam tangan bernuansa hitam.',stok:{'Hitam / All Size':6}}
];
const ONGKIR = 20000;
const $ = s => document.querySelector(s);
const rp = n => 'Rp' + n.toLocaleString('id-ID');
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const baca = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
let cart = baca('aguilar2-cart'), orders = baca('aguilar2-orders');
function simpan() {
  localStorage.setItem('aguilar2-cart', JSON.stringify(cart));
  localStorage.setItem('aguilar2-orders', JSON.stringify(orders));
  $('#count').textContent = cart.reduce((a, i) => a + i.q, 0);
}
const cari = id => PRODUK.find(p => p.id === +id);
const foto = p => `<img alt="${p.nama}" src="${p.foto}">`;
// Stok tersisa = stok awal dikurangi pesanan yang tidak dibatalkan
const sisa = (id, v) => cari(id).stok[v] - orders.filter(o => o.status !== 'CANCELLED')
  .flatMap(o => o.items).filter(i => i.id === id && i.v === v).reduce((a, i) => a + i.q, 0);
const subtotal = () => cart.reduce((a, i) => a + cari(i.id).harga * i.q, 0);
function toast(t) { $('#toast').textContent = t; setTimeout(() => $('#toast').textContent = '', 2500); }

// Batas bayar 24 jam: tanpa bukti, pesanan batal dan stok kembali
orders.forEach(o => { if (o.status === 'PENDING' && !o.bukti && Date.now() > o.batas) o.status = 'CANCELLED'; });

function beranda(kat = 'Semua') {
  $('#filter').innerHTML = ['Semua','Sepatu','Tas','Aksesori'].map(k => `<button class="${k === kat ? '' : 'alt'}" onclick="beranda('${k}')">${k}</button>`).join('');
  $('#katalog').innerHTML = PRODUK.filter(p => kat === 'Semua' || p.kat === kat).map(p =>
    `<article class="card">${foto(p)}<small>${p.kat}</small><h3>${p.nama}</h3><p>${p.info}</p><p><b>${rp(p.harga)}</b></p><a class="btn" href="product.html?id=${p.id}">Lihat detail</a></article>`).join('');
}

function detail() {
  const p = cari(new URLSearchParams(location.search).get('id')) || PRODUK[0];
  $('#detail').innerHTML = `<div>${foto(p)}</div><div><h1>${p.nama}</h1><h2>${rp(p.harga)}</h2><p>${p.info}</p>
    <label>Warna / ukuran<select id="varian">${Object.keys(p.stok).map(v => `<option value="${v}" ${sisa(p.id, v) ? '' : 'disabled'}>${v} (stok ${sisa(p.id, v)})</option>`).join('')}</select></label>
    <label>Jumlah<input id="qty" type="number" min="1" value="1"></label><button id="tambah">Tambah ke keranjang</button></div>`;
  $('#tambah').onclick = () => {
    const v = $('#varian').value, q = Number($('#qty').value);
    const ada = cart.find(i => i.id === p.id && i.v === v);
    if (!v || !Number.isInteger(q) || q < 1) return toast('Pilih varian dan isi jumlah minimal 1.');
    if (q + (ada ? ada.q : 0) > sisa(p.id, v)) return toast('Jumlah melebihi stok.');
    ada ? ada.q += q : cart.push({id: p.id, v, q});
    simpan(); toast('Produk ditambahkan ke keranjang.');
  };
}

const ringkasan = () => `<p>Subtotal: ${rp(subtotal())}<br>Ongkos kirim: ${rp(ONGKIR)}<br><b>Total: ${rp(subtotal() + ONGKIR)}</b></p>`;

function keranjang() {
  $('#cart').innerHTML = !cart.length ? '<p>Keranjang kosong. <a href="index.html">Pilih produk</a></p>' :
    cart.map((i, n) => `<div class="box"><h3>${cari(i.id).nama}</h3><p>${i.v}, ${rp(cari(i.id).harga)}</p>
      <label>Jumlah<input type="number" min="1" value="${i.q}" onchange="ubah(${n}, this.value)"></label><button class="alt" onclick="hapus(${n})">Hapus</button></div>`).join('')
    + ringkasan() + '<a class="btn" href="checkout.html">Lanjut checkout</a>';
}
function ubah(n, val) {
  const i = cart[n], q = Number(val);
  if (Number.isInteger(q) && q >= 1 && q <= sisa(i.id, i.v)) i.q = q;
  else toast(`Jumlah harus 1 sampai ${sisa(i.id, i.v)}.`);
  simpan(); keranjang();
}
function hapus(n) { if (confirm('Hapus produk ini?')) { cart.splice(n, 1); simpan(); keranjang(); } }

function checkout() {
  if (location.hash === '#pesanan') return pesanan();
  if (!cart.length) return $('#checkout').innerHTML = '<p>Keranjang kosong. <a href="index.html">Pilih produk</a></p>';
  const field = (id, label, type = 'text') => `<label>${label} *<input id="${id}" type="${type}"><span class="error"></span></label>`;
  const pilih = (id, label, opsi) => `<label>${label} *<select id="${id}"><option value="">Pilih</option>${opsi.map(o => `<option>${o}</option>`).join('')}</select><span class="error"></span></label>`;
  $('#checkout').innerHTML = `<div class="two"><form id="form" novalidate class="box">
    ${field('nama', 'Nama penerima')}${field('email', 'Email', 'email')}${field('hp', 'Nomor HP', 'tel')}${field('alamat', 'Alamat')}${field('kota', 'Kota')}
    ${pilih('kurir', 'Kurir', ['JNE', 'J&T', 'SiCepat'])}${pilih('bayar', 'Metode pembayaran', ['Transfer bank', 'E-wallet'])}
    <button>Buat pesanan</button></form><aside class="box"><h2>Ringkasan</h2>${cart.map(i => `<p>${cari(i.id).nama} (${i.v}) x ${i.q}</p>`).join('')}${ringkasan()}</aside></div>`;
  $('#form').onsubmit = e => {
    e.preventDefault();
    let valid = true;
    document.querySelectorAll('#form input, #form select').forEach(el => {
      const v = el.value.trim();
      let err = v ? '' : 'Wajib diisi.';
      if (v && el.id === 'email' && !/^\S+@\S+\.\S+$/.test(v)) err = 'Contoh email: nama@mail.com';
      if (v && el.id === 'hp' && !/^08\d{8,11}$/.test(v)) err = 'Diawali 08, 10 sampai 13 angka.';
      el.nextElementSibling.textContent = err;
      if (err) valid = false;
    });
    if (!valid) return;
    if (cart.some(i => i.q > sisa(i.id, i.v))) return toast('Stok berubah. Periksa keranjang.');
    if (!confirm('Buat pesanan sekarang?')) return;
    orders.unshift({no: 'AGL-' + Date.now().toString().slice(-6), nama: $('#nama').value.trim(), total: subtotal() + ONGKIR,
      batas: Date.now() + 864e5, status: 'PENDING', bukti: '', items: cart.map(i => ({...i, h: cari(i.id).harga}))});
    cart = []; simpan(); location.hash = 'pesanan';
  };
}

function pesanan() {
  $('#judul').textContent = 'Pesanan saya';
  $('#checkout').innerHTML = orders.map((o, n) => `<div class="box"><h3>${o.no}: ${o.status}</h3>${o.status === 'CANCELLED' ? '' : `<ol class="steps">${['PENDING','PAID','PROCESSING','SHIPPED','COMPLETED'].map(s => `<li class="${s === o.status ? 'on' : ''}">${s}</li>`).join('')}</ol>`}
    <p>${esc(o.nama)}, total ${rp(o.total)}</p>${o.items.map(i => `<p>${cari(i.id).nama} (${i.v}) x ${i.q}</p>`).join('')}
    ${o.status !== 'PENDING' ? '' : o.bukti ? `<p>Pembayaran PENDING: ${esc(o.bukti)} menunggu verifikasi Admin.</p>` :
    `<label>Unggah bukti bayar sebelum ${new Date(o.batas).toLocaleString('id-ID')}<input type="file" accept="image/*,.pdf" onchange="unggah(${n}, this)"></label><button class="alt" onclick="batal(${n})">Batalkan pesanan</button>`}</div>`).join('') || '<p>Belum ada pesanan.</p>';
}
function unggah(n, el) { if (el.files[0]) { orders[n].bukti = el.files[0].name; simpan(); pesanan(); toast('Bukti terkirim.'); } }
function batal(n) { if (confirm('Batalkan pesanan ini?')) { orders[n].status = 'CANCELLED'; simpan(); pesanan(); } }

window.onhashchange = () => { if (document.body.dataset.page === 'checkout') location.reload(); };
simpan();
function pilihKategori(k) { beranda(k); $('#katalog').scrollIntoView(); }
({index: beranda, product: detail, cart: keranjang, checkout})[document.body.dataset.page]();
