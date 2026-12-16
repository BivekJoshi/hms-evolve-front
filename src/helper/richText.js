/**
 * Plain text with three simple marks, as an admin writes it: an empty line starts a new
 * paragraph, "## " a heading, and lines that start with "- " are a list. Answers with
 * `[{ kind: 'heading' | 'list' | 'text', text?, items? }]`.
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
