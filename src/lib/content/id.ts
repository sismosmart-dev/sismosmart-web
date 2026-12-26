import type { SiteCopy } from "@/lib/site";

export const idCopy: SiteCopy = {
  accessibility: { skipToContent: "Lewati ke konten" },
  meta: {
    title: "Pemantauan seismik untuk bangunan Anda",
    description:
      "SismoSmart adalah monitor seismik bangunan pra-peluncuran yang dirancang untuk merekam gerakan saat guncangan dan memberi data untuk tinjauan pascakejadian oleh tenaga ahli.",
  },
  navigation: {
    eyebrow: "Pemantauan seismik untuk bangunan",
    primaryCta: "Daftar pilot",
    links: [
      { label: "Teknologi", href: "/technology" },
      { label: "Produk", href: "/product" },
      { label: "Pilot", href: "/pilot-program" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  hero: {
    badge: "Startup hardware tahap awal",
    title: "Kami sedang mengembangkan perangkat yang mengukur bagaimana bangunan Anda bergerak saat gempa.",
    description:
      "SismoSmart adalah perangkat dinding pra-peluncuran yang dirancang untuk mengukur dan merekam gerakan bangunan. Deteksi, notifikasi, konektivitas, dan kinerja masih menunggu validasi pilot.",
    primaryCta: "Daftar pilot",
    secondaryCta: "Ringkasan investor",
    tertiaryCta: "Lihat teknologi",
    primaryHref: "/pilot-program",
    secondaryHref: "/investors",
    tertiaryHref: "/technology",
    stats: [
      { label: "Pemasangan", value: "Tetap di dinding" },
      { label: "Deteksi", value: "Di perangkat" },
      { label: "Target sampling", value: "250 Hz, 3 sumbu" },
      { label: "Target daya", value: "Baterai 24 jam" },
    ],
    deviceEyebrow: "Perangkat SismoSmart",
    deviceTitle: "Rencana perangkat 100 × 100 mm yang dipasang di dinding dan ditenagai dari stopkontak",
    deviceDescription: "Desain menargetkan pemasangan di dinding, daya dari stopkontak, pemasangan melalui aplikasi, dan koneksi internet lewat Ethernet atau Wi-Fi. Perekaman getaran secara mandiri dan fitur di bawah ini masih perlu divalidasi melalui pilot.",
    deviceSpecs: ["Pengukuran gerak tiga sumbu", "Sirene yang tetap berbunyi tanpa internet", "Target perekaman terus-menerus minimal 120 hari", "Enkripsi data perangkat"],
    meterTopLabel: "Deteksi",
    meterTopValue: "Menunggu validasi",
    meterBottomLabel: "Data",
    meterBottomValue: "Enkripsi direncanakan",
    imageAlt: "Perangkat pemantauan seismik SismoSmart dengan LED status",
  },
  trust: {
    eyebrow: "Posisi kami",
    title: "Ada hal-hal yang tidak bisa dilakukan perangkat ini.",
    description:
      "SismoSmart masih dalam fase pilot. Yang ia lakukan adalah merekam apa yang terjadi di dalam bangunan Anda dan mengubahnya menjadi data yang bisa Anda tinjau nanti. Kami tidak bersaing dengan sistem peringatan resmi atau dengan inspeksi struktur setelah gempa. Keduanya tetap pada tempatnya. Kami mengisi celah di antaranya.",
    items: [
      { label: "Tahap", value: "Pilot" },
      { label: "Tugas utama", value: "Merekam gerakan" },
      { label: "Keputusan struktural", value: "Tetap di insinyur" },
    ],
  },
  howItWorks: {
    eyebrow: "Cara kerja",
    title: "Rencana pemasangan dan perekaman",
    description:
      "Kalibrasi pilot ditujukan untuk mempelajari profil getaran normal bangunan dan menguji apakah gerakan yang tidak biasa dapat dibedakan dari kebisingan harian. Positif palsu dan kejadian terlewat masih mungkin.",
    steps: [
      { title: "Pasang di dinding", description: "Kami berencana memasang perangkat di titik dalam ruangan yang stabil, sesuai bangunan dan tujuan pengukuran. Lokasi serta cara pemasangan akan ditetapkan melalui pilot." },
      { title: "Pasangkan dari aplikasi", description: "Penyandingan akan dilakukan lewat Bluetooth. Kami merancang perangkat agar tersambung lewat kabel Ethernet, atau lewat Wi-Fi jika tidak ada kabel. Alur aplikasi dan keandalan koneksi masih perlu diuji." },
      { title: "Ia mempelajari bangunan", description: "Kalibrasi pilot ditujukan untuk membangun garis dasar dari getaran sehari-hari seperti lalu lintas dan angin. Metodenya masih memerlukan bukti lapangan sebelum dapat disebut andal." },
      { title: "Memberi notifikasi saat guncangan dimulai", description: "Saat guncangan melewati ambang yang ditetapkan, perangkat ditargetkan membunyikan sirenenya sendiri dan, jika ada koneksi, mengirim notifikasi ke ponsel. Jeda sirene dan alarm palsu akan diukur dalam uji laboratorium dan lapangan." },
      { title: "Merekam kejadiannya", description: "Kami menargetkan perekaman terus-menerus minimal 120 hari pada kartu di dalam perangkat. Rekaman kejadian akan disimpan di perangkat terlebih dahulu, lalu diunggah ke cloud saat koneksi tersedia. Alur lengkapnya harus divalidasi lewat pilot sebelum diperlakukan sebagai kemampuan perangkat yang sudah berjalan." },
      { title: "Lebih banyak perangkat, lebih baik", description: "Beberapa perangkat dapat memberi bukti yang berguna tentang gerakan relatif antarlantai dan korelasi kejadian. Akurasi dan pengaruhnya terhadap alarm palsu masih perlu validasi pilot." },
    ],
  },
  features: {
    eyebrow: "Apa fungsinya",
    title: "Fitur yang sedang kami kembangkan",
    description:
      "Prioritas kami adalah merekam gerakan bangunan saat guncangan. Notifikasi, pemantauan jangka panjang, dan laporan masih perlu dievaluasi melalui proyek pilot.",
    items: [
      { accent: "01", title: "Deteksi guncangan", description: "Desain saat ini menargetkan sensor MEMS kelas ADXL355 dan sampling tiga sumbu 250 Hz. Klaim deteksi dan kinerja memerlukan bukti uji meja dan pilot." },
      { accent: "02", title: "Sirene dan notifikasi aplikasi", description: "Kami menargetkan sirene yang berbunyi paling lambat 1 detik setelah ambang terlewati. Sirene tidak akan bergantung pada internet atau ponsel, sedangkan notifikasi memerlukan koneksi. SismoSmart bukan layanan darurat atau sistem peringatan resmi; ikuti peringatan resmi." },
      { accent: "03", title: "Pemantauan getaran bangunan", description: "Perubahan karakteristik getaran yang terukur dapat memberi bukti tambahan kepada insinyur. Ini bukan diagnosis dan tidak menentukan apakah bangunan aman." },
      { accent: "04", title: "Laporan setelah kejadian", description: "Laporan pascakejadian yang direncanakan bertujuan merangkum gerakan terukur untuk tinjauan oleh tenaga ahli. Isi laporan dan interpretasinya masih menunggu validasi pilot." },
      { accent: "05", title: "Pengukuran lingkungan", description: "Pengukuran lingkungan adalah target desain untuk membantu memisahkan efek musiman dari perubahan lain. Dengan sendirinya ini tidak mengidentifikasi kerusakan." },
      { accent: "06", title: "Perbandingan antarperangkat", description: "Korelasi beberapa perangkat adalah target desain. Dampaknya pada waktu konfirmasi dan alarm palsu belum dibuktikan lewat pilot." },
    ],
  },
  demo: {
    eyebrow: "Alur data",
    title: "Rencana alur data dari perangkat ke ponsel",
    description: "Pengukuran lokal dan pengiriman data yang aman saat koneksi tersedia adalah target desain. Keamanan perangkat, laporan, dan tampilan tren jangka panjang masih perlu divalidasi melalui pilot.",
    previewLabel: "Rekaman bangunan",
    networkLabel: "Jaringan lingkungan",
    sensorLabel: "Perangkat",
    sensorValue: "Status contoh",
    eventLabel: "Kejadian terakhir",
    eventValue: "Rekaman contoh",
    bullets: [
      "Desain saat ini menargetkan sensor kelas ADXL355, sampling tiga sumbu 250 Hz, dan sasaran kebisingan yang terdokumentasi; kinerja akhir menunggu daftar komponen (BOM) yang dibekukan dan pengujian meja.",
      "Persyaratan akses dan pemrosesan data perangkat, termasuk informasi pribadi yang mungkin diperlukan, belum final dan harus ditetapkan sebelum pengumpulan data pilot.",
      "Desain bertujuan menyediakan rekaman gerakan untuk tinjauan insinyur yang berkualifikasi, bukan untuk keputusan keamanan bangunan.",
    ],
    cta: "Lihat teknologi",
    ctaHref: "/technology",
  },
  proof: {
    eyebrow: "Jalur pilot",
    title: "Kami ingin mencobanya dulu di segelintir bangunan nyata.",
    description:
      "Sebelum produk ini dibesarkan, kami ingin melihatnya di lapangan. Masukan dari pilot pertama akan menentukan bentuk akhir perangkatnya. Untuk sekarang kami berbicara dengan tiga kelompok.",
    cards: [
      { title: "Apartemen", description: "Jumlah perangkat, durasi, kepemilikan, dan ketentuan komersial disepakati per lokasi. Halaman ini tidak menjanjikan perangkat gratis atau durasi pilot tetap.", highlight: "Ketentuan disepakati" },
      { title: "Kampus dan pabrik", description: "Kami ingin mengevaluasi pengukuran tetap di beberapa bangunan. Dasbor bersama dan jumlah perangkat per bangunan belum ditetapkan.", highlight: "Korporat" },
      { title: "Kemitraan universitas", description: "Akses riset memerlukan ketentuan pilot yang jelas, kontrol privasi, dan perjanjian berbagi data terpisah. Ini bukan alur data bawaan.", highlight: "Kolaborasi akademik" },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Pertanyaan yang sering diajukan",
    description: "Kalau pertanyaan Anda ada di sini, jawabannya juga ada. Kalau tidak, tulis ke info@sismosmart.com dan kami jawab. Daftar lengkapnya ada di halaman FAQ.",
    items: [
      { title: "Apakah perangkat ini memperingatkan sebelum gempa?", description: "Tidak. SismoSmart bukan layanan peringatan dini dan tidak menjanjikan peringatan sebelum gempa. Kami merancang sirene agar berbunyi hanya setelah guncangan sampai di perangkat dan melewati ambang. Untuk keadaan darurat, ikuti peringatan resmi." },
      { title: "Apa bedanya dengan peringatan gempa Google?", description: "Sistem peringatan gempa Android dari Google menggunakan data akselerometer banyak ponsel untuk membantu mendeteksi gempa dan mengirim peringatan. SismoSmart bertujuan merekam gerakan di titik tetap pada bangunan tertentu. Keduanya memiliki fungsi berbeda." },
      { title: "Bisakah satu perangkat menyatakan bangunan saya aman?", description: "Tidak bisa. Yang berhak menyatakan sebuah bangunan aman atau tidak aman adalah insinyur, bukan perangkat. Yang dilakukan perangkat adalah meninggalkan data konkret untuk insinyur itu." },
      { title: "Apakah pemasangannya sulit?", description: "Kami menargetkan pemasangan yang mudah. Petunjuk penempatan, daya, koneksi, dan penyandingan akan dipastikan setelah pengujian pilot." },
      { title: "Bagaimana jika listrik atau internet padam?", description: "Kami merancang perangkat agar tetap berjalan dan merekam dengan baterai selama 24 jam saat listrik padam, serta menyimpan rekaman di perangkat saat internet putus. Angka 24 jam adalah target: daya tahan sebenarnya dan pengiriman setelah koneksi pulih akan dipastikan lewat uji perangkat keras dan pilot." },
      { title: "Kapan mulai dijual?", description: "Belum ada tanggal penjualan publik yang pasti. SismoSmart masih pra-peluncuran; bukti pilot, kesiapan hardware, sertifikasi, dan manufaktur akan menentukan jadwal." },
    ],
  },
  newsletter: {
    eyebrow: "Hubungi kami",
    title: "Mari bicara sebelum peluncuran.",
    description:
      "Kalau Anda pengelola gedung yang ingin ikut pilot, investor, atau perwakilan organisasi mitra, ceritakan singkat apa yang Anda cari. Kami arahkan ke orang yang tepat.",
    inputLabel: "Email",
    placeholder: "anda@perusahaan.com",
    button: "Kirim",
    consent: "Saya setuju menerima email tentang peluncuran, pilot, dan kabar investor SismoSmart.",
    note: "Kami memakai email Anda hanya untuk tujuan ini.",
    loading: "Mengirim...",
    success: "Pesan Anda sudah sampai. Kami segera menghubungi Anda.",
    error: "Ada masalah. Coba lagi.",
    missingEndpoint: "Form belum terhubung. Anda bisa email langsung ke info@sismosmart.com.",
    rateLimited:
      "Terlalu banyak percobaan. Silakan coba lagi beberapa menit lagi.",
  },
  footer: {
    legal: "SismoSmart. Semua hak dilindungi.",
  },
};
