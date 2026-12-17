import { SINGLE_HOSPITAL } from '../config/env.js'
import { ROUTES } from './routes.js'

// Mirrors the backend's rules in services/hospital/{website,websiteList}.service.js.

/** The web page as a whole. Its pages and its news are published one by one (constants/siteSections.js). */
export const ONLINE = {
  true: { label: 'Online', color: 'success' },
  false: { label: 'Offline', color: 'default' },
}
/** What stands at the address while the page is offline. */
export const SHOWN_OFFLINE = SINGLE_HOSPITAL ? 'Your address opens the sign-in page.' : 'Visitors see only your name and logo, and where staff sign in.'

/** Light or dark, by the backend's names (ThemeMode). */
export const THEME_MODES = {
  LIGHT: { label: 'Light' },
  DARK: { label: 'Dark' },
  SYSTEM: { label: 'As the device' },
}

/** The ready-made designs, by the backend's names (SiteDesign): components/site/designs. */
export const DESIGNS = {
  BOARD: { label: 'Front desk', text: 'Your colour across the top, and today’s doctors drawn along the day like the board by the desk.' },
  JOURNAL: { label: 'Register', text: 'Set like a book. The doctors stand as they do on the board at a hospital’s door.' },
  NIGHT: { label: 'Night shift', text: 'Always dark. Your whole day and night on one round dial, with the hand at now.' },
  GARDEN: { label: 'Courtyard', text: 'Bright and round, for children and families. Your words, picture, doctors and hours around one yard.' },
}

/** Colours that go well on a hospital's page, as a start. `[colour, its name]` */
export const MAIN_COLORS = [['#0B5D4B', 'Ward green'], ['#0E6170', 'Teal'], ['#1C4F8C', 'Blue'], ['#3B4BA3', 'Indigo'], ['#6B3A8C', 'Purple'], ['#8A2436', 'Maroon'], ['#A8431F', 'Brick'], ['#3F5B2A', 'Leaf']]
export const ACCENT_COLORS = [['#D9930D', 'Amber'], ['#E0703A', 'Orange'], ['#D6455D', 'Rose'], ['#C25FA8', 'Pink'], ['#3A9BD6', 'Sky'], ['#2FA98C', 'Mint'], ['#8DAA2E', 'Lime'], ['#8470D6', 'Violet']]

/** What makes the page better, by the keys of the backend's websiteOverview.service.js. */
export const SETUP_STEPS = {
  WORDS: { label: 'Headline and introduction', text: 'The first words people read: what you treat, and for whom.', to: ROUTES.WEBSITE_FRONT },
  LOGO: { label: 'Logo', text: 'The one on your letterhead.', to: ROUTES.LETTERHEAD },
  LOOK: { label: 'Design and colours', text: 'Four ready-made designs in your own two colours.', to: ROUTES.WEBSITE_LOOK },
  PICTURE: { label: 'A picture', text: 'Your building, or your team. Until you choose one, a drawing stands there.', to: `${ROUTES.WEBSITE_FRONT}#picture` },
  CONTACT: { label: 'Address, phone and opening hours', text: 'Address and phone come from your letterhead.', to: ROUTES.WEBSITE_FRONT },
  DEPARTMENTS: { label: 'Your departments', text: 'People look for theirs first. The page takes them from your list.', to: ROUTES.DEPARTMENTS },
  DOCTORS: { label: 'Your doctors', text: 'What most people come for: who they are, and who sees patients today. The front page names them once you switch it on.', to: `${ROUTES.WEBSITE_FRONT}#shown` },
  HOURS: { label: 'Your doctors’ hours', text: 'The page shows who sees patients today, from their weekly hours.', to: ROUTES.DOCTORS },
  QUESTIONS: { label: 'Questions people ask', text: 'What the front desk is asked every day, answered once.', to: ROUTES.WEBSITE_FAQS },
  PAGES: { label: 'At least one page of your own', text: 'Start from a ready-made one: services, visiting hours, privacy.', to: ROUTES.WEBSITE_PAGES },
  LISTED: { label: 'Found by search engines', text: 'Once the page says what you want, let Google and others list it.', to: `${ROUTES.WEBSITE_FRONT}#listed` },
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
  { name: 'intro', label: 'Under the headline', full: true, multiline: true, minRows: 2, maxLength: 400, hint: 'One or two sentences: what you treat and for whom. Left empty, your kind of hospital and its city stand there.' },
  { name: 'about', label: 'About the hospital', type: 'rich', full: true, minRows: 6, maxLength: 5000, hint: 'An empty line starts a new paragraph.' },
]

export const CONTACT_FIELDS = [
  { name: 'address', label: 'Address for visitors', full: true, maxLength: 255, hint: 'Only if it is another one than above, or easier to find: “Milanchowk, Butwal, opposite the bus park”' },
  { name: 'openingHours', label: 'Opening hours', full: true, multiline: true, minRows: 2, maxLength: 255, hint: 'For example: OPD Sunday to Friday, 9 AM to 5 PM. Emergency day and night.' },
  { name: 'emergencyPhone', label: 'Emergency number', type: 'tel', maxLength: 50, hint: 'Shown above everything else' },
  { name: 'email', label: 'Email', type: 'email', maxLength: 255 },
]

export const SEARCH_FIELDS = [
  { name: 'searchText', label: 'Line under your name', full: true, multiline: true, minRows: 2, maxLength: 160, hint: 'What people read before they click. Left empty, the words under your headline.' },
]

export const FAQ_FIELDS = [
  { name: 'question', label: 'Question', required: true, full: true, maxLength: 255, hint: 'As a patient would ask it: “Do I need an appointment?”' },
  { name: 'answer', label: 'Answer', type: 'rich', required: true, full: true, minRows: 4, maxLength: 3000 },
]

export const TESTIMONIAL_FIELDS = [
  { name: 'text', label: 'What they said', required: true, full: true, multiline: true, minRows: 4, maxLength: 1000 },
  { name: 'name', label: 'Name', required: true, maxLength: 120, hint: 'As they want it shown' },
  { name: 'detail', label: 'Who they are', maxLength: 120, hint: 'For example: Patient, Butwal' },
]

/** Only when it is added: nobody's name and words go on a public page without a yes. */
export const CONSENT_FIELD = { name: 'hasAgreed', label: 'This person agreed to have their name and words on our web page', type: 'checkbox', required: true, full: true }
