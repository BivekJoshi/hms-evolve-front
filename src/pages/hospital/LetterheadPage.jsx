import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined'
import Columns from '../../components/common/Columns.jsx'
import HospitalLogo from '../../components/common/HospitalLogo.jsx'
import Letterhead from '../../components/common/Letterhead.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import { useLetterhead, useRemoveLogo, useSaveLetterhead, useSaveLogo } from '../../hooks/useLetterhead.js'
import { tokens } from '../../theme/tokens.js'

function LogoPanel({ logoAt }) {
  const save = useSaveLogo()
  const remove = useRemoveLogo()
  const error = save.error ?? remove.error

  const choose = (event) => {
    const [file] = event.target.files
    event.target.value = '' // so that the same file can be chosen again
    remove.reset()
    if (file) save.mutate(file)
  }

  return (
    <Panel title="Logo" note="A PNG with a see-through background looks best on paper.">
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ width: 160, height: 96, p: 1.5, display: 'grid', placeItems: 'center', border: `1px ${logoAt ? 'solid' : 'dashed'} ${tokens.lineStrong}`, borderRadius: 2, bgcolor: '#FFFFFF' }}>
          {logoAt ? <HospitalLogo at={logoAt} height={70} maxWidth={134} /> : <Typography variant="body2" color="textSecondary">No logo yet</Typography>}
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button variant={logoAt ? 'outlined' : 'contained'} component="label" startIcon={<UploadFileOutlined />} loading={save.isPending}>
            {logoAt ? 'Choose another' : 'Choose a picture'}
            <input type="file" hidden accept="image/png,image/jpeg,image/webp" aria-label="Logo" onChange={choose} />
          </Button>
          {logoAt && (
            <Button
              color="inherit"
              loading={remove.isPending}
              onClick={() => {
                save.reset()
                remove.mutate()
              }}
            >
              Remove
            </Button>
          )}
        </Box>
      </Box>
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error.message}</Alert>}
    </Panel>
  )
}

/** Two things only: name and address are the ones that were verified. */
function DetailsForm({ values, onChange, isChanged }) {
  const save = useSaveLetterhead()
  const handleChange = ({ target }) => {
    save.reset()
    onChange({ ...values, [target.name]: target.value })
  }
  return (
    <Box
      component="form"
      onSubmit={(event) => {
        event.preventDefault()
        save.mutate(values)
      }}
      sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}
    >
      <TextField name="phone" label="Phone" type="tel" fullWidth value={values.phone} onChange={handleChange} helperText="Also on your web page" />
      <TextField name="line" label="A line of your own" fullWidth value={values.line} onChange={handleChange} helperText="For example a registration number, an email address or your website" slotProps={{ htmlInput: { maxLength: 255 } }} />
      {save.isError && <Alert severity="error">{save.error.message}</Alert>}
      {save.isSuccess && !isChanged && <Alert severity="success">{save.data.message}</Alert>}
      <Button type="submit" variant="contained" disabled={!isChanged} loading={save.isPending} sx={{ alignSelf: 'flex-start' }}>Save</Button>
    </Box>
  )
}

function Editor({ letterhead }) {
  const { phone, line, logoAt } = letterhead
  const [values, setValues] = useState({ phone: phone ?? '', line: line ?? '' })
  const isChanged = values.phone.trim() !== (phone ?? '') || values.line.trim() !== (line ?? '')

  return (
    <Columns
      sideWidth="minmax(0, 1.25fr)"
      side={
        <Panel title="How it looks" note="The top of a paper, as it is printed.">
          <Box sx={{ overflowX: 'auto', bgcolor: tokens.linen, borderRadius: 2, p: { xs: 1.5, sm: 3 } }}>
            <Box sx={{ minWidth: 420, bgcolor: '#FFFFFF', color: '#000', p: '10mm', fontSize: '11pt', lineHeight: 1.5, boxShadow: `0 1px 4px ${tokens.line}` }}>
              <Letterhead hospital={{ ...letterhead, ...values }} title="Laboratory report" />
              {['100%', '92%', '96%', '60%'].map((width) => <Box key={width} aria-hidden sx={{ height: 8, mt: 1.5, width, bgcolor: tokens.lineSoft, borderRadius: 1 }} />)}
            </Box>
          </Box>
        </Panel>
      }
    >
      <LogoPanel logoAt={logoAt} />
      <Panel title="Name and address" note={`${[letterhead.name, letterhead.address].filter(Boolean).join(', ')}. Both are the ones you were verified with: if they are wrong, ask HMS Evolve to correct them.`}>
        <DetailsForm values={values} onChange={setValues} isChanged={isChanged} />
      </Panel>
    </Columns>
  )
}

/** What stands at the top of every paper the hospital prints. */
function LetterheadPage() {
  const { data, isPending, error } = useLetterhead()
  return (
    <>
      <PageHeader title="Letterhead" description="The top of every prescription, report, letter, receipt and payslip you print." />
      {isPending && <PageLoader />}
      {error && <Alert severity="error">{error.message}</Alert>}
      {data && <Editor letterhead={data} />}
    </>
  )
}

export default LetterheadPage
