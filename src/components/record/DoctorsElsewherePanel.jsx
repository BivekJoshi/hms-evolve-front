import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import EntryList from './EntryList.jsx'
import Panel from '../common/Panel.jsx'
import { DOCTOR_ELSEWHERE_FIELDS } from '../../constants/record.js'

/** The patient's doctors who don't work here. */
function DoctorsElsewherePanel({ doctors, ask }) {
  const add = () => ask({ title: 'Add a doctor', fields: DOCTOR_ELSEWHERE_FIELDS, change: (values) => ({ part: 'doctors', values }), submitLabel: 'Add doctor' })
  const edit = (doctor) =>
    ask({
      title: `Edit ${doctor.name}`,
      fields: DOCTOR_ELSEWHERE_FIELDS,
      initialValues: doctor,
      change: (values) => ({ method: 'put', part: `doctors/${doctor.id}`, values }),
      submitLabel: 'Save changes',
    })
  const remove = (doctor) =>
    ask({ title: `Remove ${doctor.name}?`, change: () => ({ method: 'delete', part: `doctors/${doctor.id}` }), submitLabel: 'Remove doctor' })

  return (
    <Panel title="Doctors elsewhere" action={<Button size="small" variant="outlined" onClick={add}>Add</Button>}>
      <EntryList
        empty="No doctor outside this hospital written down."
        items={doctors.map((doctor) => ({
          id: doctor.id,
          title: doctor.name,
          lines: [[doctor.treats, doctor.place].filter(Boolean).join(' · ')],
          by: doctor.phone && <Link href={`tel:${doctor.phone}`}>{doctor.phone}</Link>,
          action: (
            <>
              <Button size="small" color="inherit" onClick={() => edit(doctor)}>Edit</Button>
              <Button size="small" color="inherit" onClick={() => remove(doctor)}>Remove</Button>
            </>
          ),
        }))}
      />
    </Panel>
  )
}

export default DoctorsElsewherePanel
