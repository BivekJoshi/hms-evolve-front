import Button from '@mui/material/Button'

/** The way on from a refusal that somebody may overrule: `labels` says what each code's button reads. */
function AnywayButton({ error, sendAgain, labels }) {
  const label = labels[error.code]
  return label ? <Button color="inherit" size="small" onClick={() => sendAgain({ anyway: [error.code] })}>{label}</Button> : null
}

export default AnywayButton
