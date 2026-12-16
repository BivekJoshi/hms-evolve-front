import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import EntryList from './EntryList.jsx'
import Panel from '../common/Panel.jsx'
import { paperUrl } from '../../api/records.js'
import { PAPER_FIELDS, PAPER_KINDS } from '../../constants/record.js'
import { formatBytes } from '../../utils/format.js'
import { formatPastDay } from '../../utils/hospitalTime.js'

/** Scans and photos of the patient's papers. `isDoctor` sees the medical ones too, and may take off any. */
function PapersPanel({ patientId, papers, isDoctor, ask }) {
  const add = () =>
    ask({
      title: 'Add a paper',
      text: isDoctor ? undefined : 'Medical papers can be opened by the doctors and by you.',
      fields: PAPER_FIELDS,
      change: (values) => ({ part: 'papers', values }),
      submitLabel: 'Add paper',
    })
  const remove = ({ id, title }) =>
    ask({ title: `Take off "${title}"?`, text: 'Only if it is in the wrong record or can’t be read.', change: () => ({ method: 'delete', part: `papers/${id}` }), submitLabel: 'Take off' })

  return (
    <Panel title="Papers" note={isDoctor ? undefined : 'Medical papers are shown to doctors only'} action={<Button size="small" variant="outlined" onClick={add}>Add</Button>}>
      <EntryList
        empty="No papers yet."
        items={papers.map((paper) => ({
          id: paper.id,
          title: (
            <Link href={paperUrl(patientId, paper.id)} target="_blank" rel="noopener" sx={{ fontWeight: 600 }}>
              {paper.title}
            </Link>
          ),
          lines: [[PAPER_KINDS[paper.kind], paper.day && formatPastDay(paper.day)].filter(Boolean).join(' · ')],
          by: `${paper.addedBy}, ${formatPastDay(paper.createdAt)}, ${formatBytes(paper.fileSize)}`,
          action: (isDoctor || paper.isMine) && <Button size="small" color="inherit" onClick={() => remove(paper)}>Take off</Button>,
        }))}
      />
    </Panel>
  )
}

export default PapersPanel
