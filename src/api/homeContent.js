import { supabase } from '../lib/supabase.js'

export const DEFAULT_HOME_CONTENT = {
  hero: {
    eyebrow: 'Open to work',
    eyebrowId: 'Terbuka untuk kerja',
    titleText: 'I run field work, record what it *costs*, and report it *clearly.*',
    titleTextId: 'Saya mengurus pekerjaan lapangan, mencatat *biayanya*, dan melaporkannya dengan *rapi.*',
    titleLine1: 'Turning economics, data',
    titleLine2: 'and field',
    emphasis1: 'safety',
    titleLine3: 'into real',
    emphasis2: 'impact.',
    subtitle: 'Economics graduate with AK3 Umum certification from Kemnaker and OHS competency from BNSP. Since October 2023 I have handled operations and records for my family’s farm in Kediri. I am now looking for a role in administration, operations, or OHS.',
    subtitleId: 'Lulusan Ekonomi dengan sertifikat AK3 Umum Kemnaker dan kompetensi K3 BNSP. Sejak Oktober 2023 saya mengurus operasional dan pencatatan usaha tani keluarga di Kediri. Saat ini saya mencari pekerjaan di bidang administrasi, operasional, atau K3.',
    basedIn: 'Kediri, East Java, ID',
    basedInId: 'Kediri, Jawa Timur, ID',
    focus: 'Administration, Operations, OHS',
    focusId: 'Administrasi, Operasional, K3',
    workButton: 'Get in touch',
    workButtonId: 'Hubungi saya',
    blogButton: 'Read my writing',
    blogButtonId: 'Baca tulisan saya',
  },
  about: {
    profile: 'I graduated in Economics from IAIN Kediri with a 3.56 GPA and hold the AK3 Umum certificate from Kemnaker and the BNSP general OHS competency. Since October 2023 I have handled daily operations for my family’s farm in Kediri: planning the work, organizing workers, and recording costs. It has grown from one plot in the 2023 season to four in 2026.',
    profileId: 'Saya lulusan Ekonomi IAIN Kediri dengan IPK 3,56, memegang sertifikat AK3 Umum dari Kemnaker dan kompetensi K3 umum dari BNSP. Sejak Oktober 2023 saya mengurus operasional harian usaha tani keluarga di Kediri, mulai dari merencanakan pekerjaan, mengatur pekerja, sampai mencatat biaya. Lahannya bertambah dari satu pada musim 2023 menjadi empat pada musim 2026.',
    details: 'I built Taniku to track income and costs per plot, then used 199 transactions from four seasons to prepare the annual report: IDR 148.3 million in revenue at an 18.1% net margin. I want to bring that habit of recording and reporting to my next workplace.',
    detailsId: 'Saya membangun Taniku untuk mencatat pemasukan dan biaya per lahan, lalu memakai 199 transaksi dari empat musim untuk menyusun laporan tahunan. Hasilnya, pendapatan Rp148,3 juta dengan margin bersih 18,1%. Kebiasaan mencatat dan melaporkan itu ingin saya bawa ke tempat kerja berikutnya.',
  },
  facts: [
    { k: 'Education', kId: 'Pendidikan', v: '3.56', vId: '3,56', s: ' / 4.00 GPA', sId: ' / 4,00 IPK' },
    { k: 'Certification', kId: 'Sertifikasi', v: 'AK3 Umum', vId: 'AK3 Umum', s: ' Kemnaker & BNSP', sId: ' Kemnaker & BNSP' },
    { k: 'Field operations', kId: 'Operasional lapangan', v: 'Since 2023', vId: 'Sejak 2023', s: ' from 1 to 4 plots', sId: ' dari 1 menjadi 4 lahan' },
    { k: 'Looking for', kId: 'Mencari', v: 'Admin', vId: 'Admin', s: ' operations & OHS', sId: ' operasional & K3' },
  ],
  contact: {
    eyebrow: 'Let’s work together',
    eyebrowId: 'Mari berkolaborasi',
    titleLead: 'Let’s',
    titleLeadId: 'Mari',
    titleEmphasis: 'talk.',
    titleEmphasisId: 'bicara.',
    email: 'tyopriyantoputra@gmail.com',
    profileImage: 'assets/profile.JPG',
  },
}

