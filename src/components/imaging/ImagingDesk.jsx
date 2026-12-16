import OrderDesk from '../order/OrderDesk.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useCancelImagingOrder, usePayImagingOrder, usePutImagingOnStay } from '../../hooks/useImaging.js'

/** The front desk's side of a radiology order. */
function ImagingDesk({ order }) {
  const { can } = useAuth()
  const changes = { pay: usePayImagingOrder(), cancel: useCancelImagingOrder(), putOnStay: usePutImagingOnStay() }
  return <OrderDesk order={order} items={order.studies} kind="IMAGING" place="radiology" describe={(study) => study.preparation} canOrder={can('imaging:order')} {...changes} />
}

export default ImagingDesk
