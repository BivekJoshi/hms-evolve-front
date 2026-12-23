import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import AddOutlined from '@mui/icons-material/AddOutlined'
import Columns from '../../components/common/Columns.jsx'
import Figures from '../../components/common/Figures.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import ArrivalDialog from '../../components/emergency/ArrivalDialog.jsx'
import BoardTable from '../../components/emergency/BoardTable.jsx'
import { EndedList, OwingList } from '../../components/emergency/PastVisits.jsx'
import { ComingPanel, WaitingForBedPanel } from '../../components/emergency/SidePanels.jsx'
import { emergencyPath } from '../../constants/routes.js'
import { sayOverdue } from '../../helper/emergency.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useEmergencyBoard, useNow, useTakePatient } from '../../hooks/useEmergency.js'
import { useEmergencyForms } from '../../hooks/useEmergencyForms.js'

/** The emergency department now: who is here, who comes next, and who is on the way. */
function EmergencyPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [arriving, setArriving] = useState(null) // { trip } while the form is open
  const { data: board, isPending, error } = useEmergencyBoard()
  const now = useNow()
  const take = useTakePatient()
  const { dialogs, lookAt } = useEmergencyForms()

  const tabs = { now: board ? `Here now (${board.visits.length})` : 'Here now', ...(can('bill:view') && { owing: 'To pay' }), left: 'Left' }
  const asked = searchParams.get('list')
  const tab = Object.hasOwn(tabs, asked ?? '') ? asked : 'now'
  const visits = board?.visits ?? []
  const overdue = visits.filter((visit) => sayOverdue(visit, now)).length
  const isMedical = can('vitals:record')
  const coming = board?.coming ?? []
  const waitingForBed = board?.waitingForBed ?? []
  const count = (test) => (board ? visits.filter(test).length : undefined)

  return (
    <Box>
      <PageHeader
        title="Emergency"
        description="Treatment comes first here, and the bill afterwards."
        action={can('emergency:arrive') && <Button variant="contained" size="large" startIcon={<AddOutlined />} disabled={!board} onClick={() => setArriving({})}>Somebody has arrived</Button>}
      />
      <Tabs value={tab} onChange={(event, next) => setSearchParams(next === 'now' ? {} : { list: next }, { replace: true })} variant="scrollable" sx={{ mb: 2.5 }}>
        {Object.entries(tabs).map(([key, label]) => <Tab key={key} value={key} label={label} />)}
      </Tabs>
      {tab === 'owing' && <OwingList />}
      {tab === 'left' && <EndedList />}
      {tab === 'now' && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
          {take.isError && <Alert severity="error" onClose={take.reset}>{take.error.message}</Alert>}
          {overdue > 0 && <Alert severity="error">{overdue === 1 ? 'One patient has' : `${overdue} patients have`} waited longer for a doctor than the hospital allows.</Alert>}
          <Figures
            items={[
              ...(isMedical ? [{ label: 'Not looked at yet', value: count((visit) => !visit.priority) }] : []),
              { label: 'Waiting for a doctor', value: count((visit) => !visit.doctor) },
              { label: 'With a doctor', value: count((visit) => visit.doctor) },
              { label: 'On the way', value: board && coming.length },
            ]}
          />
          <Columns
            side={
              (coming.length > 0 || waitingForBed.length > 0) && (
                <>
                  {coming.length > 0 && <ComingPanel coming={coming} now={now} onArrived={(trip) => setArriving({ trip })} />}
                  {waitingForBed.length > 0 && <WaitingForBedPanel visits={waitingForBed} />}
                </>
              )
            }
          >
            <BoardTable query={{ data: board && visits, isPending, error }} now={now} take={take} onTriage={lookAt} />
          </Columns>
        </Box>
      )}
      <FormDialogs {...dialogs} />
      {arriving && (
        <ArrivalDialog
          places={board?.setup.places ?? []}
          coming={coming}
          trip={arriving.trip}
          onClose={() => setArriving(null)}
          onSaved={({ visit }) => navigate(emergencyPath(visit.id))}
        />
      )}
    </Box>
  )
}

export default EmergencyPage