export async function fetchHomeContent() {
  const { data, error } = await supabase.from('home_content').select('*').eq('id', 1).maybeSingle()
  if (error) throw error
  const legacyJoinedTitle =
    data?.hero?.titleLine1 || data?.hero?.titleLine2 || data?.hero?.emphasis1
      ? [
          data?.hero?.titleLine1 ?? DEFAULT_HOME_CONTENT.hero.titleLine1,
          data?.hero?.titleLine2 ?? DEFAULT_HOME_CONTENT.hero.titleLine2,
          data?.hero?.emphasis1 ?? DEFAULT_HOME_CONTENT.hero.emphasis1,
          data?.hero?.titleLine3 ?? DEFAULT_HOME_CONTENT.hero.titleLine3,
          data?.hero?.emphasis2 ?? DEFAULT_HOME_CONTENT.hero.emphasis2,
        ]
          .filter(Boolean)
          .join(' ')
      : ''

  return {
    hero: {
      ...DEFAULT_HOME_CONTENT.hero,
      ...(data?.hero || {}),
      titleText: data?.hero?.titleText || legacyJoinedTitle || DEFAULT_HOME_CONTENT.hero.titleText,
    },
    about: { ...DEFAULT_HOME_CONTENT.about, ...(data?.about || {}) },
    facts: Array.isArray(data?.facts) && data.facts.length ? data.facts : DEFAULT_HOME_CONTENT.facts,
    contact: { ...DEFAULT_HOME_CONTENT.contact, ...(data?.contact || {}) },
  }
}

export async function saveHomeContent(content) {
  const { error } = await supabase.from('home_content').upsert({
    id: 1,
    hero: content.hero,
    about: content.about,
    facts: content.facts,
    contact: content.contact,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'id' })
  if (error) throw error
}

const normalizeDocuments = (value) => {
  let docs = value
  if (typeof docs === 'string') { try { docs = JSON.parse(docs) } catch { docs = [] } }
  if (!Array.isArray(docs)) docs = docs && typeof docs === 'object' ? [docs] : []
  return docs.map((doc) => {
    if (typeof doc === 'string') return { title: '', url: doc, source: 'link' }
    if (!doc || typeof doc !== 'object') return null
    const url = doc.url || doc.publicUrl || doc.fileUrl || doc.href || ''
    return url ? { ...doc, url, title: doc.title || doc.name || doc.fileName || '' } : null
  }).filter(Boolean)
}

const projectFromRow = (r) => ({
  id: r.id, title: r.title, category: r.category, description: r.description, titleId: r.title_id || '', categoryId: r.category_id || '', descriptionId: r.description_id || '',
  imageUrl: r.image_url, projectUrl: r.project_url, githubUrl: r.github_url,
  stack: r.stack || [], documents: normalizeDocuments(r.documents), documentTitle: r.document_title || '', documentTitleId: r.document_title || '', documentTitleEn: r.document_title_en || '', sortOrder: r.sort_order ?? 0, isPinned: r.is_pinned ?? false, isVisible: r.is_visible ?? true,
})
const projectToRow = (p, index = 0) => ({
  title: p.title || '', category: p.category || '', description: p.description || '', title_id: p.titleId || null, category_id: p.categoryId || null, description_id: p.descriptionId || null,
  image_url: p.imageUrl || '', project_url: p.projectUrl || '', github_url: p.githubUrl || '',
  stack: Array.isArray(p.stack) ? p.stack : String(p.stack || '').split(',').map(s => s.trim()).filter(Boolean),
  documents: Array.isArray(p.documents) ? p.documents : [], document_title: p.documentTitleId || p.documentTitle || null, document_title_en: p.documentTitleEn || null,
  sort_order: Number(p.sortOrder ?? index), is_pinned: p.isPinned === true, is_visible: p.isVisible !== false,
})
export async function fetchProjects({ includeHidden = true } = {}) {
  let query = supabase.from('home_projects').select('*').order('is_pinned', { ascending: false }).order('sort_order', { ascending: true })
  if (!includeHidden) query = query.eq('is_visible', true)
  const { data, error } = await query
  if (error) throw error
  return (data || []).map(projectFromRow)
}
export async function saveProject(project) {
  const payload = projectToRow(project)
  const documents = normalizeDocuments(payload.documents)
  // Save the main fields first, then documents explicitly. This makes document
  // persistence independently verifiable and avoids silently losing JSONB data.
  delete payload.documents
  const query = project.id
    ? supabase.from('home_projects').update(payload).eq('id', project.id)
    : supabase.from('home_projects').insert(payload)
  const { data: saved, error } = await query.select('id').maybeSingle()
  if (error) throw error
  if (!saved?.id) throw new Error('Proyek tidak tersimpan. Periksa izin UPDATE/INSERT pada Supabase dan pastikan baris proyek dapat diakses.')

  const { data: verified, error: documentsError } = await supabase
    .from('home_projects').update({ documents }).eq('id', saved.id).select('id, documents').maybeSingle()
  if (documentsError) throw new Error(`Data proyek tersimpan, tetapi dokumen gagal disimpan: ${documentsError.message}`)
  if (!verified?.id || JSON.stringify(normalizeDocuments(verified.documents)) !== JSON.stringify(documents)) {
    throw new Error('Data proyek tersimpan, tetapi daftar dokumen tidak berhasil diverifikasi di database. Periksa kolom documents dan izin Supabase.')
  }
}
export async function deleteProject(id) {
  const { error } = await supabase.from('home_projects').delete().eq('id', id)
  if (error) throw error
}

