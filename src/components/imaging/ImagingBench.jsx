import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import ImagingReport from './ImagingReport.jsx'
import ImagingReportSheet from './ImagingReportSheet.jsx'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { CORRECTION_FIELD, IMAGING_KINDS, fromReport, PICTURE_FIELDS, reportFields, toReport } from '../../constants/imaging.js'
import { useReaders, useTakePictures, useWriteReport } from '../../hooks/useImaging.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** Radiology's side of an order: take the pictures of each examination, write its report, print. */
function ImagingBench({ order }) {
  const take = useTakePictures()
  const write = useWriteReport()
  const [dialog, setDialog] = useState(null) // { type: 'take' | 'report', study } | null
  const { id, status, studies } = order
  const { data: doctors = [] } = useReaders({ enabled: status !== 'UNPAID' && status !== 'CANCELLED' })
  const canWork = status !== 'UNPAID' && status !== 'CANCELLED'
  const studyId = dialog?.study.id
  const report = dialog?.study.report
  const version = report?.version
  // Somebody whose account is switched off since still read it.
  const readers = report?.readById && !doctors.some((doctor) => doctor.id === report.readById) ? [{ id: report.readById, name: report.readBy }, ...doctors] : doctors

  const open = (type, study) => {
    take.reset()
    write.reset()
    setDialog({ type, study })
  }
  const close = () => setDialog(null)

  return (
    <>
      <Box sx={{ display: 'grid', gap: 2.5, '@media print': { display: 'none' } }}>
        {status === 'UNPAID' && <Alert severity="warning">Not paid yet. The front desk takes the payment first.</Alert>}
        {studies.map((study) => (
          <Panel
            key={study.id}
            title={study.name}
            note={study.takenAt ? `Taken ${formatDay(study.takenAt)}, ${formatTime(study.takenAt)} by ${study.takenBy}` : [IMAGING_KINDS[study.kind], study.preparation].filter(Boolean).join(' · ')}
            action={
              canWork &&
              (study.report ? (
                <Button size="small" variant="outlined" color="inherit" onClick={() => open('report', study)}>Correct report</Button>
              ) : study.takenAt ? (
                <Button variant="contained" onClick={() => open('report', study)}>Write report</Button>
              ) : (
                <Button variant="contained" onClick={() => open('take', study)}>Pictures taken</Button>
              ))
            }
          >
            {study.takenNote && <Typography sx={{ mb: 1 }}>{study.takenNote}</Typography>}
            {study.report ? <ImagingReport report={study.report} /> : <Typography color="textSecondary">{study.takenAt ? 'No report yet.' : 'No pictures yet.'}</Typography>}
            {study.replaced.map((report) => (
              <Box key={report.version} sx={{ mt: 2 }}>
                <ImagingReport report={report} isReplaced />
              </Box>
            ))}
          </Panel>
        ))}
        {studies.some((study) => study.report) && (
          <Box>
            <Button variant="outlined" color="inherit" startIcon={<PrintOutlined />} onClick={() => window.print()}>
              Print report
            </Button>
          </Box>
        )}
      </Box>
      <ImagingReportSheet order={order} />
      {dialog?.type === 'take' && (
        <FormDialog
          title={`Pictures of ${dialog.study.name}`}
          fields={PICTURE_FIELDS}
          mutation={take}
          toPayload={(values) => ({ id, studyId, ...values })}
          submitLabel="Pictures taken"
          onClose={close}
          onSaved={close}
        />
      )}
      {dialog?.type === 'report' && (
        <FormDialog
          title={dialog.study.name}
          text={version ? 'The report it replaces stays on record.' : order.note}
          fields={version ? [...reportFields(readers), CORRECTION_FIELD] : reportFields(readers)}
          initialValues={version ? fromReport(report) : undefined}
          mutation={write}
          toPayload={(values) => ({ id, studyId, version, ...toReport(values) })}
          submitLabel="Save report"
          onClose={close}
          onSaved={close}
        />
      )}
    </>
  )
}

export default ImagingBench
