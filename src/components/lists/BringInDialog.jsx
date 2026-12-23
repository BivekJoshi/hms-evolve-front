import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import LinearProgress from '@mui/material/LinearProgress'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined'
import { newRequestKey } from '../../helper/billMath.js'
import { saveTextFile } from '../../helper/csv.js'
import { useBringIn, useCheckList, useEmptyFile } from '../../hooks/useLists.js'
import CheckedFile from './CheckedFile.jsx'

const number = (count) => count.toLocaleString('en')
const lines = (count) => `${number(count)} ${count === 1 ? 'line' : 'lines'}`

/** What the file needs, before one is chosen. */
function BeforeTheFile({ list, limits, emptyFile }) {
  const named = (isRequired) => list.columns.filter((column) => column.required === isRequired).map((column) => column.label).join(', ')
  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Typography>
        The first line of the file has the names of the columns, in any order. Columns the app doesn’t know are left out.
      </Typography>
      <Typography><strong>Needed:</strong> {named(true)}</Typography>
      <Typography><strong>If you have them:</strong> {named(false)}</Typography>
      <Typography color="textSecondary">
        Save it as CSV first. In Excel: File, Save As, “CSV UTF-8 (Comma delimited)”. In Google Sheets: File, Download, “Comma-separated values”. In LibreOffice: File, Save As, “Text CSV”.
        A file can have up to {number(limits.maxLines)} lines and {limits.maxMegabytes} MB. Bring in a longer list in parts.
      </Typography>
      <Box>
        <Button color="inherit" variant="outlined" loading={emptyFile.isPending} onClick={() => emptyFile.mutate({ key: list.key })}>Get an empty file</Button>
      </Box>
      {emptyFile.isError && <Alert severity="error">{emptyFile.error.message}</Alert>}
    </Box>
  )
}

/** What came of it. */
function Done({ answer, hasFile, onSaveFile }) {
  const { added, there, leftOut } = answer.import
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Alert severity="success">
        {lines(added)} brought in.{there > 0 && ` ${number(there)} ${there === 1 ? 'was' : 'were'} there already and stayed as ${there === 1 ? 'it is' : 'they are'}.`}
      </Alert>
      {leftOut > 0 && (
        <Alert severity="warning">
          {lines(leftOut)} left out. {hasFile && 'The file with them says why. Correct them there and bring that file in.'}
          {hasFile && <Box sx={{ mt: 1 }}><Button color="inherit" variant="outlined" size="small" onClick={onSaveFile}>Get them as a file</Button></Box>}
        </Alert>
      )}
    </Box>
  )
}

/**
 * Bringing one list in: choose a file, see what it says, then save it. Until the last
 * button nothing is saved.
 */
