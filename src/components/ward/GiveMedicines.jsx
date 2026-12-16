import { useState } from 'react'
import MedicineChart from './MedicineChart.jsx'
import { DoseDialog } from './RecordDose.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import { MISTAKE_FIELDS, STOP_FIELDS } from '../../constants/wardChart.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useCancelMedicine, useStopMedicine } from '../../hooks/useWardChart.js'

/** The medicines of a stay (`chart` as useWardChart reads it), and writing down each dose. */
function GiveMedicines({ chart, patient }) {
  const { can } = useAuth()
  const [giving, setGiving] = useState(null) // a medicine, while one of its doses is written down
  const { open, ...dialogs } = useFormDialog({ cancel: useCancelMedicine(), stop: useStopMedicine() })
  const { admissionId: id, isHere, medicines } = chart

  return (
    <>
      <MedicineChart
        medicines={medicines}
        canRecord={isHere}
        canStop={isHere && can('consultation:write')}
        onRecord={setGiving}
        onStop={(medicine) => open('stop', { title: `Stop ${medicine.name}?`, text: 'Nurses can’t give it from now on.', fields: STOP_FIELDS, toPayload: (values) => ({ id, prescribedId: medicine.id, ...values }), submitLabel: 'Stop medicine' })}
        onMistake={(entry) => open('cancel', { title: 'Entered by mistake?', fields: MISTAKE_FIELDS, toPayload: (values) => ({ id, entryId: entry.id, ...values }), submitLabel: 'Cancel entry' })}
      />
      {giving && (
        <DoseDialog
          chart={chart}
          medicine={giving}
          patient={patient}
          onClose={() => setGiving(null)}
          onSaved={({ message }) => {
            setGiving(null)
            dialogs.setNotice(message)
          }}
        />
      )}
      <FormDialogs {...dialogs} />
    </>
  )
}

export default GiveMedicines
