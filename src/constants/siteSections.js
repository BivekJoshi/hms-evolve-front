import CampaignOutlined from '@mui/icons-material/CampaignOutlined'
import CollectionsOutlined from '@mui/icons-material/CollectionsOutlined'
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined'
import FormatListNumberedOutlined from '@mui/icons-material/FormatListNumberedOutlined'
import FormatQuoteOutlined from '@mui/icons-material/FormatQuoteOutlined'
import HandshakeOutlined from '@mui/icons-material/HandshakeOutlined'
import MedicalServicesOutlined from '@mui/icons-material/MedicalServicesOutlined'
import NewspaperOutlined from '@mui/icons-material/NewspaperOutlined'
import NotesOutlined from '@mui/icons-material/NotesOutlined'
import PinOutlined from '@mui/icons-material/PinOutlined'
import PlaceOutlined from '@mui/icons-material/PlaceOutlined'
import QuizOutlined from '@mui/icons-material/QuizOutlined'
import ViewModuleOutlined from '@mui/icons-material/ViewModuleOutlined'
import ViewSidebarOutlined from '@mui/icons-material/ViewSidebarOutlined'

/** What stands behind a section. */
export const GROUNDS = [
  { value: 'PLAIN', label: 'Plain' },
  { value: 'TINT', label: 'Tinted' },
  { value: 'COLOR', label: 'In your colour' },
]

const SIDES = [
  { value: 'LEFT', label: 'Left' },
  { value: 'RIGHT', label: 'Right' },
]
const PARAGRAPHS = 'An empty line starts a new paragraph.'

/**
 * The kinds of section a page is put together from, for the editor. Mirrors the backend's
 * utils/siteSections.js. `fields` are FormFieldGrid's, and of type "picture", "file",
 * "link" or "department" (components/website/SectionFields.jsx). `item` describes what
 * the section has several of. `isFilled`: it fills itself in from elsewhere.
 */
export const SECTIONS = {
  TEXT: {
    label: 'Text',
    hint: 'Paragraphs, headings and lists',
    icon: NotesOutlined,
    fields: [{ name: 'text', label: 'Text', type: 'rich', full: true, minRows: 5, maxLength: 8000, hint: PARAGRAPHS }],
  },
  FEATURE: {
    label: 'Picture and text',
    hint: 'A picture with words beside it',
    icon: ViewSidebarOutlined,
    fields: [
      { name: 'pictureId', label: 'Picture', type: 'picture' },
      { name: 'side', label: 'Picture on the', type: 'select', options: SIDES },
      { name: 'text', label: 'Text', type: 'rich', full: true, minRows: 4, maxLength: 3000, hint: PARAGRAPHS },
      { name: 'link', label: 'Button', type: 'link' },
    ],
  },
  CARDS: {
    label: 'Cards',
    hint: 'Services, rooms or packages, side by side',
    icon: ViewModuleOutlined,
    item: {
      name: 'card',
      most: 12,
      fields: [
        { name: 'title', label: 'Title', full: true, maxLength: 80 },
        { name: 'text', label: 'Text', full: true, multiline: true, minRows: 2, maxLength: 400 },
        { name: 'pictureId', label: 'Picture', type: 'picture' },
        { name: 'link', label: 'Link', type: 'link' },
      ],
    },
  },
  STEPS: {
    label: 'Steps',
    hint: 'What happens first, then next',
    icon: FormatListNumberedOutlined,
    item: { name: 'step', most: 8, fields: [{ name: 'title', label: 'Step', full: true, maxLength: 80 }, { name: 'text', label: 'What happens', full: true, multiline: true, minRows: 2, maxLength: 400 }] },
  },
  FIGURES: {
    label: 'Figures',
    hint: '“24” beds, “since 2045”',
    icon: PinOutlined,
    item: { name: 'figure', most: 6, fields: [{ name: 'value', label: 'Figure', maxLength: 24 }, { name: 'label', label: 'What it counts', maxLength: 80 }] },
  },
  GALLERY: {
    label: 'Pictures',
    hint: 'A gallery; each opens large',
    icon: CollectionsOutlined,
    item: { name: 'picture', most: 24, fields: [{ name: 'pictureId', label: 'Picture', type: 'picture' }, { name: 'caption', label: 'Under the picture', maxLength: 200 }] },
  },
  LOGOS: {
    label: 'Logos',
    hint: 'Insurers and partners you work with',
    icon: HandshakeOutlined,
    item: { name: 'logo', most: 16, fields: [{ name: 'pictureId', label: 'Logo', type: 'picture' }, { name: 'caption', label: 'Whose it is', maxLength: 80 }] },
  },
  FILES: {
    label: 'Files to download',
    hint: 'Forms and leaflets as PDF',
    icon: DescriptionOutlined,
    item: { name: 'file', most: 12, fields: [{ name: 'fileId', label: 'File', type: 'file' }, { name: 'label', label: 'Name on the page', maxLength: 120, hint: 'Left empty, the file’s own name' }] },
  },
  QUESTIONS: {
    label: 'Questions',
    hint: 'Answers that open when clicked',
    icon: QuizOutlined,
    item: { name: 'question', most: 20, fields: [{ name: 'question', label: 'Question', full: true, maxLength: 255 }, { name: 'answer', label: 'Answer', type: 'rich', full: true, minRows: 3, maxLength: 3000 }] },
  },
  CALL: {
    label: 'Sentence and button',
    hint: 'One thing to do next',
    icon: CampaignOutlined,
    fields: [{ name: 'text', label: 'Sentence', full: true, maxLength: 200 }, { name: 'link', label: 'Button', type: 'link' }],
  },
  DOCTORS: { label: 'Doctors', hint: 'Names and weekly hours, also while the front page leaves them out', icon: MedicalServicesOutlined, isFilled: true, fields: [{ name: 'departmentId', label: 'Department', type: 'department' }] },
  NEWS: { label: 'News', hint: 'The latest three', icon: NewspaperOutlined, isFilled: true },
  TESTIMONIALS: { label: 'Testimonials', hint: 'Those that are shown', icon: FormatQuoteOutlined, isFilled: true },
  CONTACT: { label: 'How to reach you', hint: 'Address, hours, phone and messages', icon: PlaceOutlined, isFilled: true },
}

