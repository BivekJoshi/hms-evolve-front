import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Step from '@mui/material/Step'
import StepButton from '@mui/material/StepButton'
import Stepper from '@mui/material/Stepper'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import KybBankAccountsStep from './KybBankAccountsStep.jsx'
import KybDocumentsStep from './KybDocumentsStep.jsx'
import KybPlanStep from './KybPlanStep.jsx'
import KybReviewStep from './KybReviewStep.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { KYB_FIELDS, KYB_FIELD_STEPS, KYB_STEPS, stepIndexOf } from '../../constants/kyb.js'
import { useSaveKyb, useSubmitKyb } from '../../hooks/useKyb.js'
import { tokens } from '../../theme/tokens.js'
import { EMAIL_PATTERN } from '../../utils/format.js'

const DOCUMENTS_STEP = stepIndexOf('documents')
const PLAN_STEP = stepIndexOf('plan')
const REVIEW_STEP = stepIndexOf('review')

const initialValues = (kyb) =>
  Object.fromEntries(KYB_FIELDS.map((field) => [field.name, kyb[field.name] == null ? '' : String(kyb[field.name])]))

/**
 * Open where the hospital left off. Missing entries that belong to no form step
 * (anything the backend adds later) are skipped here; the Review step lists them.
 */
function firstIncompleteStep(kyb) {
  if (kyb.status === 'NOT_STARTED') return 0
  const missing = new Set(kyb.missing.map((item) => item.field))
  const fieldStep = KYB_FIELD_STEPS.find((step) => step.fields.some((field) => missing.has(field.name)))
  if (fieldStep) return stepIndexOf(fieldStep.id)
  if (kyb.missingDocuments.length) return DOCUMENTS_STEP
  return kyb.plan ? REVIEW_STEP : PLAN_STEP
}

function isStepComplete(step, kyb) {
  if (step.kind === 'documents') return kyb.missingDocuments.length === 0
  if (step.kind === 'plan') return Boolean(kyb.plan)
  if (step.kind === 'bankAccounts') return kyb.bankAccounts.length > 0 // optional: done once one is added
  if (step.kind !== 'fields') return false
  const missing = new Set(kyb.missing.map((item) => item.field))
  return kyb.status !== 'NOT_STARTED' && step.fields.every((field) => !field.required || !missing.has(field.name))
}

function validateStep(step, values) {
  const errors = {}
  for (const field of step.fields) {
    const value = String(values[field.name] ?? '').trim()
    if (field.required && !value) errors[field.name] = `${field.label} is required`
    else if (field.type === 'email' && value && !EMAIL_PATTERN.test(value)) errors[field.name] = 'Enter a valid email address'
    else if (field.type === 'number' && value && !(Number.isInteger(Number(value)) && Number(value) >= 1)) {
      errors[field.name] = 'Enter a whole number, 1 or more'
    }
  }
  return errors
}

