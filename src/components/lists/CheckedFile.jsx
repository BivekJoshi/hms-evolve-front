import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormLabel from '@mui/material/FormLabel'
import Paper from '@mui/material/Paper'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { Figure } from '../common/Figures.jsx'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

const FIRST = 50
const number = (count) => count.toLocaleString('en')

function Question({ question, isBusy, onAnswer }) {
  const id = `question-${question.key}`
  return (
    <Paper variant="outlined" sx={{ p: 2, borderColor: question.value ? tokens.line : 'warning.main' }}>
      <FormControl disabled={isBusy}>
        <FormLabel id={id} sx={{ color: 'text.primary', '&.Mui-focused': { color: 'text.primary' } }}>{question.text}</FormLabel>
        <RadioGroup aria-labelledby={id} name={question.key} value={question.value ?? ''} onChange={(event) => onAnswer(question.key, event.target.value)}>
          {question.options.map((option) => <FormControlLabel key={option.value} value={option.value} control={<Radio />} label={option.label} />)}
        </RadioGroup>
      </FormControl>
    </Paper>
  )
}

/** Lines of the file and what is said about each, the first of them until all are asked for. */
function LineNotes({ title, action, notes }) {
  const [isAll, setIsAll] = useState(false)
  const shown = isAll ? notes : notes.slice(0, FIRST)
  return (
    <Box component="section">
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
        <Typography variant="h3" sx={{ flex: '1 1 200px' }}>{title}</Typography>
        {action}
      </Box>
      <Paper variant="outlined" component="ul" sx={{ m: 0, p: 0, listStyle: 'none', borderColor: tokens.line, maxHeight: 360, overflow: 'auto' }}>
        {shown.map(({ line, column, message }, index) => (
          <Box
            component="li"
            key={`${line} ${column} ${index}`}
            sx={{ display: 'grid', gridTemplateColumns: { xs: 'auto minmax(0, 1fr)', sm: column ? '90px 190px minmax(0, 1fr)' : '90px minmax(0, 1fr)' }, columnGap: 1.5, px: 2, py: 1, '& + &': { borderTop: `1px solid ${tokens.line}` } }}
          >
            <Typography variant="body2" color="textSecondary">Line {number(line)}</Typography>
            {column && <Typography variant="body2" sx={{ fontWeight: 600 }}>{column}</Typography>}
            <Typography variant="body2" sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' }, overflowWrap: 'anywhere' }}>{message}</Typography>
          </Box>
        ))}
      </Paper>
      {notes.length > shown.length && <Button sx={{ mt: 1 }} onClick={() => setIsAll(true)}>Show all {number(notes.length)}</Button>}
    </Box>
  )
}

function Preview({ preview }) {
  return (
    <Box component="section">
      <Typography variant="h3" sx={{ mb: 1 }}>{preview.rows.length === 1 ? 'The first new line, as it will be saved' : `The first ${preview.rows.length} new lines, as they will be saved`}</Typography>
      <TableContainer component={Paper} variant="outlined" sx={{ borderColor: tokens.line }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Line</TableCell>
              {preview.columns.map((column) => <TableCell key={column} sx={{ whiteSpace: 'nowrap' }}>{column}</TableCell>)}
            </TableRow>
          </TableHead>
          <TableBody>
            {preview.rows.map((row) => (
              <TableRow key={row.line}>
                <TableCell>{row.line}</TableCell>
                {row.cells.map((cell, index) => <TableCell key={preview.columns[index]} sx={cell.length > 20 ? { minWidth: 200 } : { whiteSpace: 'nowrap' }}>{cell || '—'}</TableCell>)}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}

/** What the check found in a file: questions first, then how many lines are right, there already or wrong. */
function CheckedFile({ result, isBusy, onAnswer, onSaveLeftOut }) {
  const [showsThere, setShowsThere] = useState(false)
  const { questions, isOpen, ignored, headingsOn } = result
  const problems = result.problems ?? []
  const thereLines = result.thereLines ?? []
  const makes = (result.makes ?? []).map(({ count, label, worth }) => `${number(count)} ${label}${worth ? ` worth ${formatMoney(worth)}` : ''}`)
  const wrongShown = new Set(problems.map(({ line }) => line)).size

  return (
    <>
      {isOpen && <Alert severity="warning">Answer this first. The file alone doesn’t say it.</Alert>}
      {questions.map((question) => <Question key={question.key} question={question} isBusy={isBusy} onAnswer={onAnswer} />)}
      {(ignored.length > 0 || headingsOn > 1) && (
        <Alert severity="info">
          {headingsOn > 1 && `The names of the columns are on line ${headingsOn}; what stands above is left out. `}
          {ignored.length > 0 && `Not read, because the app doesn’t know ${ignored.length === 1 ? 'this column' : 'these columns'}: ${ignored.join(', ')}.`}
        </Alert>
      )}
      {!isOpen && (
        <>
          <Paper variant="outlined" sx={{ display: 'flex', flexWrap: 'wrap', gap: '1px', bgcolor: tokens.line, borderColor: tokens.line, overflow: 'hidden' }}>
            <Figure label="New" value={number(result.fresh)} note={makes.join(', ')} />
            <Figure label="There already" value={number(result.there)} note={result.there > 0 && 'left as they are'} />
            <Figure label="Wrong" value={number(result.wrong)} note={result.wrong > 0 && 'see below'} />
          </Paper>
          {result.fresh === 0 && <Alert severity="info">{result.wrong > 0 ? 'No line can be brought in as it is.' : 'Everything in this file is there already.'}</Alert>}
          {problems.length > 0 && (
            <LineNotes
              title="What is wrong"
              notes={problems}
              action={result.leftOutFile && <Button variant="outlined" color="inherit" onClick={onSaveLeftOut}>Get the wrong lines as a file</Button>}
            />
          )}
          {wrongShown < result.wrong && <Typography color="textSecondary">These are the first {number(wrongShown)} wrong lines. The file has all of them.</Typography>}
          {preview(result) && <Preview preview={result.preview} />}
          {thereLines.length > 0 && !showsThere && (
            <Box>
              <Button color="inherit" variant="outlined" onClick={() => setShowsThere(true)}>Show which lines are there already</Button>
            </Box>
          )}
          {showsThere && thereLines.length > 0 && <LineNotes title="There already" notes={thereLines} />}
          {result.there > thereLines.length && showsThere && <Typography color="textSecondary">These are the first {number(thereLines.length)}.</Typography>}
        </>
      )}
    </>
  )
}

const preview = (result) => result.preview?.rows.length > 0

export default CheckedFile
