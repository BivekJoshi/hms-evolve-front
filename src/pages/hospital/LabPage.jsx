import { useState } from 'react'
import { useNavigate } from 'react-router'
import PatientPicker from '../../components/booking/PatientPicker.jsx'
import OrderTestsDialog from '../../components/lab/OrderTestsDialog.jsx'
import OrderQueue from '../../components/order/OrderQueue.jsx'
import { LAB_STATUS } from '../../constants/lab.js'
import { labOrderPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useCreateLabOrder, useLabOrders } from '../../hooks/useLab.js'

/** For someone who came only for tests: find or register them, choose the tests, then take the payment. */
function NewOrder({ onClose }) {
  const navigate = useNavigate()
  const create = useCreateLabOrder()
  const [patient, setPatient] = useState(null)
  const choosePatient = (next) => {
    create.reset() // what was said about the last one
    setPatient(next)
  }

  return (
    <OrderTestsDialog
      title="Lab tests without a doctor"
      mutation={create}
      toRequest={(values) => ({ patientId: patient?.id, ...values })}
      canSubmit={Boolean(patient)}
      noteLabel="Who sent them, or a note for the lab"
      onClose={onClose}
      onSaved={({ order }) => navigate(labOrderPath(order.id))}
    >
      <PatientPicker value={patient} onChange={choosePatient} />
    </OrderTestsDialog>
  )
}

function LabPage() {
  const { can } = useAuth()
  const [ordering, setOrdering] = useState(false)
  const worksHere = can('lab:work')

  return (
    <>
      <OrderQueue
        title="Laboratory"
        newLabel="Tests without a doctor"
        onNew={can('lab:order') ? () => setOrdering(true) : undefined}
        useOrders={useLabOrders}
        statuses={LAB_STATUS}
        worksHere={worksHere}
        itemsLabel="Tests"
        describe={(row) => (worksHere ? row.tests.map((test) => test.name).join(', ') : row.testCount)}
        searchLabel={worksHere ? 'Patient or sample number' : 'Search for a patient'}
        toPath={labOrderPath}
      />
      {ordering && <NewOrder onClose={() => setOrdering(false)} />}
    </>
  )
}

export default LabPage
