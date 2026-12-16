import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import BankAccountCard from './BankAccountCard.jsx'
import DocumentList from './DocumentList.jsx'
import { DOCUMENT_TYPES, HOSPITAL_TYPES, KYB_FIELD_STEPS, stepIndexOf } from '../../constants/kyb.js'
import { BILLING_CYCLES, planPrice } from '../../constants/plans.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

const TYPE_LABELS = Object.fromEntries(HOSPITAL_TYPES.map((type) => [type.value, type.label]))

function displayValue(field, value) {
  if (value === null || value === undefined || value === '') return null
  if (field.name === 'hospitalType') return TYPE_LABELS[value] ?? value
  return String(value)
}

function SectionHeader({ title, onEdit }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
      <Typography variant="h3" component="h3">
        {title}
      </Typography>
      {onEdit && (
        <Button size="small" onClick={onEdit}>
          Edit
        </Button>
      )}
    </Box>
  )
}

/**
 * The whole dossier, read-only. The review step passes `onEditStep` to jump back;
 * the platform review page passes its own `documentUrl`.
 */
function KybSummary({ kyb, documentUrl, onEditStep }) {
  return (
    <Box sx={{ display: 'grid', gap: 3, '& > section:first-of-type': { borderTop: 0, pt: 0 } }}>
      {KYB_FIELD_STEPS.map((step) => (
        <Box component="section" key={step.id} sx={{ pt: 2.5, borderTop: `1px solid ${tokens.line}` }}>
          <SectionHeader title={step.title} onEdit={onEditStep && (() => onEditStep(stepIndexOf(step.id)))} />
          <Box
            component="dl"
            sx={{
              m: 0,
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' },
              columnGap: 3,
              rowGap: 1.5,
            }}
          >
            {step.fields.map((field) => {
              const value = displayValue(field, kyb[field.name])
              return (
                <Box key={field.name}>
                  <Typography component="dt" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                    {field.label}
                  </Typography>
                  <Typography
                    component="dd"
                    sx={{ m: 0, fontWeight: value ? 500 : 400, color: value ? 'text.primary' : 'text.secondary', overflowWrap: 'anywhere' }}
                  >
                    {value ?? (field.required ? 'Missing' : 'Not provided')}
                  </Typography>
                </Box>
              )
            })}
          </Box>
        </Box>
      ))}

      <Box component="section" sx={{ pt: 2.5, borderTop: `1px solid ${tokens.line}` }}>
        <SectionHeader title="Bank accounts" onEdit={onEditStep && (() => onEditStep(stepIndexOf('bank')))} />
        {kyb.bankAccounts.length === 0 ? (
          <Typography color="textSecondary">Not provided</Typography>
        ) : (
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1 }}>
            {kyb.bankAccounts.map((account) => (
              <Box component="li" key={account.id}>
                <BankAccountCard account={account} />
              </Box>
            ))}
          </Box>
        )}
      </Box>

      <Box component="section" sx={{ pt: 2.5, borderTop: `1px solid ${tokens.line}` }}>
        <SectionHeader title="Documents" onEdit={onEditStep && (() => onEditStep(stepIndexOf('documents')))} />
        {kyb.documents.length === 0 ? (
          <Typography color="textSecondary">No documents uploaded.</Typography>
        ) : (
          <Box sx={{ display: 'grid', gap: 2 }}>
            {DOCUMENT_TYPES.filter((type) => kyb.documents.some((doc) => doc.type === type.value)).map(
              (type) => (
                <Box key={type.value}>
                  <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', mb: 0.5 }}>{type.label}</Typography>
                  <DocumentList
                    documents={kyb.documents.filter((doc) => doc.type === type.value)}
                    urlFor={documentUrl}
                  />
                </Box>
              ),
            )}
          </Box>
        )}
      </Box>

      <Box component="section" sx={{ pt: 2.5, borderTop: `1px solid ${tokens.line}` }}>
        <SectionHeader title="Plan" onEdit={onEditStep && (() => onEditStep(stepIndexOf('plan')))} />
        <PlanSummary plan={kyb.plan} billingCycle={kyb.billingCycle} />
      </Box>
    </Box>
  )
}

function PlanSummary({ plan, billingCycle }) {
  if (!plan) return <Typography color="textSecondary">Not chosen</Typography>

  const cycle = BILLING_CYCLES[billingCycle] ?? BILLING_CYCLES.MONTHLY
  return (
    <Box>
      <Typography sx={{ fontWeight: 600 }}>
        {plan.name}
        {!plan.isActive && (
          <Typography component="span" color="textSecondary" sx={{ fontWeight: 400 }}>
            {' '}
            (no longer offered)
          </Typography>
        )}
      </Typography>
      <Typography color="textSecondary">
        {formatMoney(planPrice(plan, billingCycle), plan.currency)} a {cycle.per}, billed {cycle.label.toLowerCase()}
      </Typography>
    </Box>
  )
}

export default KybSummary
