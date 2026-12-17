import IconButton from '@mui/material/IconButton'
import ArrowDownwardOutlined from '@mui/icons-material/ArrowDownwardOutlined'
import ArrowUpwardOutlined from '@mui/icons-material/ArrowUpwardOutlined'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'

/** Up, down and away, for one of `rows`. `onChange` gets the list as it then is. `name` is what one is called. */
function MoveButtons({ rows, index, name, onChange, onRemove = () => onChange(rows.toSpliced(index, 1)) }) {
  const move = (by) => {
    const next = [...rows]
    const [row] = next.splice(index, 1)
    next.splice(index + by, 0, row)
    onChange(next)
  }
  return (
    <>
      <IconButton size="small" aria-label={`Move up: ${name}`} disabled={index === 0} onClick={() => move(-1)}><ArrowUpwardOutlined fontSize="small" /></IconButton>
      <IconButton size="small" aria-label={`Move down: ${name}`} disabled={index === rows.length - 1} onClick={() => move(1)}><ArrowDownwardOutlined fontSize="small" /></IconButton>
      <IconButton size="small" aria-label={`Delete: ${name}`} onClick={onRemove}><DeleteOutlined fontSize="small" /></IconButton>
    </>
  )
}

export default MoveButtons
