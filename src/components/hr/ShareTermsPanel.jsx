import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import { canHaveShare, SHARE_KINDS, sayTerms, shareTermsFields } from '../../constants/share.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, hospitalDay } from '../../utils/hospitalTime.js'

/** What part of the fees somebody gets for their own work, now, before and from a day to come. */
function ShareTermsPanel({ person, open }) {
  const { id, name, role, employment, shareTerms } = person
  const today = hospitalDay()
  const current = shareTerms.find((terms) => terms.effectiveFrom <= today)
  const latest = shareTerms[0]

  const change = () =>
    open('shareTerms', {
      title: `Share of fees of ${name}`,
      text: 'A percentage of what was billed before tax for their own work, less any discount. It is paid with the payroll. Leave empty what they get nothing for.',
      fields: shareTermsFields(role),
      initialValues: { ...Object.fromEntries(Object.values(SHARE_KINDS).map(({ field }) => [field, latest?.[field] || ''])), effectiveFrom: latest ? '' : hospitalDay() },
      toPayload: (values) => ({ id, ...values }),
      submitLabel: 'Save share',
    })

  return (
    <Panel title="Share of fees" action={employment && canHaveShare(role) && <Button size="small" variant="outlined" onClick={change}>{latest ? 'Change' : 'Set share'}</Button>}>
      {!latest && <Typography color="textSecondary">{employment ? 'None. Set a percentage if they get a part of what patients pay for their work.' : 'Write down the job first.'}</Typography>}
      {shareTerms.map((terms) => (
        <Box key={terms.id} sx={{ py: 1.5, borderTop: `1px solid ${tokens.line}`, color: terms === current ? undefined : 'text.secondary' }}>
          <Typography sx={{ fontWeight: terms === current ? 700 : 400 }}>{sayTerms(terms)}</Typography>
          <Typography variant="body2" color="textSecondary">From {formatDay(terms.effectiveFrom)}. Set by {terms.createdBy}.</Typography>
        </Box>
      ))}
    </Panel>
  )
}

export default ShareTermsPanel
