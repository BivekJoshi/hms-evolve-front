import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import MoreVertOutlined from '@mui/icons-material/MoreVertOutlined'

/** What can be done with a task: take it, or say it is done; the rest is in a menu. `forms` is useTaskForms(). */
function TaskActions({ task, forms }) {
  const [anchorEl, setAnchorEl] = useState(null)
  if (!task.canTake && !task.canClose) return null
  const run = (action) => () => {
    setAnchorEl(null)
    action()
  }
  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 0.5 }}>
      {task.canTake && <Button size="small" variant="contained" onClick={() => forms.take(task)} loading={forms.change.isPending}>Take it</Button>}
      {!task.canTake && task.canClose && <Button size="small" variant="outlined" onClick={() => forms.close(task, 'DONE')}>Done</Button>}
      {task.canClose && (
        <>
          <IconButton size="small" aria-label={`More for ${task.title}`} aria-haspopup="true" onClick={(event) => setAnchorEl(event.currentTarget)}>
            <MoreVertOutlined fontSize="small" />
          </IconButton>
          <Menu open={Boolean(anchorEl)} anchorEl={anchorEl} onClose={() => setAnchorEl(null)}>
            {task.canTake && <MenuItem onClick={run(() => forms.close(task, 'DONE'))}>Done</MenuItem>}
            <MenuItem onClick={run(() => forms.pass(task))}>Pass on</MenuItem>
            <MenuItem onClick={run(() => forms.close(task, 'CANCELLED'))}>Close without doing it</MenuItem>
          </Menu>
        </>
      )}
    </Box>
  )
}

export default TaskActions
