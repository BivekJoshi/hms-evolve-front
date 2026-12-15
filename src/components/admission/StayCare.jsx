import { useState } from 'react'
import { flushSync } from 'react-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import StayCharges from './StayCharges.jsx'
import StayNoteForm from './StayNoteForm.jsx'
import StayNotes from './StayNotes.jsx'
import AllergiesPanel from '../visit/AllergiesPanel.jsx'
import HistoryPanel from '../visit/HistoryPanel.jsx'
import LabPanel from '../visit/LabPanel.jsx'
import PrescriptionSheet from '../visit/PrescriptionSheet.jsx'
import VitalsPanel from '../visit/VitalsPanel.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import {
  useAddStayAllergy,
  useCancelStayTests,
  useKeepInHospital,
  useOrderStayTests,
  useRecordStayVitals,
  useRemoveStayAllergy,
} from '../../hooks/useAdmissions.js'

/** The ward's side of a stay: the doctor writes and orders, the nurse takes readings and sees what was ordered. */
function StayCare({ admission }) {
  const { can } = useAuth()
  const { id, status, readyAt, care, hospital, patient } = admission
  const [writing, setWriting] = useState(null) // 'ROUND' | 'DISCHARGE' | null
  const [printing, setPrinting] = useState(null) // the summary on paper
  const record = useRecordStayVitals()
  const allergyChanges = { add: useAddStayAllergy(), none: useAddStayAllergy(), remove: useRemoveStayAllergy() }
  const labChanges = { order: useOrderStayTests(), cancel: useCancelStayTests() }
  const keep = useKeepInHospital()
  const isDoctor = can('consultation:write')
  const isHere = status === 'ADMITTED'

  const print = (note) => {
    flushSync(() => setPrinting(note))
    window.print()
  }

  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 320px' }, gap: 2.5, alignItems: 'start', '@media print': { display: 'none' } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
          {isDoctor && isHere && readyAt && (
            <Alert
              severity="success"
              action={
                <Button color="inherit" size="small" onClick={() => keep.mutate({ id })} loading={keep.isPending}>
                  Stays after all
                </Button>
              }
            >
              Ready to go home. The front desk makes the final bill.
            </Alert>
          )}
          {keep.isError && <Alert severity="error">{keep.error.message}</Alert>}
          {writing && <StayNoteForm key={writing} admission={admission} kind={writing} onClose={() => setWriting(null)} />}
          <StayNotes
            notes={care.notes}
            onPrint={print}
            title={isDoctor ? 'Notes' : 'Medicines and instructions'}
            action={
              isDoctor &&
              isHere &&
              !writing && (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  {!readyAt && (
                    <Button size="small" variant="outlined" onClick={() => setWriting('DISCHARGE')}>
                      Write discharge summary
                    </Button>
                  )}
                  <Button size="small" variant="contained" onClick={() => setWriting('ROUND')}>
                    Write round
                  </Button>
                </Box>
              )
            }
          />
          {can('admission:charge') && <StayCharges admission={admission} canChange={isHere} />}
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5, order: { xs: -1, md: 0 } }}>
          <AllergiesPanel id={id} allergies={care.allergies} checked={care.allergiesChecked} canEdit={isHere} {...allergyChanges} />
          <VitalsPanel id={id} vitals={care.vitals} canRecord={isHere} record={record} />
          {isDoctor && <LabPanel id={id} orders={care.labOrders} canOrder={isHere} belongsHere={(order) => order.admissionId === id} here="This stay" {...labChanges} />}
          {isDoctor && <HistoryPanel history={care.history} total={care.historyTotal} />}
        </Box>
      </Box>
      {printing && <PrescriptionSheet hospital={hospital} patient={patient} doctor={printing.doctor} consultation={printing} stay={admission} />}
    </>
  )
}

export default StayCare
