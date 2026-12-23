import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import DownloadOutlined from '@mui/icons-material/DownloadOutlined'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import PeriodPicker from '../report/PeriodPicker.jsx'

/** The days a share is shown for, or the payroll it is paid with, and what can be done with it. `file` saves it, where that is allowed. */
function SharePeriod({ params, run, onChange, onDownload, file, canPrint }) {
  return (
    <Box sx={{ display: 'grid', gap: 1.5, mb: 2.5, '@media print': { display: 'none' } }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
        {params.payrollId ? (
          <>
            <Box sx={{ fontWeight: 600 }}>{run ? `Payroll ${run.runNo}${run.status === 'DRAFT' ? ', not finished yet' : ''}` : 'Payroll'}</Box>
            <Button size="small" variant="outlined" color="inherit" onClick={() => onChange({})}>Choose days instead</Button>
          </>
        ) : (
          <PeriodPicker {...params} onChange={onChange} />
        )}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, ml: { md: 'auto' } }}>
          {file && <Button variant="outlined" startIcon={<DownloadOutlined />} loading={file.isPending} onClick={onDownload}>Download for Excel</Button>}
          <Button variant="outlined" startIcon={<PrintOutlined />} disabled={!canPrint} onClick={() => window.print()}>Print</Button>
        </Box>
      </Box>
      {file?.isError && <Alert severity="error" onClose={file.reset}>{file.error.message}</Alert>}
    </Box>
  )
}

export default SharePeriod
