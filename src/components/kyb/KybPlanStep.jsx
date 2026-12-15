import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import PageLoader from '../common/PageLoader.jsx'
import PlanPicker from '../plans/PlanPicker.jsx'
import { BILLING_CYCLES } from '../../constants/plans.js'
import { useChoosePlan } from '../../hooks/useKyb.js'
import { usePlans } from '../../hooks/usePlans.js'

/**
 * Choose the subscription plan. Each choice is saved straight away, like a
 * document upload, so the wizard's Continue button has nothing left to save.
 */
function KybPlanStep({ kyb }) {
  const { data: plans, isPending, error } = usePlans()
  const choose = useChoosePlan()

  const saved = { planId: kyb.plan?.id ?? null, billingCycle: kyb.billingCycle ?? 'MONTHLY' }
  // Show the choice being saved straight away; the server's answer replaces it.
  const selection = choose.isPending ? choose.variables : saved

  const handleChange = (next) => {
    if (next.planId === saved.planId && next.billingCycle === saved.billingCycle) return
    choose.mutate(next)
  }

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  if (!plans.length && !kyb.plan) {
    return (
      <Alert severity="info">
        No plans are on offer right now, so verification can't be submitted yet. You can still fill in everything
        else; contact us and we'll let you know when you can choose a plan.
      </Alert>
    )
  }

  return (
    <Box>
      <PlanPicker
        plans={plans}
        currentPlan={kyb.plan}
        selection={selection}
        onChange={handleChange}
        disabled={choose.isPending}
      />

      {choose.isError && <Alert severity="error" sx={{ mt: 3 }}>{choose.error.message}</Alert>}

      <Typography role="status" variant="body2" color="text.secondary" sx={{ mt: 3 }}>
        {choose.isPending && 'Saving…'}
        {!choose.isPending &&
          kyb.plan &&
          `Saved: ${kyb.plan.name}, billed ${BILLING_CYCLES[kyb.billingCycle].label.toLowerCase()}. You can change it until you submit.`}
      </Typography>
    </Box>
  )
}

export default KybPlanStep
