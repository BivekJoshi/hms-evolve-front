import { useState } from 'react'
import { useNavigate } from 'react-router'
import PatientPicker from '../../components/booking/PatientPicker.jsx'
import OrderImagingDialog from '../../components/imaging/OrderImagingDialog.jsx'
import OrderQueue from '../../components/order/OrderQueue.jsx'
import { IMAGING_STATUS } from '../../constants/imaging.js'
import { imagingOrderPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useCreateImagingOrder, useImagingOrders } from '../../hooks/useImaging.js'

/** For someone sent from elsewhere: find or register them, choose what to take, then take the payment. */
function NewOrder({ onClose }) {
  const navigate = useNavigate()
  const create = useCreateImagingOrder()
  const [patient, setPatient] = useState(null)
  const choosePatient = (next) => {
    create.reset() // what was said about the last one
    setPatient(next)
  }

  return (
    <OrderImagingDialog
      title="X-ray or scan without a doctor"
      mutation={create}
      toRequest={(values) => ({ patientId: patient?.id, ...values })}
      canSubmit={Boolean(patient)}
      noteLabel="Who sent them, and what for"
      onClose={onClose}
      onSaved={({ order }) => navigate(imagingOrderPath(order.id))}
    >
      <PatientPicker value={patient} onChange={choosePatient} />
    </OrderImagingDialog>
  )
}

function ImagingPage() {
  const { can } = useAuth()
  const [ordering, setOrdering] = useState(false)
  const worksHere = can('imaging:work')

  return (
    <>
      <OrderQueue
        title="Radiology"
        newLabel="X-ray or scan without a doctor"
        onNew={can('imaging:order') ? () => setOrdering(true) : undefined}
        useOrders={useImagingOrders}
        statuses={IMAGING_STATUS}
        worksHere={worksHere}
        itemsLabel="Examinations"
        describe={(row) => (worksHere ? row.studies.map((study) => study.name).join(', ') : row.studyCount)}
        searchLabel="Search for a patient"
        toPath={imagingOrderPath}
      />
      {ordering && <NewOrder onClose={() => setOrdering(false)} />}
    </>
  )
}

export default ImagingPage