/** The editable KYB: a form step per section, then bank accounts, documents and the plan, then review and submit. */
function KybWizard({ kyb }) {
  const [activeStep, setActiveStep] = useState(() => firstIncompleteStep(kyb))
  const [values, setValues] = useState(() => initialValues(kyb))
  const [errors, setErrors] = useState({})
  const save = useSaveKyb()
  const submit = useSubmitKyb()
  const compact = useMediaQuery((theme) => theme.breakpoints.down('md'))

  const step = KYB_STEPS[activeStep]
  const blocked = kyb.missing.length > 0 || kyb.missingDocuments.length > 0

  const goTo = (index) => {
    setActiveStep(index)
    setErrors({})
    save.reset()
    window.scrollTo({ top: 0 })
  }

  const handleChange = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSaveStep = (event) => {
    event.preventDefault()
    const stepErrors = validateStep(step, values)
    setErrors(stepErrors)
    if (Object.keys(stepErrors).length) return

    const payload = Object.fromEntries(step.fields.map((field) => [field.name, values[field.name].trim()]))
    save.mutate(payload, { onSuccess: () => goTo(activeStep + 1) })
  }

  return (
    <Paper variant="outlined" sx={{ borderColor: tokens.line, borderRadius: 3, overflow: 'hidden' }}>
      <Box sx={{ px: { xs: 2.5, md: 4 }, pt: { xs: 2.5, md: 3.5 }, pb: { xs: 2, md: 3 }, borderBottom: `1px solid ${tokens.line}` }}>
        {compact ? (
          <>
            <Typography variant="overline" component="p" color="text.secondary">
              Step {activeStep + 1} of {KYB_STEPS.length}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={((activeStep + 1) / KYB_STEPS.length) * 100}
              sx={{ mt: 1, height: 6, borderRadius: 3, bgcolor: tokens.wardTint }}
              aria-label="Verification progress"
            />
          </>
        ) : (
          <Stepper nonLinear activeStep={activeStep}>
            {KYB_STEPS.map((item, index) => (
              <Step key={item.id} completed={isStepComplete(item, kyb)}>
                <StepButton onClick={() => goTo(index)}>{item.title}</StepButton>
              </Step>
            ))}
          </Stepper>
        )}
      </Box>

      <Box
        component={step.kind === 'fields' ? 'form' : 'div'}
        noValidate
        onSubmit={step.kind === 'fields' ? handleSaveStep : undefined}
        sx={{ px: { xs: 2.5, md: 4 }, py: { xs: 3, md: 4 } }}
      >
        <Typography variant="h2" sx={{ fontSize: { xs: '1.75rem', md: '2.1rem' }, mb: 0.75 }}>
          {step.title}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3.5 }}>
          {step.blurb}
        </Typography>

        {step.kind === 'fields' && (
          <FormFieldGrid fields={step.fields} values={values} errors={errors} onChange={handleChange} />
        )}
        {step.kind === 'bankAccounts' && <KybBankAccountsStep accounts={kyb.bankAccounts} />}
        {step.kind === 'documents' && <KybDocumentsStep documents={kyb.documents} />}
        {step.kind === 'plan' && <KybPlanStep kyb={kyb} />}
        {step.kind === 'review' && <KybReviewStep kyb={kyb} onEditStep={goTo} />}

        {save.isError && <Alert severity="error" sx={{ mt: 3 }}>{save.error.message}</Alert>}
        {submit.isError && <Alert severity="error" sx={{ mt: 3 }}>{submit.error.message}</Alert>}

        <Box
          sx={{
            mt: 4,
            pt: 3,
            borderTop: `1px solid ${tokens.line}`,
            display: 'flex',
            gap: 1.5,
            justifyContent: 'space-between',
            flexDirection: { xs: 'column-reverse', sm: 'row' },
          }}
        >
          <Button color="inherit" onClick={() => goTo(activeStep - 1)} disabled={activeStep === 0}>
            Back
          </Button>

          {step.kind === 'fields' && (
            <Button type="submit" variant="contained" size="large" loading={save.isPending}>
              Save and continue
            </Button>
          )}
          {step.kind === 'bankAccounts' && (
            <Button variant="contained" size="large" onClick={() => goTo(activeStep + 1)}>
              {kyb.bankAccounts.length ? 'Continue' : 'Skip for now'}
            </Button>
          )}
          {step.kind === 'documents' && (
            <Button variant="contained" size="large" onClick={() => goTo(activeStep + 1)}>
              Continue
            </Button>
          )}
          {step.kind === 'plan' && (
            <Button variant="contained" size="large" onClick={() => goTo(activeStep + 1)}>
              Continue to review
            </Button>
          )}
          {step.kind === 'review' && (
            <Button
              variant="contained"
              size="large"
              onClick={() => submit.mutate()}
              disabled={blocked}
              loading={submit.isPending}
            >
              Submit for verification
            </Button>
          )}
        </Box>
      </Box>
    </Paper>
  )
}

export default KybWizard
