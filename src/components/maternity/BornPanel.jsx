import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { BabyNotes } from './Baby.jsx'
import Facts from './Facts.jsx'
import Columns from '../common/Columns.jsx'
import Panel from '../common/Panel.jsx'
import { BIRTH_WAYS, sayWeek } from '../../constants/maternity.js'
import { patientPath } from '../../constants/routes.js'
import { addBabyNote, babyFacts } from '../../helper/baby.js'

/** On the page of somebody who was born here: the birth, the mother, and the notes of the first days. */
function BornPanel({ born, patientId, ask }) {
  const { mother } = born
  return (
    <Columns
      sideWidth="minmax(0, 1fr)"
      side={
        <Panel title="Notes after the birth" action={born.isNewborn && <Button size="small" variant="outlined" onClick={() => addBabyNote(ask, born)}>Add a note</Button>}>
          <BabyNotes notes={born.notes} />
        </Panel>
      }
    >
      <Panel title="Born here" note={sayWeek(born.week) && `After ${sayWeek(born.week)}`} action={<Button size="small" component={RouterLink} to={patientPath(patientId, 'vaccinations')}>Vaccinations</Button>}>
        <Facts
          facts={[
            ['Mother', mother.canOpen ? <Link component={RouterLink} to={patientPath(mother.id, 'maternity')}>{mother.name}</Link> : mother.name],
            ...babyFacts(born),
            ['How', BIRTH_WAYS[born.way]],
            ['Delivered by', born.deliveredBy],
            ['Twin or more', born.bornTogether > 1 && `${born.babyNo} of ${born.bornTogether}`],
          ]}
        />
        {[born.condition, born.complications && `Complications at the birth: ${born.complications}`].filter(Boolean).map((text) => (
          <Box key={text} sx={{ mt: 1.5 }}><Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{text}</Typography></Box>
        ))}
      </Panel>
    </Columns>
  )
}

export default BornPanel
