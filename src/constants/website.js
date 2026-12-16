// Mirrors the backend's rules in services/hospital/{website,websiteList}.service.js.

export const PUBLISHED = {
  true: { label: 'Published', color: 'success' },
  false: { label: 'Not published', color: 'default' },
}

/** Light or dark, by the backend's names (ThemeMode). */
export const THEME_MODES = {
  LIGHT: { label: 'Light' },
  DARK: { label: 'Dark' },
  SYSTEM: { label: 'As the device' },
}

/** Between the Look page and the preview it shows. */
export const LOOK_MESSAGE = 'hms-look'

/** Where else a hospital has a page, by the names in the backend's utils/siteLinks.js. */
export const NETWORKS = [
  { name: 'facebook', label: 'Facebook', example: 'facebook.com/yourhospital' },
  { name: 'instagram', label: 'Instagram', example: 'instagram.com/yourhospital' },
  { name: 'youtube', label: 'YouTube', example: 'youtube.com/@yourhospital' },
  { name: 'tiktok', label: 'TikTok', example: 'tiktok.com/@yourhospital' },
  { name: 'linkedin', label: 'LinkedIn', example: 'linkedin.com/company/yourhospital' },
  { name: 'x', label: 'X', example: 'x.com/yourhospital' },
  { name: 'whatsapp', label: 'WhatsApp', example: '+977 9800000000' },
]

/** News by kind (PostKind). */
export const POST_KINDS = {
  NEWS: { label: 'News', hint: 'A new ward, a new doctor, an award' },
  HEALTH: { label: 'Health advice', hint: 'What your doctors want people to know' },
  NOTICE: { label: 'Notice', hint: 'A holiday, a camp, changed hours' },
}

export const SHOWN = {
  true: { label: 'Shown', color: 'success' },
  false: { label: 'Hidden', color: 'default' },
}

export const HEADLINE_FIELDS = [
  { name: 'headline', label: 'Headline', full: true, maxLength: 120, hint: 'The large words at the top. Left empty, the hospital’s name stands there.' },
  { name: 'intro', label: 'Under the headline', full: true, multiline: true, minRows: 2, maxLength: 400, hint: 'One or two sentences: what you treat and for whom.' },
  { name: 'about', label: 'About the hospital', full: true, multiline: true, minRows: 6, maxLength: 5000, hint: 'An empty line starts a new paragraph.' },
]

export const CONTACT_FIELDS = [
  { name: 'openingHours', label: 'Opening hours', full: true, multiline: true, minRows: 2, maxLength: 255, hint: 'For example: OPD Sunday to Friday, 9 AM to 5 PM. Emergency day and night.' },
  { name: 'emergencyPhone', label: 'Emergency number', type: 'tel', maxLength: 50, hint: 'Shown above everything else' },
  { name: 'email', label: 'Email', type: 'email', maxLength: 255 },
]

export const FAQ_FIELDS = [
  { name: 'question', label: 'Question', required: true, full: true, maxLength: 255, hint: 'As a patient would ask it: “Do I need an appointment?”' },
  { name: 'answer', label: 'Answer', required: true, full: true, multiline: true, minRows: 4, maxLength: 3000 },
]

export const TESTIMONIAL_FIELDS = [
  { name: 'text', label: 'What they said', required: true, full: true, multiline: true, minRows: 4, maxLength: 1000 },
  { name: 'name', label: 'Name', required: true, maxLength: 120, hint: 'As they want it shown' },
  { name: 'detail', label: 'Who they are', maxLength: 120, hint: 'For example: Patient, Butwal' },
]

/** Only when it is added: nobody's name and words go on a public page without a yes. */
export const CONSENT_FIELD = { name: 'hasAgreed', label: 'This person agreed to have their name and words on our web page', type: 'checkbox', required: true, full: true }