const experienceFromRow = (r) => ({
  id: r.id, company: r.company, role: r.role, period: r.period, description: r.description, companyId: r.company_id || '', roleId: r.role_id || '', periodId: r.period_id || '', descriptionId: r.description_id || '',
  achievements: r.achievements || [], documents: normalizeDocuments(r.documents), documentTitle: r.document_title || '', documentTitleId: r.document_title || '', documentTitleEn: r.document_title_en || '', sortOrder: r.sort_order ?? 0, isPinned: r.is_pinned ?? false, isVisible: r.is_visible ?? true,
})
const experienceToRow = (e, index = 0) => ({
  company: e.company || '', role: e.role || '', period: e.period || '', description: e.description || '', company_id: e.companyId || null, role_id: e.roleId || null, period_id: e.periodId || null, description_id: e.descriptionId || null,
  achievements: Array.isArray(e.achievements) ? e.achievements : [], documents: Array.isArray(e.documents) ? e.documents : [], document_title: e.documentTitleId || e.documentTitle || null, document_title_en: e.documentTitleEn || null,
  sort_order: Number(e.sortOrder ?? index), is_pinned: e.isPinned === true, is_visible: e.isVisible !== false,
})
export async function fetchExperiences({ includeHidden = true } = {}) {
  let query = supabase.from('home_experiences').select('*').order('is_pinned', { ascending: false }).order('sort_order', { ascending: true })
  if (!includeHidden) query = query.eq('is_visible', true)
  const { data, error } = await query
  if (error) throw error
  return (data || []).map(experienceFromRow)
}
export async function saveExperience(experience) {
  const payload = experienceToRow(experience)
  const documents = normalizeDocuments(payload.documents)
  delete payload.documents
  const query = experience.id
    ? supabase.from('home_experiences').update(payload).eq('id', experience.id)
    : supabase.from('home_experiences').insert(payload)
  const { data: saved, error } = await query.select('id').maybeSingle()
  if (error) throw error
  if (!saved?.id) throw new Error('Pengalaman tidak tersimpan. Periksa izin UPDATE/INSERT pada Supabase dan pastikan baris pengalaman dapat diakses.')

  const { data: verified, error: documentsError } = await supabase
    .from('home_experiences').update({ documents }).eq('id', saved.id).select('id, documents').maybeSingle()
  if (documentsError) throw new Error(`Data pengalaman tersimpan, tetapi dokumen gagal disimpan: ${documentsError.message}`)
  if (!verified?.id || JSON.stringify(normalizeDocuments(verified.documents)) !== JSON.stringify(documents)) {
    throw new Error('Data pengalaman tersimpan, tetapi daftar dokumen tidak berhasil diverifikasi di database. Periksa kolom documents dan izin Supabase.')
  }
}
export async function deleteExperience(id) {
  const { error } = await supabase.from('home_experiences').delete().eq('id', id)
  if (error) throw error
}
