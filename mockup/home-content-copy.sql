-- Brief perbaikan portofolio, 2 Januari 2027. Jalankan sekali di Supabase > SQL Editor.
-- Satu transaksi: kalau ada satu perintah gagal, tidak ada yang berubah.
-- Tidak menghapus baris apa pun. Yang sengaja TIDAK diubah (menunggu jawaban Tyo):
--   (tidak ada; semua pertanyaan sudah dijawab. Publikasi & prestasi ada di kode, bukan database.)
-- Cadangan isi lama (opsional, jalankan dulu dan simpan hasilnya):
--   select * from home_content where id = 1;
--   select id, title, title_id, description, description_id, sort_order, is_pinned from home_projects;
--   select id, role, role_id, company_id, description, description_id from home_experiences;

begin;

-- 1. Beranda: hero, tentang, kartu angka. Eyebrow, email, foto, resume, dan judul kontak tidak disentuh.
update home_content
set
  hero = coalesce(hero, '{}'::jsonb) || jsonb_build_object(
    'titleText',   $$I run field work, record what it *costs*, and report it *clearly.*$$,
    'titleTextId', $$Saya mengurus pekerjaan lapangan, mencatat *biayanya*, dan melaporkannya dengan *rapi.*$$,
    'subtitle',    $$Economics graduate with AK3 Umum certification from Kemnaker and OHS competency from BNSP. Since October 2023 I have handled operations and records for my family’s farm in Kediri. I am now looking for a role in administration, operations, or OHS.$$,
    'subtitleId',  $$Lulusan Ekonomi dengan sertifikat AK3 Umum Kemnaker dan kompetensi K3 BNSP. Sejak Oktober 2023 saya mengurus operasional dan pencatatan usaha tani keluarga di Kediri. Saat ini saya mencari pekerjaan di bidang administrasi, operasional, atau K3.$$,
    'focus',       $$Administration, Operations, OHS$$,
    'focusId',     $$Administrasi, Operasional, K3$$
  ),
  about = coalesce(about, '{}'::jsonb) || jsonb_build_object(
    'profile',   $$I graduated in Economics from IAIN Kediri with a 3.56 GPA and hold the AK3 Umum certificate from Kemnaker and the BNSP general OHS competency. Since October 2023 I have handled daily operations for my family’s farm in Kediri: planning the work, organizing workers, and recording costs. It has grown from one plot in the 2023 season to four in 2026.$$,
    'profileId', $$Saya lulusan Ekonomi IAIN Kediri dengan IPK 3,56, memegang sertifikat AK3 Umum dari Kemnaker dan kompetensi K3 umum dari BNSP. Sejak Oktober 2023 saya mengurus operasional harian usaha tani keluarga di Kediri, mulai dari merencanakan pekerjaan, mengatur pekerja, sampai mencatat biaya. Lahannya bertambah dari satu pada musim 2023 menjadi empat pada musim 2026.$$,
    'details',   $$I built Taniku to track income and costs per plot, then used 199 transactions from four seasons to prepare the annual report: IDR 148.3 million in revenue at an 18.1% net margin. I want to bring that habit of recording and reporting to my next workplace.$$,
    'detailsId', $$Saya membangun Taniku untuk mencatat pemasukan dan biaya per lahan, lalu memakai 199 transaksi dari empat musim untuk menyusun laporan tahunan. Hasilnya, pendapatan Rp148,3 juta dengan margin bersih 18,1%. Kebiasaan mencatat dan melaporkan itu ingin saya bawa ke tempat kerja berikutnya.$$
  ),
  facts = $$[
    {"k": "Education", "kId": "Pendidikan", "v": "3.56", "vId": "3,56", "s": " / 4.00 GPA", "sId": " / 4,00 IPK"},
    {"k": "Certification", "kId": "Sertifikasi", "v": "AK3 Umum", "vId": "AK3 Umum", "s": " Kemnaker & BNSP", "sId": " Kemnaker & BNSP"},
    {"k": "Field operations", "kId": "Operasional lapangan", "v": "Since 2023", "vId": "Sejak 2023", "s": " from 1 to 4 plots", "sId": " dari 1 menjadi 4 lahan"},
    {"k": "Looking for", "kId": "Mencari", "v": "Admin", "vId": "Admin", "s": " operations & OHS", "sId": " operasional & K3"}
  ]$$::jsonb,
  updated_at = now()
where id = 1;

-- 2. Proyek: urutan baru dan teks. Hanya Taniku yang disematkan.
update home_projects set is_pinned = (id = '6e534c1b-73e3-4e2b-ae00-00650b57aaf4'),
  sort_order = case id
    when '6e534c1b-73e3-4e2b-ae00-00650b57aaf4' then 1  -- Taniku
    when '456397cb-2625-4870-8d80-d0dd1a53ccf0' then 2  -- Laporan Audit K3
    when 'fc05306f-b676-4433-95ca-dd482bf4420a' then 3  -- Keuanganku
    when '69240839-ce79-4d56-8d44-a5d17810868a' then 4  -- Laporan Tahunan Taniku
    when '5fdcbd46-8485-4f6a-926a-7e2a491c06b6' then 5  -- Sistem SoftwareSeni
    when '8e4b5721-a0c5-4004-bcf7-d94738d3f9bc' then 6  -- Brand Guidelines
    else sort_order end;

update home_projects set
  title          = $$OHS Audit Report, Djombang Baru Sugar Factory (team project)$$,
  title_id       = $$Laporan Audit K3 Pabrik Gula Djombang Baru (kerja tim)$$,
  description    = description || $$ This report was my final assignment for the AK3 Umum training by Kemnaker.$$,
  description_id = description_id || $$ Laporan ini merupakan tugas akhir pelatihan AK3 Umum Kemnaker.$$
