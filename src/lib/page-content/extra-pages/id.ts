import { makeExtraPages } from "@/lib/page-content/extra-pages/shared";

export const idExtraPages = makeExtraPages({
  technology: {
    eyebrow: "Teknologi",
    metaTitle: "Teknologi: bagaimana SismoSmart mengukur",
    metaDescription:
      "Ringkasan teknis pra-peluncuran tentang target desain sensor, rekaman kejadian, dan analisis; deteksi serta kinerja masih menunggu validasi pilot.",
    title: "Apa yang ada di dalam perangkat, dan bagaimana datanya sampai ke Anda",
    description:
      "SismoSmart adalah sistem pengukuran pra-peluncuran. Halaman ini menjelaskan target desain saat ini untuk deteksi, perekaman kejadian, dan pelaporan, serta memisahkannya dari kemampuan yang masih memerlukan bukti pilot.",
    sections: [
      ["Akselerometer MEMS", "Desain saat ini menargetkan sensor MEMS kelas ADXL355, sampling tiga sumbu 250 Hz, dan sasaran kebisingan terdokumentasi. Pilihan sensor final dan klaim kinerja memerlukan daftar komponen (BOM) yang dibekukan serta bukti uji meja."],
      ["Deteksi STA/LTA", "Metode STA/LTA membandingkan tingkat sinyal dalam rentang waktu pendek dan panjang untuk menandai kemungkinan kejadian. Kami sedang mengevaluasinya untuk SismoSmart. Panjang rentang, ambang, serta tingkat deteksi salah atau terlewat harus divalidasi melalui data pilot."],
      ["Sirene", "Kami menargetkan sirene pada perangkat yang berbunyi paling lambat 1 detik setelah guncangan melewati ambang, tanpa memerlukan internet atau ponsel. Target kekerasan suaranya minimal 85 dB(A) pada jarak 3 meter. Sirene berbunyi setelah guncangan dimulai; ini bukan peringatan dini gempa. Jeda, kekerasan suara, dan tingkat alarm palsu belum diukur."],
      ["Perekaman terus-menerus di perangkat", "Kami menargetkan perekaman tanpa henti minimal 120 hari, 250 sampel per detik, pada kartu 32 GB di dalam perangkat. Saat kartu penuh, data berkelanjutan yang paling lama akan dihapus, sedangkan rekaman kejadian tetap berada di area terpisah yang terlindungi. Jika koneksi putus, kejadian akan masuk antrean dan dikirim setelah koneksi pulih. Uji kapasitas, listrik padam, dan pengiriman belum dilakukan."],
      ["Konfirmasi cloud", "Korelasi beberapa perangkat adalah target desain. Jendela pemicu, aturan konfirmasi, dan dampak pada alarm palsu harus dibuktikan dengan data pilot berlabel."],
      ["Pemantauan kesehatan struktur", "Perubahan karakteristik getaran terukur dapat memberi bukti tambahan kepada insinyur. Metode ini masih dalam validasi dan tidak mendiagnosis kerusakan atau menentukan keamanan bangunan."],
      ["Laporan untuk insinyur", "Laporan yang direncanakan dapat merangkum gerakan terukur dengan besaran teknik standar. Bidang, ketidakpastian, dan alur interpretasi masih menunggu validasi pilot serta tinjauan ahli."],
      ["Konektivitas", "Desain saat ini menargetkan Ethernet dan Wi-Fi: perangkat akan memakai Ethernet jika kabel terpasang dan Wi-Fi jika tidak. Penyiapan pertama dilakukan dari ponsel lewat Bluetooth. Seluler atau LoRa berada di peta jalan dan tidak disajikan sebagai kemampuan yang sudah berjalan."],
      ["Daya", "Desain hardware menargetkan daya USB-C dan baterai yang menjaga perangkat tetap berjalan 24 jam saat listrik padam. Durasi sebenarnya dan perilaku pengiriman saat listrik padam memerlukan uji meja dan pilot."],
      ["Sertifikasi", "Sertifikasi direncanakan, belum selesai. CE/RED, BTK, RoHS, WEEE, FCC, atau persetujuan lain hanya akan diklaim setelah ada bukti dokumenter untuk model dan pasar terkait."],
    ],
  },
  pilotProgram: {
    eyebrow: "Program pilot",
    metaTitle: "Pendaftaran program pilot",
    metaDescription:
      "Pendaftaran pilot untuk apartemen, kampus, pabrik, dan gedung riset. Cakupan, jumlah perangkat, durasi, dan ketentuan komersial disepakati per lokasi.",
    title: "Kami ingin melihat perangkat ini dulu di bangunan Anda.",
    description:
      "Produk belum dijual luas. Yang kami cari pada tahap ini adalah sedikit lokasi yang serius dan orang yang mau bilang apa yang tidak jalan. Kalau Anda masuk salah satu dari empat kelompok di bawah, formulir di bagian bawah adalah pintu masuknya.",
    sections: [
      ["Apartemen", "Pilot dapat dimulai dari satu titik pengukuran, lalu mempertimbangkan lantai lain sesuai bangunan dan tujuan pengukuran. Lokasi serta pemasangan akan direncanakan bersama pengelola gedung."],
      ["Kampus dan pabrik", "Kami ingin menguji pengukuran tetap di beberapa bangunan. Dasbor bersama, jaringan, dan jumlah perangkat per bangunan akan dievaluasi selama pilot."],
      ["Pilot kota", "Kami ingin meneliti informasi apa yang dapat diperoleh dari pengukuran gerakan bangunan pada skala lingkungan. Pengumpulan data, ketelitian lokasi, akses, dan pembagiannya harus disepakati sebelum kegiatan lapangan."],
      ["Mitra riset", "Departemen teknik gempa di universitas. Data mentah dapat dibuka untuk analisis akademik sebagai imbalan masukan dan peluang publikasi bersama, tetapi hanya dengan perjanjian kerahasiaan dan berbagi data. Alur itu belum ada."],
      ["Yang kami tawarkan", "Cakupan pilot disepakati per kasus. Jumlah perangkat, durasi, kepemilikan, dukungan, dan ketentuan komersial ditetapkan dalam perjanjian pilot, bukan dijanjikan di halaman ini."],
      ["Yang kami minta sebagai gantinya", "Kami akan meminta Anda mengoordinasikan akses dan pemasangan dengan pengelola atau staf gedung. Sesi masukan dapat membantu memperbaiki pilot. Studi kasus atau pembagian data hanya dilakukan dengan kesepakatan terpisah."],
      ["Dari pendaftaran ke instalasi", "Pendaftaran ditinjau bersama kondisi bangunan, akses, jaringan, privasi, dan keselamatan. Waktu, panjang perjanjian, pengiriman, dan instalasi bergantung pada pilot terpilih dan dikonfirmasi langsung."],
    ],
  },
  investors: {
    eyebrow: "Investor",
    metaTitle: "Investor: ringkasan putaran awal",
    metaDescription:
      "Ringkasan investor kualitatif pra-peluncuran. Pembiayaan, harga, peta jalan, dan asumsi komersial terbaru dibagikan langsung karena dapat berubah.",
    title: "Data gerakan bangunan sering tidak tersedia setelah gempa.",
    description:
      "Setelah gempa besar, pemeriksaan bangunan dapat memerlukan waktu. Penghuni dan pengelola membutuhkan informasi yang dapat diandalkan saat para ahli menilai struktur. SismoSmart meneliti apakah rekaman sensor tetap dapat membantu penilaian dan penentuan prioritas pemeriksaan.",
    sections: [
      ["Masalah", "Gempa besar dapat menciptakan antrean inspeksi. SismoSmart meneliti apakah data gerakan bangunan tetap dapat memberi bukti tambahan untuk prioritas; bukan pengganti inspeksi dan tidak menentukan keamanan."],
      ["Mengapa sekarang", "Sensor MEMS modern dan hardware terhubung membuat pemantauan tetap berbiaya lebih rendah lebih praktis. Ekonomi komponen dan kinerja final tetap asumsi sampai desain dibekukan."],
      ["Pasar", "Fokus komersial awal adalah Türkiye. Ekspansi berikutnya bergantung pada permintaan tervalidasi, sertifikasi, manufaktur, dan mitra lokal; halaman ini tidak mempublikasikan ukuran pasar tanpa audit sebagai fakta terkini."],
      ["Produk", "Varian hardware, harga, langganan, dan unit ekonomi masih merupakan asumsi perencanaan. Ketentuan komersial terbaru dan model keuangan dibagikan langsung kepada investor yang relevan."],
      ["Tim", "Proyek menggabungkan produk/perangkat lunak dengan masukan teknik sipil dan gempa. Komposisi tim dan relasi penasihat dapat berubah; materi due diligence terbaru dibagikan langsung."],
      ["Kompetisi", "Lanskap mencakup sistem peringatan resmi, peringatan ponsel, instrumentasi profesional, dan produk pemantauan lain. Hipotesis SismoSmart adalah pengukuran tetap pada bangunan dan bukti pascakejadian; diferensiasi masih perlu validasi."],
      ["Peta jalan", "Urutan aktif adalah validasi pilot, penyempurnaan hardware/software, tinjauan bukti, kesiapan sertifikasi/manufaktur, lalu peluncuran hanya setelah gerbang itu terpenuhi. Tidak ada kuartal yang dijanjikan."],
      ["Putaran awal", "Jumlah pendanaan, masa bertahan kas, alokasi, serta asumsi hibah atau kredit adalah input perencanaan bertanggal. Ketentuan pembiayaan terbaru dibagikan langsung, bukan disimpulkan dari angka publik lama."],
      ["Yang kami cari", "Investor angel dan dana tahap awal yang pernah melihat startup hardware. Mitra dengan akses ke regulasi, manufaktur, dan jaringan asuransi di Türkiye lebih berharga bagi kami daripada uang cepat. Dokumen teknis rinci dan model keuangan kami bagikan di bawah perjanjian kerahasiaan."],
    ],
  },
  faq: {
    eyebrow: "FAQ",
    metaTitle: "Pertanyaan yang sering diajukan",
    metaDescription:
      "Jawaban langsung tentang peringatan gempa, keamanan bangunan, data, privasi, instalasi, dan waktu peluncuran.",
    title: "Pertanyaan yang sering diajukan",
    description:
      "Produk gempa gampang sekali dijanjikan berlebihan. Kami berusaha menjaga batas perangkat ini tetap terlihat. Kalau pertanyaan Anda belum terjawab di sini, tulis ke info@sismosmart.com.",
    sections: [
      ["Apakah perangkat ini memperingatkan saya sebelum gempa?", "Tidak. SismoSmart bukan layanan peringatan dini dan tidak menjanjikan peringatan sebelum gempa. Kami merancang sirene agar berbunyi hanya setelah guncangan sampai di perangkat dan melewati ambang. Untuk keadaan darurat, ikuti peringatan resmi."],
      ["Bisakah satu perangkat menyatakan bangunan saya aman?", "Tidak bisa. Yang berhak menyatakan sebuah bangunan aman atau tidak aman adalah insinyur, bukan perangkat. Yang dilakukan perangkat adalah meninggalkan data konkret untuk insinyur itu."],
      ["Data apa yang Anda kumpulkan?", "Di situs saat ini kami memproses data yang Anda kirim melalui formulir kontak dan permohonan pilot, alamat email buletin, preferensi cookie, dan, hanya jika Anda setuju, data analitik. Alat dan penyedianya tercantum dalam kebijakan privasi. Data perangkat pilot di masa depan dapat mencakup gerakan, kondisi lingkungan, dan status perangkat. Cakupan serta masa penyimpanan akan dijelaskan sebelum pengumpulan."],
      ["Apakah lokasi persis saya terbuka?", "Saat ini situs web ini tidak mengumpulkan data lokasi perangkat. Jika pilot mendatang memerlukan informasi lokasi, ketelitian dan aturan pembagiannya akan dijelaskan sebelum pengumpulan."],
      ["Bisakah peneliti mengakses data saya?", "Hanya setelah data dianonimkan dan hanya dengan perjanjian terpisah dengan Anda. Alur itu belum ada; masih ada di peta jalan."],
      ["Apa bedanya dari peringatan gempa Google?", "Sistem peringatan gempa Android dari Google menggunakan data akselerometer banyak ponsel untuk membantu mendeteksi gempa dan mengirim peringatan. SismoSmart bertujuan merekam gerakan di titik tetap pada bangunan tertentu. Keduanya memiliki fungsi berbeda."],
      ["Apa yang terjadi saat internet putus?", "Kami merancang perangkat agar sirene dan perekaman tidak memerlukan internet. Saat internet putus, perekaman ditargetkan berlanjut pada kartu di perangkat dan kejadian yang tertunda dikirim setelah koneksi pulih. Perilaku ini akan dipastikan lewat pilot."],
      ["Bagaimana saat listrik padam?", "Targetnya, perangkat berjalan 24 jam dengan baterai dan tetap merekam. Durasi ini belum diukur dan akan dipastikan lewat uji meja dan pilot. Jika internet juga putus, rekaman baru bisa dikirim setelah koneksi pulih."],
      ["Seberapa sulit instalasinya?", "Kami menargetkan pemasangan yang mudah. Petunjuk penempatan, daya, koneksi, dan penyandingan akan dipastikan setelah pengujian pilot."],
      ["Berapa banyak yang sebaiknya dipasang dalam satu bangunan?", "Belum ada jumlah universal yang tervalidasi. Penempatan tergantung bangunan, tujuan pengukuran, dan tinjauan teknik; susunan multi-perangkat dievaluasi per lokasi."],
      ["Apa arti PGA, PGV, dan MMI?", "PGA, PGV, dan intensitas Modified Mercalli adalah konsep standar. Laporan SismoSmart di masa depan hanya akan menggunakan besaran terukur atau turunan setelah metode dan ketidakpastiannya tervalidasi."],
      ["Apa yang dikatakan frekuensi alami?", "Bangunan memiliki karakteristik getaran terukur termasuk frekuensi alami. Perubahan dapat memberi bukti tambahan, tetapi tidak mendiagnosis kerusakan atau keamanan sendirian."],
      ["Ke arah mana perangkat harus menghadap?", "Arah pemasangan sensor berpengaruh saat menafsirkan sumbu pengukuran. Petunjuk akhir pemasangan dan penempatan akan ditentukan setelah perangkat keras dan metode pengukurannya divalidasi."],
      ["Apakah perangkat merekam suara?", "SismoSmart dirancang untuk mengukur gerakan bangunan dengan akselerometer, bukan merekam percakapan atau suara sekitar. Komponen akhir akan dipastikan melalui validasi perangkat keras."],
      ["Apakah data saya meninggalkan Türkiye?", "Lokasi data pilot belum final. Sebelum data perangkat dikumpulkan, setiap perjanjian pilot akan menjelaskan lokasi pemrosesan, transfer, masa simpan, dan dasar hukum yang berlaku."],
      ["Kapan mulai dijual?", "Belum ada tanggal penjualan publik yang pasti. SismoSmart masih pra-peluncuran; bukti pilot, kesiapan hardware, sertifikasi, dan manufaktur akan menentukan jadwal."],
    ],
  },
  security: {
    eyebrow: "Keamanan",
    metaTitle: "Keamanan",
    metaDescription:
      "Bagaimana kami menangani keamanan situs, persetujuan, data perangkat, pengiriman terenkripsi, dan privasi selama fase pilot.",
    title: "Data yang tidak pernah dikumpulkan adalah data yang tidak bisa bocor.",
    description:
      "Itu aturan dasar kami. Saat ini yang sudah berjalan hanyalah situs web, tapi sisi perangkat kami bangun dengan aturan yang sama.",
    sections: [
      ["Data minimal secara default", "Situs web yang aktif saat ini hanya mengumpulkan data yang dijelaskan di halaman Privasi. Telemetri perangkat masa depan masih merupakan area desain produk dan kebijakan yang akan didokumentasikan sebelum pilot."],
      ["Persetujuan sebelum analitik", "Analitik web hanya dimuat setelah Anda memberi persetujuan. Anda bisa membatalkan pilihan itu kapan saja lewat tautan di bagian bawah halaman."],
      ["Pengiriman terenkripsi", "Situs web saat ini menggunakan HTTPS dan header keamanan. Enkripsi perangkat serta siklus hidup kunci adalah target desain sampai protokol yang diterapkan ditinjau dan divalidasi."],
      ["Tidak ada rahasia yang sampai ke browser", "Kunci privat dan token layanan tidak pernah muncul di kode yang dikirim ke browser. Semuanya tetap di konfigurasi sisi server yang terlindungi."],
      ["Pelaporan kerentanan", "Kalau Anda menemukan masalah keamanan di situs atau di materi pra-peluncuran, tulis ke info@sismosmart.com. Kami berterima kasih kepada peneliti yang mengungkapkannya secara bertanggung jawab."],
      ["Rencana keamanan perangkat", "Firmware bertanda tangan, penyimpanan terenkripsi, kunci per perangkat, dan pembaruan dengan rollback adalah target keamanan, bukan kemampuan yang sudah berjalan. Klaim akan dibuat hanya setelah ada bukti implementasi dan tinjauan."],
    ],
  },
});
