import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import PlanFormDialog from '../../components/admin/PlanFormDialog.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { PLAN_STATUS } from '../../constants/plans.js'
import { useAdminPlans, useDeletePlan, useUpdatePlan } from '../../hooks/usePlans.js'
import { fonts, tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

const hospitalsLabel = (count) => `${count} ${count === 1 ? 'hospital' : 'hospitals'}`

/** Subscription plans: what hospitals are offered in the KYB wizard. */
function PlansPage() {
  const { data: plans = [], isPending, error } = useAdminPlans()
  const toggle = useUpdatePlan()
  const remove = useDeletePlan()
  const [editor, setEditor] = useState(null) // { plan } | null; plan null = new
  const [deleting, setDeleting] = useState(null)
  const [notice, setNotice] = useState('')

  const offered = plans.filter((plan) => plan.isActive)
  const actionError = toggle.error?.message

  const openEditor = (plan = null) => {
    setNotice('')
    setEditor({ plan })
  }

  const handleToggle = (plan) => {
    setNotice('')
    toggle.mutate(
      { id: plan.id, isActive: !plan.isActive },
      { onSuccess: () => setNotice(plan.isActive ? `${plan.name} is no longer offered to new hospitals.` : `${plan.name} is offered again.`) },
    )
  }

  const closeDelete = () => {
    setDeleting(null)
    remove.reset()
  }

  // The guard matters: without it React Compiler memoizes on `deleting.id`
  // and reads it during render, which crashes while no delete is open.
  const handleDelete = () => {
    if (!deleting) return
    remove.mutate(deleting.id, {
      onSuccess: (data) => {
        setNotice(data.message)
        setDeleting(null)
      },
    })
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="overline" component="p" color="primary" sx={{ mb: 1 }}>
            Platform administration
          </Typography>
          <Typography variant="h1" sx={{ fontSize: { xs: '2.5rem', md: '3.25rem' } }}>
            Subscription plans
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Hospitals choose one of the plans you offer while verifying. Turning a plan off keeps the hospitals
            already on it.
          </Typography>
        </Box>
        <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => openEditor()}>
          New plan
        </Button>
      </Box>

      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
      {actionError && <Alert severity="error" sx={{ mb: 2 }}>{actionError}</Alert>}
      {!isPending && !error && offered.length === 0 && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          No plan is on offer, so hospitals can't submit their verification. Create a plan, or turn one back on.
        </Alert>
      )}

      <Paper variant="outlined" sx={{ borderColor: tokens.line, borderRadius: 3, overflow: 'hidden' }}>
        {isPending && <PageLoader />}
        {error && <Alert severity="error" sx={{ m: 2 }}>{error.message}</Alert>}

        {!isPending && !error && plans.length === 0 && (
          <Typography color="text.secondary" sx={{ px: 3, py: 6, textAlign: 'center' }}>
            No plans yet.
          </Typography>
        )}

        {plans.length > 0 && (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Plan</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Staff accounts</TableCell>
                  <TableCell>Hospitals</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">
                    <Box
                      component="span"
                      sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}
                    >
                      Actions
                    </Box>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {plans.map((plan) => (
                  <TableRow key={plan.id} hover>
                    <TableCell sx={{ maxWidth: 320 }}>
                      <Typography sx={{ fontWeight: 600 }}>{plan.name}</Typography>
                      <Typography sx={{ fontFamily: fonts.mono, fontSize: '0.75rem', color: 'text.secondary' }}>
                        {plan.code}
                      </Typography>
                      {plan.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                          {plan.description}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Typography sx={{ fontWeight: 500 }}>{formatMoney(plan.priceMonthly, plan.currency)} / month</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {plan.priceYearly === null ? 'Not sold yearly' : `${formatMoney(plan.priceYearly, plan.currency)} / year`}
                      </Typography>
                    </TableCell>
                    <TableCell>{plan.maxUsers ?? 'No limit'}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {hospitalsLabel(plan.hospitalCount)}
                      {plan.hospitalCount > 0 && (
                        <Typography variant="body2" color="text.secondary">
                          {plan.activeHospitalCount} live
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusChip status={String(plan.isActive)} meta={PLAN_STATUS} />
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'inline-flex', gap: 1, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <Button size="small" variant="outlined" onClick={() => openEditor(plan)}>
                          Edit
                        </Button>
                        <Button
                          size="small"
                          color="inherit"
                          onClick={() => handleToggle(plan)}
                          loading={toggle.isPending && toggle.variables?.id === plan.id}
                          disabled={toggle.isPending}
                        >
                          {plan.isActive ? 'Turn off' : 'Offer again'}
                        </Button>
                        {plan.hospitalCount === 0 && (
                          <Button size="small" color="error" onClick={() => setDeleting(plan)}>
                            Delete
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {editor && (
        <PlanFormDialog
          key={editor.plan?.id ?? 'new'}
          open
          plan={editor.plan}
          onClose={() => setEditor(null)}
          onSaved={(message) => {
            setEditor(null)
            setNotice(message)
          }}
        />
      )}

      <Dialog open={Boolean(deleting)} onClose={closeDelete} maxWidth="xs" fullWidth>
        <DialogTitle>Delete {deleting?.name}?</DialogTitle>
        <DialogContent>
          <DialogContentText>No hospital is on this plan. Deleting it can't be undone.</DialogContentText>
          {remove.isError && <Alert severity="error" sx={{ mt: 2 }}>{remove.error.message}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={closeDelete}>
            Cancel
          </Button>
          <Button variant="contained" color="error" onClick={handleDelete} loading={remove.isPending}>
            Delete plan
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default PlansPage
