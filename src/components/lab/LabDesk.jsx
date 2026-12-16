import OrderDesk from '../order/OrderDesk.jsx'
import { SAMPLE_TYPES } from '../../constants/lab.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useCancelLabOrder, usePayLabOrder, usePutOnStay } from '../../hooks/useLab.js'

/** The front desk's side of a lab order. */
function LabDesk({ order }) {
  const { can } = useAuth()
  const changes = { pay: usePayLabOrder(), cancel: useCancelLabOrder(), putOnStay: usePutOnStay() }
  return <OrderDesk order={order} items={order.tests} kind="LAB" place="the lab" describe={(test) => SAMPLE_TYPES[test.sample]} canOrder={can('lab:order')} {...changes} />
}

export default LabDesk
