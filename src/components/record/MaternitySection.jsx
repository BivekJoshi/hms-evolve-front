import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Section from './Section.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import BornPanel from '../maternity/BornPanel.jsx'
import Pregnancy from '../maternity/Pregnancy.jsx'
import { FACTS_FIELDS, factsPayload } from '../../constants/maternity.js'
import { newRequestKey } from '../../helper/billMath.js'
import { canBePregnant } from '../../helper/pregnancy.js'
import { useSection, useSectionForms } from '../../hooks/useRecords.js'

/** Her pregnancies, the one going on first, and for somebody born here their own birth. For nurses and doctors. */
function MaternitySection({ record }) {
  const { patient } = record
  const query = useSection(patient.id, 'maternity')
  const { ask, dialogs } = useSectionForms(patient.id, 'maternity')

  const start = () => {
    const requestKey = newRequestKey()
    ask({
      title: 'Follow a pregnancy',
      text: 'The day the baby is due is worked out from the dates.',
      fields: FACTS_FIELDS,
      initialValues: { babies: 1 },
      change: (values) => ({ part: 'maternity', values: { ...factsPayload(values), requestKey } }),
      submitLabel: 'Start',
    })
  }

  return (
    <Section query={query}>
      {({ pregnancies, born, bloodGroup }) => {
        const canStart = canBePregnant(patient) && !patient.diedAt && pregnancies.every((pregnancy) => pregnancy.endedAs)
        return (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
            {born && <BornPanel born={born} patientId={patient.id} ask={ask} />}
            {canStart && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                <Typography color="textSecondary">{pregnancies.length ? 'No pregnancy is being followed now.' : 'No pregnancies written down.'}</Typography>
                <Button variant={born || pregnancies.length ? 'outlined' : 'contained'} onClick={start}>Follow a pregnancy</Button>
              </Box>
            )}
            {pregnancies.map((pregnancy, index) => (
              <Pregnancy key={pregnancy.id} pregnancy={pregnancy} patient={patient} bloodGroup={bloodGroup} ask={ask} startsOpen={index === 0} />
            ))}
            <FormDialogs {...dialogs} />
          </Box>
        )
      }}
    </Section>
  )
}

export default MaternitySection
