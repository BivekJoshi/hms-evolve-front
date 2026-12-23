import { useState } from 'react'
import { useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import IconButton from '@mui/material/IconButton'
import Popover from '@mui/material/Popover'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined'
import { noticePath } from '../helper/noticePath.js'
import { useCalendar } from '../hooks/useCalendar.js'
import { useNotices, useReadNotices, useUnread } from '../hooks/useTeam.js'
import { tokens } from '../theme/tokens.js'
import { formatMoment } from '../utils/hospitalTime.js'

function Notice({ notice, onOpen }) {
  const calendar = useCalendar()
  const isNew = !notice.readAt
  return (
    <ButtonBase
      component="li"
      role="link"
      onClick={onOpen}
      sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-start', gap: 1.25, width: '100%', px: 2, py: 1.25, textAlign: 'left', borderTop: `1px solid ${tokens.lineSoft}`, '&:hover, &:focus-visible': { bgcolor: tokens.linen } }}
    >
      {/* Unread, like an occupied bed on the logo's board. */}
      <Box aria-hidden sx={{ width: 8, height: 8, mt: 0.9, flexShrink: 0, borderRadius: '2px', bgcolor: isNew ? (notice.isUrgent ? tokens.brick : tokens.ward) : 'transparent' }} />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: isNew ? 600 : 400, overflowWrap: 'anywhere' }}>{notice.isUrgent && isNew && 'Urgent: '}{notice.text}</Typography>
        <Typography variant="body2" color="textSecondary">{formatMoment(notice.createdAt, calendar)}</Typography>
      </Box>
    </ButtonBase>
  )
}

/** What the app has to tell this person, with the number still unread. Choosing one reads it and opens its page. */
function NoticeBell() {
  const navigate = useNavigate()
  const [anchorEl, setAnchorEl] = useState(null)
  const isOpen = Boolean(anchorEl)
  const { data: counts } = useUnread(true)
  const { data: notices, error } = useNotices(isOpen)
  const read = useReadNotices()
  const unread = counts?.unread ?? 0

  const openNotice = (notice) => {
    setAnchorEl(null)
    if (!notice.readAt) read.mutate({ id: notice.id })
    navigate(noticePath(notice))
  }

  return (
    <>
      <IconButton onClick={(event) => setAnchorEl(event.currentTarget)} aria-label={unread ? `Notices, ${unread} unread` : 'Notices'} aria-haspopup="dialog" sx={{ color: 'text.secondary' }}>
        <Badge badgeContent={unread} max={99} color={counts?.urgent ? 'error' : 'primary'}>
          <NotificationsNoneOutlined sx={{ fontSize: 22 }} />
        </Badge>
      </IconButton>
      <Popover
        open={isOpen}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 380, maxWidth: 'calc(100vw - 32px)', maxHeight: 520 } } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, minHeight: 52 }}>
          <Typography variant="h3" component="h2">Notices</Typography>
          {unread > 0 && <Button size="small" onClick={() => read.mutate({})} loading={read.isPending}>Mark all as read</Button>}
        </Box>
        {error && <Alert severity="error" sx={{ m: 2, mt: 0 }}>{error.message}</Alert>}
        {!notices && !error && <Box sx={{ px: 2, pb: 2 }}><Skeleton height={44} /><Skeleton height={44} /></Box>}
        {notices?.rows.length === 0 && <Typography color="textSecondary" sx={{ px: 2, pb: 2.5 }}>Nothing yet. Results, tasks and answers for you show up here.</Typography>}
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
          {notices?.rows.map((notice) => (
            <Notice key={notice.id} notice={notice} onOpen={() => openNotice(notice)} />
          ))}
        </Box>
      </Popover>
    </>
  )
}

export default NoticeBell