const BLANK = { text: '', rich: '', picture: null, file: null, department: null, link: null, select: 'LEFT' }
const blanksOf = (fields = []) => Object.fromEntries(fields.map(({ name, type }) => [name, BLANK[type ?? 'text']]))

let added = 0
const newKey = () => `new-${(added += 1)}`

/** An empty section of this kind, or one more of its items. `key` tells them apart in the editor; the server leaves it out. */
export const newItem = (type) => ({ key: newKey(), ...blanksOf(SECTIONS[type].item.fields) })
export const newSection = (type) => ({ key: newKey(), type, title: '', ground: 'PLAIN', ...blanksOf(SECTIONS[type].fields), ...(SECTIONS[type].item && { items: [newItem(type)] }) })

/** Saved sections, for the editor. */
export const keyed = (sections) => sections.map((section, index) => ({ key: `${index}`, ...section, ...(section.items && { items: section.items.map((item, at) => ({ key: `${index}-${at}`, ...item })) }) }))

/** The same section once more, below it. */
export const copyOf = (section) => ({ ...section, key: newKey(), ...(section.items && { items: section.items.map((item) => ({ ...item, key: newKey() })) }) })

/** Whether a page is out, by `isPublished` and `hasChanges`. */
export const PAGE_STATUS = {
  DRAFT: { label: 'Draft', color: 'default' },
  CHANGED: { label: 'Published, with changes waiting', color: 'warning' },
  PUBLISHED: { label: 'Published', color: 'success' },
}
export const pageStatus = ({ isPublished, hasChanges }) => (!isPublished ? 'DRAFT' : hasChanges ? 'CHANGED' : 'PUBLISHED')

/** News by its `state`. */
export const POST_STATUS = {
  DRAFT: { label: 'Draft', color: 'default' },
  WAITING: { label: 'Comes out later', color: 'info' },
  PUBLISHED: { label: 'Published', color: 'success' },
}

/** What a link can lead to on the front page, by the backend's names (utils/siteLinks.js). */
export const LINK_PARTS = [
  { value: '#doctors', label: 'Doctors and departments' },
  { value: '#about', label: 'About the hospital' },
  { value: '#steps', label: 'How a visit works' },
  { value: '#testimonials', label: 'Testimonials' },
  { value: '#questions', label: 'Questions' },
  { value: '#contact', label: 'How to reach you' },
  { value: 'news', label: 'All news' },
]