where id = '456397cb-2625-4870-8d80-d0dd1a53ccf0'
  and description_id not like '%tugas akhir pelatihan AK3 Umum%';  -- aman dijalankan ulang

update home_projects set
  title          = $$Keuanganku: Small Business Bookkeeping and Procurement$$,
  title_id       = $$Keuanganku: Pembukuan Usaha dan Alur Pengadaan$$,
  description    = $$A web app I built to learn procurement. Follow one purchase from request, quotation, order, and goods receipt to invoice and payment. It also covers bookkeeping, sales notes, and stock. The demo uses sample data and needs no sign-up.$$,
  description_id = $$Aplikasi web yang saya bangun untuk mempelajari pengadaan. Satu pembelian bisa diikuti dari permintaan, perbandingan penawaran, pesanan, penerimaan barang, sampai tagihan dan pembayaran. Ada juga pembukuan, nota, dan stok. Demonya memakai data contoh dan bisa dicoba tanpa mendaftar.$$
where id = 'fc05306f-b676-4433-95ca-dd482bf4420a';

update home_projects set
  description = replace(replace(description,
    $$four seasons of managing four plots totaling 7,160 m²$$, $$four seasons of a farm that grew from one plot to four (7,160 m²)$$),
    $$Its data comes from 218 transactions recorded in Taniku$$, $$Its data comes from 199 transactions recorded in Taniku for the 2023–2026 seasons$$),
  description_id = replace(replace(description_id,
    $$empat musim pengelolaan empat lahan seluas 7.160 m²$$, $$empat musim usaha tani yang tumbuh dari satu menjadi empat lahan (7.160 m²)$$),
    $$Datanya berasal dari 218 transaksi yang tercatat di Taniku$$, $$Datanya berasal dari 199 transaksi musim 2023–2026 yang tercatat di Taniku$$)
where id = '69240839-ce79-4d56-8d44-a5d17810868a';

update home_projects set
  description    = replace(description, $$Coordinated a cross functional team with SCRUM and delivered the project on schedule.$$, $$Built with the internship team using SCRUM.$$),
  description_id = replace(description_id, $$Mengoordinasikan tim lintas fungsi dengan SCRUM dan menyelesaikan proyek tepat waktu.$$, $$Dikerjakan bersama tim magang dengan metode SCRUM.$$),
  category_id    = replace(category_id, $$Kerjasama tim$$, $$Kerja sama tim$$)
where id = '5fdcbd46-8485-4f6a-926a-7e2a491c06b6';

-- 3. Pengalaman.
update home_experiences set
  role    = $$Farm Operations & Administration$$,
  role_id = $$Operasional & Administrasi Pertanian$$
where id = '18ecc078-5fb0-4666-8e73-5e8fc4a08fad';

update home_experiences set
  company_id     = $$Digital Talent Scholarship · Kementerian Komunikasi dan Informatika (Kominfo)$$,
  description    = $$Trained in data preparation, modeling, and visualization with Power BI. This training was part of the Digital Talent Scholarship program run by the Ministry of Communication and Informatics.$$,
  description_id = $$Mengikuti pelatihan persiapan data, pemodelan, dan visualisasi menggunakan Power BI. Pelatihan ini bagian dari program Digital Talent Scholarship, Kementerian Komunikasi dan Informatika.$$
where id = '6b36727d-e890-4f6d-ad46-010e666c8647';

update home_experiences set
  period    = $$April 2024 - May 2024$$,
  period_id = $$April 2024 - Mei 2024$$
where id = '6b36727d-e890-4f6d-ad46-010e666c8647';

update home_experiences set
  role              = $$React Developer Intern$$,
  role_id           = $$Magang React Developer$$,
  document_title    = $$Magang React Developer$$,
  document_title_en = $$React Developer Intern$$
where id = '6a55c55f-11c5-4692-abf9-89048bcec968';

-- 4. Artikel "Siapa Saya": kalimat penutup (pullquote terakhir). Isi lain tidak berubah.
update home_articles set
  body    = replace(body::text,
    $$Saya bukan kandidat yang paling berpengalaman. Tapi saya adalah orang yang akan belajar dengan cepat, beradaptasi dengan sigap, dan tidak butuh waktu lama untuk bisa diandalkan. Saya hanya butuh satu kesempatan.$$,
    $$Saat ini saya terbuka untuk posisi administrasi, operasional, dan K3. CV dan contoh pekerjaan saya ada di halaman depan, dan saya senang kalau bisa berbincang lebih lanjut.$$)::jsonb,
  body_en = replace(body_en::text,
    $$I am not the most experienced candidate. But I am someone who will learn fast, adapt quickly, and not take long to be someone you can rely on. I only need one chance to show it.$$,
    $$I am open to roles in administration, operations, and OHS. My resume and work samples are on the home page, and I would be glad to talk further.$$)::jsonb
where slug = 'career-siapakah-saya-2026';

-- Cek sebelum commit: semua harus bernilai 0.
select
  (select count(*) from home_projects where description ilike '%218%' or description_id ilike '%218%') as sisa_218,
  (select count(*) from home_projects where description_id ilike '%Mengoordinasikan tim%') as sisa_koordinasi,
  (select count(*) from home_experiences where description_id ilike '%Kementrian%') as sisa_kementrian,
  (select count(*) from home_articles where slug = 'career-siapakah-saya-2026' and body::text ilike '%satu kesempatan.%') as sisa_penutup;

commit;
