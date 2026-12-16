import { useState } from 'react'
import { flushSync } from 'react-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import { LabReportSheet, SampleLabel } from './LabPrintouts.jsx'
import ResultsForm from './ResultsForm.jsx'
import ResultsTable from './ResultsTable.jsx'
import SendOutsPanel from './SendOutsPanel.jsx'
import Columns from '../common/Columns.jsx'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { REJECT_FIELDS, SAMPLE_TYPES } from '../../constants/lab.js'
import { useRejectSample, useTakeSamples } from '../../hooks/useLab.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** The lab's side of an order: take samples, enter results, print. */
function LabBench({ order }) {
  const take = useTakeSamples()
  const reject = useRejectSample()
  const [rejecting, setRejecting] = useState(null) // the sample
  const [correctingId, setCorrectingId] = useState(null) // the test whose results are being corrected
  const [printing, setPrinting] = useState(null) // the sample whose label prints; null = the report
  const rejectingId = rejecting?.id

  const canWork = order.status !== 'UNPAID' && order.status !== 'CANCELLED'
  const inUse = order.samples.filter((sample) => !sample.rejectedAt)
  const missing = [...new Set(order.tests.map((test) => test.sample))].filter((type) => !inUse.some((sample) => sample.type === type))
  const isSampled = (test) => inUse.some((sample) => sample.type === test.sample)
  const toEnter = order.tests.filter((test) => !test.report && isSampled(test))
  const reported = order.tests.filter((test) => test.report)
  const hasResults = (canWork && toEnter.length > 0) || reported.length > 0

  const print = (sample) => {
    flushSync(() => setPrinting(sample))
    window.print()
  }

  return (
    <>
      <Box sx={{ display: 'grid', gap: 2.5, '@media print': { display: 'none' } }}>
        {order.status === 'UNPAID' && <Alert severity="warning">Not paid yet. The front desk takes the payment first.</Alert>}

        <Columns
          sideWidth="minmax(0, 1.6fr)"
          side={hasResults && (
            <>
              {canWork && toEnter.length > 0 && (
                <Panel title="Enter results">
                  {/* Starts fresh when the set of tests changes, so a saved test isn't offered again. */}
                  <ResultsForm key={toEnter.map((test) => test.id).join()} orderId={order.id} tests={toEnter} />
                </Panel>
              )}

              {reported.length > 0 && (
                <Panel
                  title="Results"
                  action={
                    <Button size="small" variant="contained" startIcon={<PrintOutlined />} onClick={() => print(null)}>
                      Print report
                    </Button>
                  }
                >
                  {reported.map((test) => (
                    <Box key={test.id} sx={{ mb: 2.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography sx={{ fontWeight: 700 }}>
                          {test.name}
                          {test.outsideLab && <Typography component="span" variant="body2" color="textSecondary">, measured by {test.outsideLab}</Typography>}
                        </Typography>
                        {correctingId !== test.id && (
                          <Button size="small" color="inherit" onClick={() => setCorrectingId(test.id)} aria-label={`Correct ${test.name}`}>
                            Correct
                          </Button>
                        )}
                      </Box>
                      {correctingId === test.id ? (
                        <Box sx={{ mt: 1.5 }}>
                          <ResultsForm orderId={order.id} tests={[test]} isCorrection onSaved={() => setCorrectingId(null)} onCancel={() => setCorrectingId(null)} />
                        </Box>
                      ) : (
                        <ResultsTable report={test.report} />
                      )}
                      {test.replaced.map((report) => (
                        <Box key={report.version} sx={{ mt: 1 }}>
                          <ResultsTable report={report} isReplaced />
                        </Box>
                      ))}
                    </Box>
                  ))}
                </Panel>
              )}
            </>
          )}
        >
          <Panel title="Samples">
            {take.isError && <Alert severity="error" sx={{ mb: 1.5 }}>{take.error.message}</Alert>}
            {order.samples.map((sample) => (
              <Box key={sample.id} sx={{ display: 'flex', alignItems: 'center', columnGap: 1.5, rowGap: 0.5, flexWrap: 'wrap', py: 1, borderTop: `1px solid ${tokens.line}` }}>
                <Typography sx={{ fontWeight: 700, fontSize: '1.3rem', minWidth: 44, textDecoration: sample.rejectedAt ? 'line-through' : 'none' }}>{sample.sampleNo}</Typography>
                <Box sx={{ flex: 1, minWidth: 150 }}>
                  <Typography>{SAMPLE_TYPES[sample.type]}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {sample.rejectedAt ? `Rejected: ${sample.rejectReason}` : `${sample.takenBy}, ${formatDay(sample.takenAt)}, ${formatTime(sample.takenAt)}`}
                  </Typography>
                </Box>
                {!sample.rejectedAt && (
                  <Box sx={{ display: 'flex', gap: 0.5, ml: 'auto' }}>
                    <Button size="small" variant="outlined" color="inherit" startIcon={<PrintOutlined />} onClick={() => print(sample)} aria-label={`Print label ${sample.sampleNo}`}>
                      Label
                    </Button>
                    {!order.tests.some((test) => test.sample === sample.type && test.report) && (
                      <Button
                        size="small"
                        color="error"
                        onClick={() => {
                          reject.reset()
                          setRejecting(sample)
                        }}
                        aria-label={`Reject sample ${sample.sampleNo}`}
                      >
                        Reject
                      </Button>
                    )}
                  </Box>
                )}
              </Box>
            ))}
            {missing.length > 0 && (
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', pt: 1.5 }}>
                <Typography sx={{ mr: 1 }}>Needed: {missing.map((type) => SAMPLE_TYPES[type].toLowerCase()).join(', ')}</Typography>
                {canWork &&
                  missing.map((type) => (
                    <Button key={type} variant="contained" size="small" onClick={() => take.mutate({ id: order.id, types: [type] })} loading={take.isPending && take.variables?.types[0] === type}>
                      {SAMPLE_TYPES[type]} taken
                    </Button>
                  ))}
              </Box>
            )}
          </Panel>
          <SendOutsPanel order={order} toSend={canWork ? toEnter.filter((test) => !test.outsideLab) : []} />
        </Columns>

        {rejecting && (
          <FormDialog
            title={`Reject sample ${rejecting.sampleNo}?`}
            text="A new sample has to be taken. This one stays on record."
            fields={REJECT_FIELDS}
            mutation={reject}
            toPayload={(values) => ({ id: order.id, sampleId: rejectingId, ...values })}
            submitLabel="Reject sample"
            onClose={() => setRejecting(null)}
            onSaved={() => setRejecting(null)}
          />
        )}
      </Box>
      {printing ? <SampleLabel order={order} sample={printing} /> : reported.length > 0 && <LabReportSheet order={order} />}
    </>
  )
}

export default LabBench
