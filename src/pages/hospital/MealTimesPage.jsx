import Typography from '@mui/material/Typography'
import SetupList from '../../components/common/SetupList.jsx'
import { mealTimeFields } from '../../constants/meals.js'
import { useServices } from '../../hooks/useBilling.js'
import { useCreateMealTime, useMealTimes, useUpdateMealTime } from '../../hooks/useMeals.js'
import { formatMoney } from '../../utils/format.js'
import { formatClock } from '../../utils/hospitalTime.js'

/** The meals of a day: what they are called, when they are, and what they cost. */
function MealTimesPage() {
  const query = useMealTimes()
  const services = useServices()
  const create = useCreateMealTime()
  const update = useUpdateMealTime()
  const toggle = useUpdateMealTime()

  return (
    <SetupList
      isPage
      title="Meal times"
      description="The meals patients in beds get. A meal is free, or costs what the price list says."
      addLabel="Add meal"
      editNote="Meals already served keep their name and price."
      query={query}
      create={create}
      update={update}
      toggle={toggle}
      fields={mealTimeFields(services.data ?? [])}
      columns={[
        { label: 'Meal', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
        { label: 'Time', nowrap: true, render: (row) => formatClock(row.startsAt) },
        { label: 'Price', render: (row) => (row.price === null ? (row.serviceName ? `Free: ${row.serviceName} is turned off` : 'Free') : `${formatMoney(row.price)} (${row.serviceName})`) },
      ]}
      empty="No meals yet."
    />
  )
}

export default MealTimesPage
