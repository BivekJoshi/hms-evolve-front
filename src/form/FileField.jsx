import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormHelperText from '@mui/material/FormHelperText'
import Typography from '@mui/material/Typography'
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined'

/** Choosing one file to send along with a form. On a phone, the camera is offered too. */
function FileField({ field, file, error, disabled, onChange, sx }) {
  const hintId = `hint-${field.name}`
  return (
    <Box sx={sx}>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.5 }}>
        <Button variant="outlined" component="label" startIcon={<UploadFileOutlined />} disabled={disabled} color={error ? 'error' : 'primary'}>
          {file ? 'Choose another' : field.label}
          <input
            type="file"
            hidden
            name={field.name}
            accept={field.accept ?? 'image/jpeg,image/png,application/pdf'}
            aria-label={field.label}
            aria-describedby={hintId}
            onChange={(event) => onChange(event.target.files[0] ?? null)}
          />
        </Button>
        {file && <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{file.name}</Typography>}
      </Box>
      <FormHelperText id={hintId} error={Boolean(error)}>{error || field.hint}</FormHelperText>
    </Box>
  )
}

export default FileField
