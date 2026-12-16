import { useState } from 'react'
import ButtonBase from '@mui/material/ButtonBase'
import AddAPhotoOutlined from '@mui/icons-material/AddAPhotoOutlined'
import PhotoDialog from './PhotoDialog.jsx'
import PatientPhoto from '../common/PatientPhoto.jsx'
import { tokens } from '../../theme/tokens.js'

/** The photo at the top of a patient's record. Pressing it shows it large, or takes the first one. */
function PhotoButton({ patient }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <ButtonBase
        onClick={() => setIsOpen(true)}
        aria-label={patient.photoAt ? `Change the photo of ${patient.name}` : `Add a photo of ${patient.name}`}
        sx={{ width: 72, height: 72, flexShrink: 0, borderRadius: '8px', color: 'text.secondary', ...(!patient.photoAt && { border: `1px dashed ${tokens.lineStrong}` }), '&:hover': { bgcolor: tokens.wash, color: 'primary.main' }, '&.Mui-focusVisible': { outline: `2px solid ${tokens.ward}`, outlineOffset: 2 } }}
      >
        {patient.photoAt ? <PatientPhoto patient={patient} size={72} /> : <AddAPhotoOutlined />}
      </ButtonBase>
      {isOpen && <PhotoDialog patient={patient} onClose={() => setIsOpen(false)} />}
    </>
  )
}

export default PhotoButton
