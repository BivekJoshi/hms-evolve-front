import { Link as RouterLink, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import Refusal from '../../components/booking/Refusal.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import DayStepper from '../../components/common/DayStepper.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { describeDiet, NOT_TAKEN_FIELDS, SERVED, TAKE_BACK_FIELDS } from '../../constants/meals.js'
import { patientPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useKitchenList, useMarkMeals, useTakeBackMeal } from '../../hooks/useMeals.js'
import { tokens } from '../../theme/tokens.js'
import { formatClock, formatLongDay, formatTime, hospitalDay } from '../../utils/hospitalTime.js'

const NOT_PRINTED = { '@media print': { display: 'none' } }

/** Whoever can be served without asking the ward first. */
const canBeServed = ({ serving, diet }) => !serving && diet && diet !== 'NOTHING'

function Warnings({ row }) {
  if (row.foodWarnings.length) return <Typography sx={{ color: 'error.main', fontWeight: 700 }}>{row.foodWarnings.map((warning) => `${warning.substance}${warning.isSevere ? ' (life-threatening)' : ''}`).join(', ')}</Typography>
  return <Typography color="textSecondary">{row.allergiesAsked ? 'None' : 'Not asked yet'}</Typography>
}

function DietCell({ row }) {
  const words = row.diet && describeDiet({ diet: row.diet, words: row.dietWords })
  return (
    <>
      <Typography sx={{ fontWeight: 600, color: row.diet === 'NOTHING' || !row.diet ? 'error.main' : undefined }}>{words ?? 'Not set, ask the ward'}</Typography>
      {row.note && <Typography variant="body2">{row.note}</Typography>}
    </>
  )
}

/** One meal of one day for the kitchen and the wards: who is in which bed, and what they may eat. Never why. */
function MealsPage() {
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const today = hospitalDay()
  const asked = searchParams.get('day')
  const day = asked && asked <= today ? asked : today
  const mealId = searchParams.get('meal')
  const params = { day, ...(mealId && { mealId }) }
  const { data: list, isPending, error } = useKitchenList(params)
  const mark = useMarkMeals(params)
  const dialogs = useFormDialog({ mark: useMarkMeals(params), takeBack: useTakeBackMeal(params) })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { meal, meals, wards, canMark } = list
  if (!meal) return <Alert severity="info">No meals are set up. The admin adds them under Settings, Meal times.</Alert>

  const show = (next) => {
    mark.reset()
    const { day: nextDay, meal: nextMeal } = { day, meal: meal.id, ...next }
    setSearchParams({ meal: nextMeal, ...(nextDay < today && { day: nextDay }) }, { replace: true })
  }
  const send = (marks, anyway) => mark.mutate({ mealId: meal.id, day: list.day, marks, ...(anyway && { anyway }) })
  const serve = (rows) => send(rows.map((row) => ({ admissionId: row.admissionId, isTaken: true })))
  const notTaken = (row) => dialogs.open('mark', { title: `${row.name} did not take it`, fields: NOT_TAKEN_FIELDS, toPayload: ({ note }) => ({ mealId: meal.id, day: list.day, marks: [{ admissionId: row.admissionId, isTaken: false, note }] }), submitLabel: 'Save' })
  const takeBack = ({ name, serving }) => dialogs.open('takeBack', { title: `Marked by mistake for ${name}?`, text: meal.hasPrice && serving.isTaken ? 'If it was put on the account, it comes off again.' : undefined, fields: TAKE_BACK_FIELDS, toPayload: (values) => ({ id: serving.id, ...values }), submitLabel: 'Take back' })

  const columns = [
    { label: 'Bed', nowrap: true, render: (row) => <Typography sx={{ fontWeight: 700, fontSize: '1.05rem' }}>{row.bedName}</Typography> },
    {
      label: 'Patient',
      render: (row) => (
        <>
          {can('vitals:record') ? <Link component={RouterLink} to={patientPath(row.patientId, 'diet')} sx={{ fontWeight: 600 }}>{row.name}</Link> : <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography>}
          {/* On a phone nothing may be out of sight that somebody can't eat. */}
          <Box sx={{ display: { sm: 'none' }, mt: 0.5 }}>
            <DietCell row={row} />
            {row.foodWarnings.length > 0 && <Typography sx={{ color: 'error.main', fontWeight: 700 }}>Can’t have:</Typography>}
            {row.foodWarnings.length > 0 ? <Warnings row={row} /> : <Typography variant="body2" color="textSecondary">{row.allergiesAsked ? 'No food allergies' : 'Allergies not asked yet'}</Typography>}
          </Box>
        </>
      ),
    },
    { label: 'Diet', wide: true, render: (row) => <DietCell row={row} /> },
    { label: 'Can’t have', wide: true, render: (row) => <Warnings row={row} /> },
    {
      label: 'Served',
      render: (row) => {
        const { serving } = row
        if (serving) {
          return (
            <>
              <StatusChip status={String(serving.isTaken)} meta={SERVED} />
              <Typography variant="body2" color="textSecondary">{[serving.note, `${serving.markedBy}, ${formatTime(serving.createdAt)}`].filter(Boolean).join('. ')}</Typography>
              {canMark && <Button size="small" color="inherit" sx={{ ml: -0.75, ...NOT_PRINTED }} onClick={() => takeBack(row)}>Take back</Button>}
            </>
          )
        }
        return (
          <>
            {canMark ? (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, ...NOT_PRINTED }}>
                {row.diet !== 'NOTHING' && <Button size="small" variant="outlined" disabled={mark.isPending} onClick={() => serve([row])}>Serve</Button>}
                <Button size="small" color="inherit" onClick={() => notTaken(row)}>Not taken</Button>
              </Box>
            ) : (
              <Typography color="textSecondary" sx={NOT_PRINTED}>Not marked</Typography>
            )}
            {/* On paper: a box to tick, for whoever may eat. */}
            {row.diet !== 'NOTHING' && <Box aria-hidden sx={{ display: 'none', '@media print': { display: 'block' }, width: 18, height: 18, border: `1.5px solid ${tokens.ink}` }} />}
          </>
        )
      },
    },
  ]

  return (
    <Box>
      <PageHeader
        title={`${meal.name}, ${formatClock(meal.startsAt)}`}
        description={formatLongDay(list.day)}
        action={<Button variant="outlined" color="inherit" size="large" startIcon={<PrintOutlined />} onClick={() => window.print()}>Print</Button>}
      />
      <DayStepper day={day} onChange={(next) => show({ day: next > today ? today : next })} />
      <Tabs value={meals.some((item) => item.id === meal.id) ? meal.id : false} onChange={(event, next) => show({ meal: next })} variant="scrollable" sx={{ mb: 2.5, ...NOT_PRINTED }}>
        {meals.map((item) => <Tab key={item.id} value={item.id} label={item.name} />)}
      </Tabs>
      <Box sx={NOT_PRINTED}>
        <Refusal mutation={mark} labels={{ NO_DIET: 'The ward says yes, serve it' }} onAnyway={(anyway) => send(mark.variables?.marks, anyway)} sx={{ mb: 2.5 }} />
        {mark.data?.refused.length > 0 && <Alert severity="warning" onClose={mark.reset} sx={{ mb: 2.5 }}>{mark.data.message}. Not marked: {mark.data.refused.join(' ')}</Alert>}
        {!canMark && <Alert severity="info" sx={{ mb: 2.5 }}>Only the meals of today and yesterday can be marked.</Alert>}
      </Box>
      {wards.length === 0 && <Alert severity="info">Nobody was in a bed for this meal.</Alert>}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
        {wards.map((ward) => {
          const ready = ward.patients.filter(canBeServed)
          return (
            <Box key={ward.name} sx={{ breakInside: 'avoid' }}>
              <DataTable
                query={{ data: ward.patients.map((row) => ({ ...row, id: row.admissionId })) }}
                columns={columns}
                empty=""
                toolbar={
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, px: 2, py: 1.5 }}>
                    <Typography variant="h3" component="h2">{ward.name}</Typography>
                    {canMark && ready.length > 1 && <Button size="small" variant="outlined" loading={mark.isPending} onClick={() => serve(ready)} sx={NOT_PRINTED}>Serve all {ready.length} with a diet</Button>}
                  </Box>
                }
              />
            </Box>
          )
        })}
      </Box>
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default MealsPage
