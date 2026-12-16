import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { fullName, MEDICINE_FORMS } from '../../constants/pharmacy.js'
import { medicinePath, registerPath, ROUTES } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useAllowControlled, useControlled } from '../../hooks/useControlled.js'

const IN_USE = { true: { label: 'Given out here', color: 'success' }, false: { label: 'Not given out here', color: 'default' } }

const columns = [
  { label: 'Medicine', render: (row) => <><Link component={RouterLink} to={registerPath(row.id)} sx={{ fontWeight: 600 }}>{fullName(row)}</Link>{!row.isActive && <Typography variant="body2" color="textSecondary">Turned off</Typography>}</> },
  { label: 'Form', render: (row) => MEDICINE_FORMS[row.form] },
  { label: 'On the shelf', align: 'right', render: (row) => <Typography sx={{ fontWeight: 700 }}>{row.onShelf}</Typography> },
  {
    label: 'Actions',
    align: 'right',
    nowrap: true,
    render: (row) => (
      <Box sx={{ display: 'inline-flex', gap: 1 }}>
        <Button size="small" color="inherit" component={RouterLink} to={medicinePath(row.id)}>Stock</Button>
        <Button size="small" variant="outlined" component={RouterLink} to={registerPath(row.id)}>Register</Button>
      </Box>
    ),
  },
]

/** Controlled medicines: whether the hospital gives them out here, and the register of each. */
function ControlledPage() {
  const { can } = useAuth()
  const query = useControlled()
  const allow = useAllowControlled()
  const [asking, setAsking] = useState(false)
  const isOn = query.data?.givesControlled

  return (
    <Box>
      <PageHeader
        title="Controlled medicines"
        status={isOn !== undefined && <StatusChip status={String(isOn)} meta={IN_USE} />}
        description="Every delivery, hand-over, count and loss is a line in the register, which nobody can change."
        action={
          can('controlled:allow') && isOn !== undefined && (
            <Button variant={isOn ? 'outlined' : 'contained'} color={isOn ? 'inherit' : 'primary'} size="large" onClick={() => (isOn ? allow.mutate(false) : setAsking(true))} loading={allow.isPending && !asking}>
              {isOn ? 'Stop giving them out here' : 'Give them out here'}
            </Button>
          )
        }
      />
      {allow.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={allow.reset}>{allow.error.message}</Alert>}
      <DataTable
        query={{ ...query, data: query.data?.medicines }}
        columns={columns}
        empty={<>No controlled medicines. Mark one as controlled in the <Link component={RouterLink} to={ROUTES.MEDICINES}>medicine list</Link>.</>}
      />
      <Dialog open={asking} onClose={allow.isPending ? undefined : () => setAsking(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Give controlled medicines out here?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            The pharmacy can then give them out on a prescription of one of your doctors. Each time, and for every count or loss, a colleague has to witness it with their own password.
          </DialogContentText>
          <DialogContentText sx={{ mt: 1.5 }}>
            Ask the Department of Drug Administration first whether it accepts this register. If it doesn't, keep the paper one as well.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={() => setAsking(false)} disabled={allow.isPending}>Cancel</Button>
          <Button variant="contained" onClick={() => allow.mutate(true, { onSettled: () => setAsking(false) })} loading={allow.isPending}>Give them out here</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default ControlledPage
