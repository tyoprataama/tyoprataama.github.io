-- Copy baru untuk beranda (hero, about, facts, kontak), versi recruiter.
-- Jalankan di Supabase > SQL Editor. Hanya mengubah baris home_content id = 1.
-- hero, about, contact: kunci baru digabung ke isi lama, jadi email, foto profil, link resume, dan kedua eyebrow tetap.
-- (hero.eyebrow = badge status di kartu jam bagian Kontak; contact.eyebrow = label kecil di atas judul Kontak.)
-- facts: diganti seluruhnya (4 kartu).
-- Setelah itu jalankan ulang deploy (atau tunggu deploy harian) supaya HTML prerender ikut berubah.

update home_content
set
  hero = coalesce(hero, '{}'::jsonb) || jsonb_build_object(
    'titleText',    'I keep operations *safe*, #measured#, and on *budget.*',
    'titleTextId',  'Saya menjaga operasional tetap *aman*, #terukur#, dan sesuai *anggaran.*',
    'subtitle',     'Economics graduate (GPA 3.56) certified AK3 Umum by Kemnaker and BNSP, with 3+ years running daily field operations. Looking for my first HSE, operations, or cost control role in Indonesia’s industrial sector.',
    'subtitleId',   'Lulusan Ekonomi (IPK 3,56) bersertifikat AK3 Umum dari Kemnaker dan BNSP, dengan 3+ tahun menjalankan operasional lapangan harian. Mencari posisi pertama di bidang K3, operasional, atau cost control di sektor industri Indonesia.',
    'focus',        'HSE & Operations roles in Industry',
    'focusId',      'Posisi K3 & Operasional di Industri',
    'workButton',   'Get in touch',
    'workButtonId', 'Hubungi saya'
  ),
  about = coalesce(about, '{}'::jsonb) || jsonb_build_object(
    'profile',   'I graduated in Economics from IAIN Kediri with a 3.56 GPA and hold the AK3 Umum certificate from Kemnaker and the BNSP general OHS competency. Since October 2023 I have run daily operations on my family’s four plots in Kediri: planning the work, coordinating the crew, and recording every cost.',
    'profileId', 'Saya lulusan Ekonomi IAIN Kediri dengan IPK 3,56, memegang sertifikat AK3 Umum dari Kemnaker dan kompetensi K3 umum dari BNSP. Sejak Oktober 2023 saya menjalankan operasional harian di empat lahan keluarga di Kediri: merencanakan pekerjaan, mengatur kru, dan mencatat setiap biaya.',
    'details',   'I built Taniku to track income and cost per plot, then used its 218 records to report four seasons of results: IDR 148.3 million in revenue at an 18.1% net margin. I want to bring the same habits to an industrial operation: spot the hazard early, write everything down, and let the numbers guide the decision.',
    'detailsId', 'Saya membangun Taniku untuk mencatat pemasukan dan biaya per lahan, lalu memakai 218 catatannya untuk melaporkan hasil empat musim: pendapatan Rp148,3 juta dengan margin bersih 18,1%. Kebiasaan yang sama ingin saya bawa ke operasional industri: temukan bahaya lebih awal, catat semuanya, dan biarkan angka yang menuntun keputusan.'
  ),
  facts = '[
    {"k": "Education", "kId": "Pendidikan", "v": "3.56", "vId": "3,56", "s": " / 4.00 GPA", "sId": " / 4,00 IPK"},
    {"k": "Certification", "kId": "Sertifikasi", "v": "AK3 Umum", "vId": "AK3 Umum", "s": " Kemnaker & BNSP", "sId": " Kemnaker & BNSP"},
    {"k": "Field operations", "kId": "Operasional lapangan", "v": "3+ yrs", "vId": "3+ thn", "s": " 4 plots, daily", "sId": " 4 lahan, harian"},
    {"k": "Target", "kId": "Target", "v": "Industry", "vId": "Industri", "s": " HSE & operations", "sId": " K3 & operasional"}
  ]'::jsonb,
  contact = coalesce(contact, '{}'::jsonb) || jsonb_build_object(
    'titleLead',       'Let’s',
    'titleLeadId',     'Mari',
    'titleEmphasis',   'talk.',
    'titleEmphasisId', 'bicara.'
  ),
  updated_at = now()
where id = 1;
