import { useState } from 'react'
import { useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import GlobalStyles from '@mui/material/GlobalStyles'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import DayStepper from '../../components/common/DayStepper.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import OnPaper from '../../components/common/OnPaper.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import ShiftDialog from '../../components/hr/ShiftDialog.jsx'
import { ROLE_LABELS } from '../../constants/roles.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useAddShifts, useCopyWeek, useRemoveShift, useRoster } from '../../hooks/useHr.js'
import { tokens } from '../../theme/tokens.js'
import { formatColumnDay, formatDay, formatPaperColumnDay, formatPaperPeriod, formatPeriod, formatTime, hospitalDay, moveDay } from '../../utils/hospitalTime.js'

const ALL = 'ALL'
const cell = { p: 1, borderBottom: `1px solid ${tokens.lineSoft}`, borderLeft: `1px solid ${tokens.lineSoft}`, verticalAlign: 'top', textAlign: 'left' }

/** Who works when, a week at a time. The week lives in the address. */
function RosterPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const day = searchParams.get('day') ?? hospitalDay()
  const { data: roster, isPending, error } = useRoster(day)
  const add = useAddShifts()
  const copy = useCopyWeek()
  const remove = useRemoveShift()
  const dialogs = useFormDialog({})
  const [role, setRole] = useState(ALL)
  const [adding, setAdding] = useState(null) // { personId?, day? }
  const [opened, setOpened] = useState(null) // { shift, person }
  const openedId = opened?.shift.id

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { from, to, shifts, leave, wards } = roster
  const days = Array.from({ length: 7 }, (_, i) => moveDay(from, i))
  const roles = [...new Set(roster.people.map((person) => person.role))]
  const people = roster.people.filter((person) => role === ALL || person.role === role)
  const today = hospitalDay()

  const startAdding = (next) => {
    add.reset()
    setAdding(next)
  }

  return (
    <Box>
      <PageHeader
        title="Roster"
        description={<OnPaper paper={formatPaperPeriod(from, to)}>{formatPeriod(from, to)}</OnPaper>}
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Button variant="outlined" color="inherit" size="large" startIcon={<PrintOutlined />} onClick={() => window.print()}>Print</Button>
            <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => startAdding({})}>Add shifts</Button>
          </Box>
        }
      />
      <DayStepper day={day} step={7} unit="week" onChange={(next) => setSearchParams(next === today ? {} : { day: next }, { replace: true })}>
        <TextField select size="small" label="Role" value={role} onChange={(event) => setRole(event.target.value)} sx={{ minWidth: 150 }}>
          <MenuItem value={ALL}>Everyone</MenuItem>
          {roles.map((value) => <MenuItem key={value} value={value}>{ROLE_LABELS[value]}</MenuItem>)}
        </TextField>
        <Button loading={copy.isPending} onClick={() => copy.mutate({ from: moveDay(from, -7), to: from }, { onSuccess: ({ message }) => dialogs.setNotice(message) })}>Copy last week</Button>
      </DayStepper>
      {copy.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={copy.reset}>{copy.error.message}</Alert>}

      {/* On paper the whole week has to fit: nobody can scroll it. */}
      <GlobalStyles styles={{ '@page': { size: 'landscape' } }} />
      <Paper variant="outlined" sx={{ borderColor: tokens.line, overflowX: 'auto', '@media print': { overflow: 'visible' } }}>
        <Box component="table" sx={{ width: '100%', minWidth: 1040, borderCollapse: 'separate', borderSpacing: 0, tableLayout: 'fixed', '@media print': { minWidth: 0, '& tr': { breakInside: 'avoid' } } }}>
          <thead>
            <tr>
              <Box component="th" scope="col" sx={{ ...cell, width: 190, position: 'sticky', left: 0, zIndex: 1, bgcolor: tokens.wash, borderLeft: 0 }}><Typography variant="body2" color="textSecondary">Who</Typography></Box>
              {days.map((item) => (
                <Box component="th" scope="col" key={item} sx={{ ...cell, bgcolor: item === today ? tokens.wardTint : tokens.wash }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}><OnPaper paper={formatPaperColumnDay(item)}>{formatColumnDay(item)}</OnPaper></Typography>
                </Box>
              ))}
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.id}>
                <Box component="th" scope="row" sx={{ ...cell, position: 'sticky', left: 0, zIndex: 1, bgcolor: tokens.surface, borderLeft: 0 }}>
                  <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{person.name}</Typography>
                  <Typography variant="body2" color="textSecondary">{person.jobTitle ?? ROLE_LABELS[person.role]}</Typography>
                </Box>
                {days.map((item) => {
                  const away = leave.find((other) => other.userId === person.id && other.fromDay <= item && other.toDay >= item)
                  const own = shifts.filter((shift) => shift.userId === person.id && shift.day === item)
                  return (
                    <Box component="td" key={item} sx={{ ...cell, position: 'relative', height: 64, bgcolor: away ? tokens.amberTint : undefined, '& .roster-add': { opacity: 0 }, '&:hover .roster-add, & .roster-add:focus-visible': { opacity: 1 }, '@media (hover: none)': { '& .roster-add': { opacity: 0.6 } } }}>
                      {away && <Typography variant="body2" sx={{ color: tokens.amberInk, fontWeight: 600 }}>{away.type}{away.isHalfDay && ', half a day'}</Typography>}
                      {own.map((shift) => (
                        <ButtonBase
                          key={shift.id}
                          onClick={() => {
                            remove.reset()
                            setOpened({ shift, person })
                          }}
                          sx={{ display: 'block', width: '100%', textAlign: 'left', px: 1, py: 0.5, mb: 0.5, borderRadius: 1, bgcolor: tokens.lakeTint, color: tokens.lake, '&:focus-visible': { outline: `2px solid ${tokens.lake}` } }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            <Box component="span" sx={{ whiteSpace: 'nowrap' }}>{formatTime(shift.startsAt)} –</Box>{' '}
                            <Box component="span" sx={{ whiteSpace: 'nowrap' }}>{formatTime(shift.endsAt)}</Box>
                          </Typography>
                          {(shift.ward || shift.note) && <Typography variant="body2">{[shift.ward?.name, shift.note].filter(Boolean).join(' · ')}</Typography>}
                        </ButtonBase>
                      ))}
                      <IconButton className="roster-add" size="small" aria-label={`Add a shift for ${person.name} on ${formatColumnDay(item)}`} onClick={() => startAdding({ personId: person.id, day: item })} sx={{ position: 'absolute', right: 2, bottom: 2, '@media print': { display: 'none' } }}>
                        <AddOutlined fontSize="small" />
                      </IconButton>
                    </Box>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </Box>
      </Paper>

      {adding && (
        <ShiftDialog
          people={roster.people}
          days={days}
          wards={wards}
          initial={adding}
          mutation={add}
          onClose={() => setAdding(null)}
          onSaved={({ message }) => {
            setAdding(null)
            dialogs.setNotice(message)
          }}
        />
      )}
      {opened && (
        <Dialog open onClose={() => setOpened(null)} maxWidth="xs" fullWidth>
          <DialogTitle>{opened.person.name}</DialogTitle>
          <DialogContent>
            <Typography>{formatDay(opened.shift.startsAt)}, {formatTime(opened.shift.startsAt)} to {formatTime(opened.shift.endsAt)}</Typography>
            <Typography color="textSecondary">{[opened.shift.ward?.name, opened.shift.note].filter(Boolean).join(' · ')}</Typography>
            {remove.isError && <Alert severity="error" sx={{ mt: 2 }}>{remove.error.message}</Alert>}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button color="inherit" onClick={() => setOpened(null)}>Close</Button>
            <Button
              color="error"
              loading={remove.isPending}
              onClick={() =>
                remove.mutate({ id: openedId }, {
                  onSuccess: ({ message }) => {
                    setOpened(null)
                    dialogs.setNotice(message)
                  },
                })
              }
            >
              Remove shift
            </Button>
          </DialogActions>
        </Dialog>
      )}
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default RosterPage