function BringInDialog({ list, limits, onClose }) {
  const isPhone = useMediaQuery((theme) => theme.breakpoints.down('md'))
  const [chosen, setChosen] = useState(null) // { file, requestKey }
  const [answers, setAnswers] = useState({})
  const [leaveOut, setLeaveOut] = useState(false)
  const [refused, setRefused] = useState('') // before it was sent
  const [changed, setChanged] = useState('') // why the last attempt to save failed
  const check = useCheckList()
  const save = useBringIn()
  const emptyFile = useEmptyFile()

  const { key } = list
  const isSaving = save.isPending
  const result = chosen && !check.isPending && !check.isError ? check.data : null
  const done = save.data
  // Sent again after the connection broke, it was saved already and comes without the file: the check had the same one.
  const leftOutFile = done?.leftOutFile ?? check.data?.leftOutFile

  const look = (next, nextAnswers) => check.mutate({ key, file: next.file, answers: nextAnswers, requestKey: next.requestKey })

  const choose = async (event) => {
    const [picked] = event.target.files
    event.target.value = '' // or the same file, corrected, could not be chosen again
    if (!picked) return
    setChanged('')
    setLeaveOut(false)
    setAnswers({})
    setChosen(null)
    save.reset()
    if (picked.size > limits.maxMegabytes * 1024 * 1024) {
      setRefused(`${picked.name} is larger than ${limits.maxMegabytes} MB. Split it and bring in one part after the other.`)
      return
    }
    setRefused('')
    try {
      // Kept as it is now: what is saved is what was checked, even if the file is changed meanwhile.
      const next = { file: new File([await picked.arrayBuffer()], picked.name, { type: picked.type }), requestKey: newRequestKey() }
      setChosen(next)
      look(next, {})
    } catch {
      setRefused(`${picked.name} could not be read. Is it still open or being saved? Choose it again.`)
    }
  }

  const answer = (question, value) => {
    const next = { ...answers, [question]: value }
    setAnswers(next)
    setLeaveOut(false)
    setChanged('')
    look(chosen, next)
  }

  const bringIn = () => {
    setChanged('')
    save.mutate(
      { key, file: chosen?.file, answers, leaveOut, requestKey: chosen?.requestKey },
      {
        onError: (error) => {
          setChanged(error.message)
          // Something changed since the check: show how it stands now.
          if (error.status === 409) {
            setLeaveOut(false)
            look(chosen, answers)
          }
        },
      },
    )
  }

  const saveLeftOut = (text) => saveTextFile(`${key}-left-out.csv`, text)
  const canSave = result && !result.isOpen && result.fresh > 0 && (result.wrong === 0 || leaveOut)

  return (
    <Dialog open onClose={(event, reason) => reason === 'escapeKeyDown' && !isSaving && onClose()} maxWidth="lg" fullWidth fullScreen={isPhone}>
      <DialogTitle>Bring in: {list.title}</DialogTitle>
      <DialogContent dividers>
        {done ? (
          <Done answer={done} hasFile={Boolean(leftOutFile)} onSaveFile={() => saveLeftOut(leftOutFile)} />
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 2, rowGap: 1 }}>
              <Button variant={chosen ? 'outlined' : 'contained'} component="label" startIcon={<UploadFileOutlined />} disabled={isSaving}>
                {chosen ? 'Choose another file' : 'Choose a file'}
                <input type="file" hidden name="file" accept=".csv,.tsv,.txt,text/csv" aria-label="Choose a file" onChange={choose} />
              </Button>
              {chosen && <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{chosen.file.name}</Typography>}
            </Box>
            {refused && <Alert severity="error">{refused}</Alert>}
            {!chosen && !refused && <BeforeTheFile list={list} limits={limits} emptyFile={emptyFile} />}
            {chosen && check.isPending && (
              <Box role="status">
                <Typography sx={{ mb: 1 }}>Checking the file. Nothing is saved yet.</Typography>
                <LinearProgress />
              </Box>
            )}
            {chosen && check.isError && (
              <Alert severity="error" action={check.error.status === 0 && <Button color="inherit" size="small" onClick={() => look(chosen, answers)}>Try again</Button>}>
                {check.error.message}
              </Alert>
            )}
            {changed && <Alert severity="error">{changed}</Alert>}
            {isSaving && (
              <Box role="status">
                <Typography sx={{ mb: 1 }}>Saving {lines(result?.fresh ?? 0)}. A long list takes some seconds. All of it is saved, or nothing.</Typography>
                <LinearProgress />
              </Box>
            )}
            {result && <CheckedFile result={result} isBusy={isSaving} onAnswer={answer} onSaveLeftOut={() => saveLeftOut(result.leftOutFile)} />}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, flexWrap: 'wrap', gap: 1 }}>
        {done ? (
          <Button variant="contained" onClick={onClose}>Close</Button>
        ) : (
          <>
            {result?.fresh > 0 && result.wrong > 0 && (
              <FormControlLabel
                sx={{ mr: 'auto' }}
                control={<Checkbox checked={leaveOut} disabled={isSaving} onChange={(event) => setLeaveOut(event.target.checked)} />}
                label={result.wrong === 1 ? 'Leave out the 1 wrong line' : `Leave out the ${number(result.wrong)} wrong lines`}
              />
            )}
            <Button color="inherit" onClick={onClose} disabled={isSaving}>Cancel</Button>
            {result?.fresh > 0 && <Button variant="contained" onClick={bringIn} disabled={!canSave} loading={isSaving}>Bring in {number(result.fresh)}</Button>}
          </>
        )}
      </DialogActions>
    </Dialog>
  )
}

export default BringInDialog
