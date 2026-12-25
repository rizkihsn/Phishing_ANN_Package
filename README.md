# TA-11: Deteksi Situs Phishing dengan ANN

Tugas Akhir 11 Machine Learning (ANN, individu) oleh Rizki Hasan Fauzi, NIM 301240071, Teknik Informatika UNIBBA, kelas 5B.

Dataset: [Phishing Website Detector (Kaggle)](https://www.kaggle.com/datasets/eswarchandt/phishing-website-detector), sumber asli [UCI Phishing Websites](https://archive.ics.uci.edu/dataset/327/phishing).

## Isi repo

```
notebook/   TA11_Phishing_ANN.ipynb, phishing.csv, requirements.txt
web/        website (HTML, CSS, JavaScript) + model/ (bobot ANN dalam JSON)
vercel.json konfigurasi deploy Vercel (output = folder web)
package.json
```

## 1. Menjalankan notebook (Google Colab)
1. Buka `notebook/TA11_Phishing_ANN.ipynb` di Colab, upload `phishing.csv` ke sesi Colab.
2. Runtime > Run all. Sel terakhir (bagian 11) mengunduh `model.json` dan `metrics.json`.
3. Hasil training bisa berbeda tipis antar run. Agar angka di website sama persis dengan run Colab kamu, timpa `web/model/model.json` dan `web/model/metrics.json` dengan dua file hasil unduhan tadi (file `verify.json` hanya untuk pengujian, boleh dihapus), lalu jalankan `node web/js/build-data.js` supaya versi yang dibuka langsung dari file ikut diperbarui.
4. Untuk laporan/GitHub, simpan notebook lewat File > Save a copy in GitHub (output ikut tersimpan).

## 2. Menjalankan website di komputer
Website murni statis. `web/index.html` juga bisa dibuka langsung dengan klik dua kali (data model disertakan di `js/model-data.js`). Model dijalankan di browser dengan JavaScript, jadi tidak butuh Python atau server khusus.
```
python -m http.server 8000 --directory web
# lalu buka http://localhost:8000
```
Uji kecocokan JavaScript dengan Keras: `node web/js/test-model.js`

## 3. Deploy ke Vercel
1. Push seluruh folder ini ke repo GitHub.
2. Di vercel.com pilih Add New > Project > import repo tersebut.
3. Framework Preset: **Other**. Biarkan Build Command dan Install Command kosong. Root Directory: `.` (folder utama). `vercel.json` sudah mengarahkan Output Directory ke `web`.
4. Klik Deploy. Alternatif lewat CLI: `npm i -g vercel` lalu `vercel --prod`.

## Catatan
- Fitur diperlakukan sebagai kode dataset (1, 0, -1). Website tidak mengekstrak fitur dari URL mentah.
- Alat ini untuk keperluan edukasi tugas kuliah, bukan pengganti perangkat keamanan.
