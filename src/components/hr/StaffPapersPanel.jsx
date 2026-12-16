import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import EntryList from '../record/EntryList.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { staffPaperUrl } from '../../api/hr.js'
import { STAFF_PAPER_FIELDS, STAFF_PAPER_KINDS } from '../../constants/hr.js'
import { LICENCE_STATE } from '../../constants/licence.js'
import { formatDay, hospitalDay } from '../../utils/hospitalTime.js'

/** Scans of registrations, degrees and contracts. `dialogs` are the page's, with `addPaper` and `removePaper`. */
function StaffPapersPanel({ person, dialogs }) {
  const { id, papers } = person
  const today = hospitalDay()
  const add = () => dialogs.open('addPaper', { title: `Add a paper of ${person.name}`, fields: STAFF_PAPER_FIELDS, toPayload: (values) => ({ id, ...values }), submitLabel: 'Add paper' })
  const remove = (paper) =>
    dialogs.open('removePaper', { title: `Take off "${paper.title}"?`, text: 'Only if it was added by mistake or a newer one took its place.', fields: [], toPayload: () => ({ id, paperId: paper.id }), submitLabel: 'Take off' })

  return (
    <Panel title="Papers" action={<Button size="small" variant="outlined" onClick={add}>Add</Button>}>
      <EntryList
        empty="No papers yet. Add the council registration first: you are warned before it runs out."
        items={papers.map((paper) => ({
          id: paper.id,
          title: <Link href={staffPaperUrl(id, paper.id)} target="_blank" rel="noopener" sx={{ fontWeight: 600 }}>{paper.title}</Link>,
          chip: paper.validUntil && paper.validUntil < today && <StatusChip status="EXPIRED" meta={LICENCE_STATE} />,
          lines: [[STAFF_PAPER_KINDS[paper.kind], paper.validUntil && `valid until ${formatDay(paper.validUntil)}`].filter(Boolean).join(' · '), paper.note],
          by: `${paper.addedBy}, ${formatDay(paper.createdAt)}`,
          action: <Button size="small" color="inherit" onClick={() => remove(paper)}>Take off</Button>,
        }))}
      />
    </Panel>
  )
}

export default StaffPapersPanel
