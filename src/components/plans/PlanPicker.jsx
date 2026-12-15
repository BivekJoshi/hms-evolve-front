import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import CheckCircle from '@mui/icons-material/CheckCircle'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import { BILLING_CYCLES, planPrice, yearlySaving } from '../../constants/plans.js'
import { fonts, tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

// The real radio stays in the page for keyboards and screen readers; the card is its label.
const hiddenInput = { position: 'absolute', opacity: 0, width: 1, height: 1, margin: 0, pointerEvents: 'none' }

const hasYearly = (plan) => plan.priceYearly !== null && plan.priceYearly !== undefined

function staffLine(plan) {
  if (!('maxUsers' in plan)) return null
  if (plan.maxUsers === null) return 'Unlimited staff accounts'
  return `Up to ${plan.maxUsers} staff ${plan.maxUsers === 1 ? 'account' : 'accounts'}`
}

function PlanCard({ plan, selected, retired, disabled, onSelect }) {
  const saving = yearlySaving(plan)
  const staff = staffLine(plan)

  return (
    <Box
      component="label"
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.25,
        p: 2.5,
        borderRadius: 2,
        border: `1.5px solid ${selected ? tokens.ward : tokens.line}`,
        bgcolor: selected ? tokens.wardTint : tokens.surface,
        cursor: disabled ? 'default' : 'pointer',
        transition: 'border-color 120ms, background-color 120ms',
        '&:hover': disabled ? undefined : { borderColor: tokens.ward },
        '&:focus-within': { outline: `3px solid ${tokens.amber}`, outlineOffset: 2 },
      }}
    >
      <input
        type="radio"
        name="subscription-plan"
        value={plan.id}
        checked={selected}
        disabled={disabled}
        onChange={() => onSelect(plan)}
        style={hiddenInput}
      />

      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
        <Typography variant="h3" component="span">
          {plan.name}
        </Typography>
        {selected ? (
          <CheckCircle sx={{ color: 'primary.main' }} aria-hidden />
        ) : (
          <Box sx={{ width: 22, height: 22, borderRadius: '50%', border: `1.5px solid ${tokens.line}`, flexShrink: 0 }} aria-hidden />
        )}
      </Box>

      {retired && <Chip size="small" label="No longer offered" variant="outlined" sx={{ alignSelf: 'flex-start' }} />}

      <Box>
        <Typography component="span" sx={{ fontFamily: fonts.display, fontStretch: '78%', fontWeight: 700, fontSize: '1.9rem', lineHeight: 1 }}>
          {formatMoney(plan.priceMonthly, plan.currency)}
        </Typography>
        <Typography component="span" color="text.secondary" sx={{ ml: 0.5 }}>
          / month
        </Typography>
        {hasYearly(plan) && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            or {formatMoney(plan.priceYearly, plan.currency)} a year{saving > 0 && ` (save ${saving}%)`}
          </Typography>
        )}
      </Box>

      {plan.description && (
        <Typography variant="body2" color="text.secondary">
          {plan.description}
        </Typography>
      )}

      {(staff || plan.features?.length > 0) && (
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 0.75, pt: 1.25, borderTop: `1px solid ${tokens.line}` }}>
          {[staff, ...(plan.features ?? [])].filter(Boolean).map((item) => (
            <Box component="li" key={item} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', fontSize: '0.9rem' }}>
              <CheckOutlined sx={{ fontSize: '1.1rem', color: 'primary.main', mt: '2px' }} aria-hidden />
              {item}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}

/**
 * Plan cards to choose from, then monthly or yearly billing for the chosen one
 * when it is sold yearly. `selection` is `{ planId, billingCycle }`.
 * `currentPlan` is the hospital's plan, which stays choosable after it is
 * turned off.
 */
function PlanPicker({ plans, currentPlan, selection, onChange, disabled = false }) {
  const offeredIds = new Set(plans.map((plan) => plan.id))
  const options = currentPlan && !offeredIds.has(currentPlan.id) ? [...plans, currentPlan] : plans
  const chosen = options.find((plan) => plan.id === selection.planId)

  const selectPlan = (plan) =>
    onChange({ planId: plan.id, billingCycle: hasYearly(plan) ? selection.billingCycle : 'MONTHLY' })

  return (
    <Box>
      <Box
        role="radiogroup"
        aria-label="Subscription plan"
        sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 2 }}
      >
        {options.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            selected={plan.id === selection.planId}
            retired={!offeredIds.has(plan.id)}
            disabled={disabled}
            onSelect={selectPlan}
          />
        ))}
      </Box>

      {chosen && (
        <Box sx={{ mt: 3 }}>
          <Typography id="billing-cycle-label" variant="h3" component="p" sx={{ mb: 1 }}>
            Billing
          </Typography>
          {hasYearly(chosen) ? (
            <ToggleButtonGroup
              exclusive
              value={selection.billingCycle}
              onChange={(event, cycle) => cycle && onChange({ planId: chosen.id, billingCycle: cycle })}
              disabled={disabled}
              aria-labelledby="billing-cycle-label"
              sx={{ flexWrap: 'wrap' }}
            >
              {Object.entries(BILLING_CYCLES).map(([cycle, meta]) => (
                <ToggleButton key={cycle} value={cycle} sx={{ textTransform: 'none', px: 2.5, py: 1, gap: 1 }}>
                  <strong>{meta.label}</strong>
                  <span>
                    {formatMoney(planPrice(chosen, cycle), chosen.currency)} / {meta.per}
                  </span>
                  {cycle === 'YEARLY' && yearlySaving(chosen) > 0 && (
                    <Chip size="small" color="success" label={`Save ${yearlySaving(chosen)}%`} />
                  )}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          ) : (
            <Typography color="text.secondary">
              The {chosen.name} plan is billed monthly: {formatMoney(chosen.priceMonthly, chosen.currency)} a month.
            </Typography>
          )}
        </Box>
      )}
    </Box>
  )
}

export default PlanPicker
