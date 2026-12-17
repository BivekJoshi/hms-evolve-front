import { toPlainDigits } from '../utils/format.js'

/**
 * Plain text with a few simple marks, as an admin writes it: an empty line starts a new
 * paragraph, "## " a heading, and lines that start with "- " are a list. Answers with
 * `[{ kind: 'heading' | 'list' | 'text', text?, items? }]`; what is inside them is for readWords.
 */
export function readBlocks(text) {
  const blocks = []
  let isNew = true
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    const last = blocks.at(-1)
    if (!trimmed) {
      isNew = true
    } else if (trimmed.startsWith('## ')) {
      blocks.push({ kind: 'heading', text: trimmed.slice(3).trim() })
      isNew = true
    } else if (trimmed.startsWith('- ')) {
      const item = trimmed.slice(2).trim()
      if (last?.kind === 'list' && !isNew) last.items.push(item)
      else blocks.push({ kind: 'list', items: [item] })
      isNew = false
    } else {
      if (last?.kind === 'text' && !isNew) last.text += `\n${trimmed}`
      else blocks.push({ kind: 'text', text: trimmed })
      isNew = false
    }
  }
  return blocks
}

// Bold words, and links to a website, an email address, a phone number or a page of this site. Nothing else becomes a link.
// An admin hears which of theirs don't (backend/src/utils/siteSections.js, hintsIn).
const INLINE = /\*\*([^*\n]+)\*\*|\[([^\][\n]+)\]\(((?:https?:\/\/|mailto:|www\.|\/(?!\/))[^\s)]+|tel:[+\d०-९\s.-]+)\)/g

/** The address as a browser takes it, also where people leave out the https or write spaces into a number. */
function hrefOf(address) {
  if (address.startsWith('www.')) return `https://${address}`
  return address.startsWith('tel:') ? `tel:${toPlainDigits(address).replace(/[^+\d]/g, '')}` : address
}

/** A line in parts: `[{ text }, { text, isBold }, { text, href }]`. */
export function readWords(line) {
  const parts = []
  let at = 0
  for (const match of line.matchAll(INLINE)) {
    const [whole, bold, label, address] = match
    if (match.index > at) parts.push({ text: line.slice(at, match.index) })
    parts.push(bold ? { text: bold, isBold: true } : { text: label, href: hrefOf(address) })
    at = match.index + whole.length
  }
  if (at < line.length) parts.push({ text: line.slice(at) })
  return parts
}

const LINE_MARKS = { heading: '## ', list: '- ' }

/**
 * Marks what is selected in a text, or takes the mark away where it is. `kind` is "bold",
 * "link", "heading" or "list"; the last two are for whole lines. Answers with what to
 * replace, `{ from, to, text }`, and what to select then: `select: [from, to]`.
 */
export function markText(value, from, to, kind) {
  const selected = value.slice(from, to)
  if (kind === 'link') {
    const label = selected || 'words'
    const address = from + label.length + 3
    return { from, to, text: `[${label}](https://)`, select: [address, address + 'https://'.length] }
  }
  if (kind === 'bold') {
    if (value.slice(from - 2, from) === '**' && value.slice(to, to + 2) === '**') return { from: from - 2, to: to + 2, text: selected, select: [from - 2, to - 2] }
    const words = selected || 'words'
    return { from, to, text: `**${words}**`, select: [from + 2, from + 2 + words.length] }
  }
  const mark = LINE_MARKS[kind]
  const start = value.lastIndexOf('\n', from - 1) + 1
  const end = value.indexOf('\n', to) === -1 ? value.length : value.indexOf('\n', to)
  const lines = value.slice(start, end).split('\n')
  const isMarked = lines.every((line) => line.startsWith(mark))
  const text = lines.map((line) => (isMarked ? line.slice(mark.length) : mark + line.replace(/^(## |- )/, ''))).join('\n')
  return { from: start, to: end, text, select: [start + (isMarked || lines.length > 1 ? 0 : mark.length), start + text.length] }
}
