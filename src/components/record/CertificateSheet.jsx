import Box from '@mui/material/Box'
import Letterhead from '../common/Letterhead.jsx'
import QrCode from '../common/QrCode.jsx'
import { certificatePaper, sayCode } from '../../helper/certificatePaper.js'
import { formatPaperDay } from '../../utils/hospitalTime.js'

/** A certificate on the hospital's paper. Only exists on paper; a cancelled one has that written across it. */
function CertificateSheet({ hospital, certificate }) {
  const { title, about, paragraphs, notice, signature } = certificatePaper(certificate)
  const { certificateNo, code, createdAt, cancelledAt, paper } = certificate
  return (
    <Box component="article" aria-label={title} sx={{ display: 'none', '@media print': { display: 'block' }, position: 'relative', color: '#000', fontSize: '12pt', lineHeight: 1.7 }}>
      <Letterhead hospital={hospital} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 4, fontSize: '10.5pt' }}>
        <span>Certificate no. <strong>{certificateNo}</strong></span>
        <span>Patient no. <strong>{paper.patient.patientNo}</strong></span>
        <span>Date <strong>{formatPaperDay(createdAt)}</strong></span>
      </Box>
      <Box component="h1" sx={{ my: '10mm', fontSize: '16pt', lineHeight: 1.3, fontWeight: 700, textAlign: 'center' }}>{title}</Box>
      {about && <Box sx={{ mb: 2 }}>About: <strong>{about}</strong></Box>}
      {paragraphs.map((text) => <Box component="p" key={text} sx={{ m: 0, mb: 2, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{text}</Box>)}
      {notice && <Box component="p" sx={{ m: 0, mt: 3, p: '3mm', border: '1px solid #000', fontSize: '10.5pt', lineHeight: 1.5 }}>{notice}</Box>}
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 4, mt: '22mm', breakInside: 'avoid' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '3mm', fontSize: '9pt', lineHeight: 1.45 }}>
          <QrCode value={code} size={76} />
          <Box>
            Code <strong>{sayCode(code)}</strong>
            <br />
            The hospital can tell by this
            <br />
            code if the paper is genuine.
          </Box>
        </Box>
        <Box sx={{ width: '65mm', borderTop: '1px solid #000', pt: 0.5, textAlign: 'center', whiteSpace: 'pre-line', fontSize: '11pt', lineHeight: 1.4 }}>{signature}</Box>
      </Box>
      {cancelledAt && (
        <Box sx={{ position: 'absolute', top: '95mm', left: 0, right: 0, textAlign: 'center', transform: 'rotate(-24deg)', color: '#000', lineHeight: 1.2 }}>
          <Box component="span" sx={{ display: 'inline-block', px: '8mm', py: '3mm', border: '3px solid #000', bgcolor: '#fff', fontSize: '40pt', fontWeight: 800, letterSpacing: '0.08em' }}>
            CANCELLED
            <Box component="span" sx={{ display: 'block', fontSize: '12pt', fontWeight: 600, letterSpacing: 0 }}>on {formatPaperDay(cancelledAt)}</Box>
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default CertificateSheet
