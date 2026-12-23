import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import VolumeUpOutlined from '@mui/icons-material/VolumeUpOutlined'
import { useBoard } from '../hooks/useQueue.js'
import { fonts, tokens } from '../theme/tokens.js'
import { formatDay, formatTime } from '../utils/hospitalTime.js'

const JUST_CALLED_MS = 20 * 1000

/** Two soft tones. Browsers allow sound only after someone has pressed a button on the page. */
function chime(audio) {
  for (const [delay, frequency] of [[0, 660], [0.35, 880]]) {
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    const start = audio.currentTime + delay
    tone.frequency.value = frequency
    volume.gain.setValueAtTime(0.0001, start)
    volume.gain.exponentialRampToValueAtTime(0.35, start + 0.03)
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.6)
    tone.connect(volume).connect(audio.destination)
    tone.start(start)
    tone.stop(start + 0.65)
  }
}

function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  return now
}

/** The newest call on the board. Sounds the chime when it changes, once sound is on. */
function useChime(rooms) {
  const audio = useRef(null)
  const heard = useRef(null)
  const [isOn, setIsOn] = useState(false)
  const latest = rooms.reduce((newest, { calledAt }) => (calledAt > newest ? calledAt : newest), '')

  useEffect(() => {
    if (heard.current !== null && latest > heard.current && audio.current) chime(audio.current)
    if (latest) heard.current = latest
    else heard.current ??= ''
  }, [latest])

  const turnOn = () => {
    audio.current = new AudioContext()
    chime(audio.current)
    setIsOn(true)
  }
  return { isOn, turnOn }
}

const dim = 'rgba(255, 255, 255, 0.72)'

function Room({ room, isNew }) {
  const { token, next, more } = room
  return (
    <Box
      component="li"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        p: 'clamp(16px, 2vw, 36px)',
        borderRadius: 2,
        color: isNew ? tokens.onAmber : '#fff',
        bgcolor: isNew ? '#FFD56B' : 'rgba(255, 255, 255, 0.08)',
        transition: 'background-color 400ms, color 400ms',
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      }}
    >
      <Typography component="h2" sx={{ fontWeight: 700, fontSize: 'clamp(1.25rem, 2.2vw, 2.75rem)', lineHeight: 1.2, overflowWrap: 'anywhere' }}>
        {room.room}
      </Typography>
      <Typography sx={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 'clamp(4.5rem, 12vw, 14rem)', lineHeight: 1, my: 'auto', py: 1.5, fontVariantNumeric: 'tabular-nums' }}>
        {token ?? '–'}
      </Typography>
      <Typography sx={{ fontSize: 'clamp(1rem, 1.5vw, 1.9rem)', color: isNew ? tokens.onAmber : dim }}>
        {next.length > 0 ? `Next: ${next.join(', ')}${more ? ` and ${more} more` : ''}` : 'Nobody else is waiting'}
      </Typography>
    </Box>
  )
}

/** The screen on the waiting-room wall: which token goes to which room. Anyone can see it, so it never names anybody. */
function WaitingRoomScreen() {
  const { boardCode } = useParams()
  const { data: board, error, isPending } = useBoard(boardCode)
  const now = useNow()
  const { isOn, turnOn } = useChime(board?.rooms ?? [])
  const isGone = error?.status === 404

  return (
    <Box component="main" sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', gap: 'clamp(16px, 2vw, 32px)', p: 'clamp(16px, 2.5vw, 48px)', bgcolor: tokens.panel, color: tokens.onPanel }}>
      <Box component="header" sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Typography component="h1" sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 'clamp(1.5rem, 2.6vw, 3.25rem)', lineHeight: 1.15 }}>
          {board?.hospital ?? 'Waiting room'}
        </Typography>
        <Typography sx={{ fontSize: 'clamp(1.1rem, 2vw, 2.5rem)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
          <Box component="span" sx={{ color: dim, fontWeight: 400, mr: 2 }}>{formatDay(now, 'AD')}</Box>
          {formatTime(now)}
        </Typography>
      </Box>

      {isGone && <Typography sx={{ fontSize: '1.5rem', m: 'auto' }}>{error.message}</Typography>}
      {!isGone && !isPending && !board?.rooms.length && <Typography sx={{ fontSize: 'clamp(1.5rem, 3vw, 3.5rem)', m: 'auto' }}>Nobody is waiting.</Typography>}
      {!isGone && board?.rooms.length > 0 && (
        <Box component="ul" aria-live="polite" sx={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, max(280px, 28vw)), 1fr))', gap: 'clamp(12px, 1.5vw, 24px)', listStyle: 'none', m: 0, p: 0 }}>
          {board.rooms.map((room) => (
            <Room key={room.id} room={room} isNew={Boolean(room.calledAt) && now - new Date(room.calledAt) < JUST_CALLED_MS} />
          ))}
        </Box>
      )}

      <Box component="footer" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, minHeight: 40 }}>
        <Typography sx={{ fontSize: 'clamp(0.95rem, 1.3vw, 1.6rem)', color: dim }}>
          {error && !isGone ? 'No connection. These numbers may be old.' : 'Please go to the room when your token number shows.'}
        </Typography>
        {!isOn && !isGone && (
          <Button variant="outlined" startIcon={<VolumeUpOutlined />} onClick={turnOn} sx={{ color: '#fff', bgcolor: 'transparent', borderColor: 'rgba(255, 255, 255, 0.5)', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.12)', borderColor: '#fff' } }}>
            Turn on sound
          </Button>
        )}
      </Box>
    </Box>
  )
}

export default WaitingRoomScreen
