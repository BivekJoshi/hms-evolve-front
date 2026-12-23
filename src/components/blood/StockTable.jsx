import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import DataTable from '../common/DataTable.jsx'
import Figures from '../common/Figures.jsx'
import { COMPONENTS } from '../../constants/blood.js'
import { BLOOD_GROUPS } from '../../constants/booking.js'
import { useBloodStock } from '../../hooks/useBlood.js'

function Cell({ free, soon, minimum, isLow }) {
  return (
    <>
      <Typography sx={{ fontWeight: 600 }} color={isLow ? 'error' : free ? undefined : 'textSecondary'}>{free}</Typography>
      {isLow && <Typography variant="body2" color="error">Low: at least {minimum}</Typography>}
      {soon > 0 && <Typography variant="body2" color="textSecondary">{soon} {soon === 1 ? 'expires' : 'expire'} soon</Typography>}
    </>
  )
}

/** The units that can be given, by group and component. Numbers only: doctors and nurses see it too. */
function StockTable() {
  const query = useBloodStock()
  const { components = [], ...counts } = query.data ?? {}
  const cellOf = (component, group) => component.groups.find((row) => row.group === group)

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Figures
        items={[
          { label: 'Being tested', value: counts.testing },
          { label: 'Kept or given out', value: counts.kept },
          { label: 'Brought back', value: counts.returned },
          { label: 'Held back or blocked', value: counts.stopped },
          { label: 'Expired, still here', value: counts.expired },
        ]}
      />
      <DataTable
        query={{ ...query, data: query.data && BLOOD_GROUPS.map((group) => ({ id: group })) }}
        columns={[
          { label: 'Group', nowrap: true, render: (row) => <Typography sx={{ fontWeight: 700 }}>{row.id}</Typography> },
          ...components.map((component) => ({ label: COMPONENTS[component.component], render: (row) => <Cell {...cellOf(component, row.id)} /> })),
        ]}
        empty="No stock."
      />
    </Box>
  )
}

export default StockTable
