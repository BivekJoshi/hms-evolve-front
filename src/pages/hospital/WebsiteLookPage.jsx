import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Link from '@mui/material/Link'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import ColorChoice from '../../components/website/ColorChoice.jsx'
import DesignThumb from '../../components/website/DesignThumb.jsx'
import LookPreview from '../../components/website/LookPreview.jsx'
import SaveBar from '../../components/website/SaveBar.jsx'
import { ROUTES } from '../../constants/routes.js'
import { ACCENT_COLORS, DESIGNS, MAIN_COLORS, THEME_MODES } from '../../constants/website.js'
import { useDraft } from '../../hooks/useDraft.js'
import { useHospitalTheme } from '../../hooks/useHospitalTheme.js'
import { useSaveLook, useWebsiteToEdit } from '../../hooks/useWebsite.js'
import { usedColor } from '../../theme/palette.js'
import { tokens } from '../../theme/tokens.js'

const toForm = ({ design, color, accent, themeMode }) => ({ design, color, accent, themeMode })

function Designs({ look, isDark, hasDoctors, onChoose }) {
  return (
    <Panel
      title="Design"
      note={hasDoctors ? 'Your words, doctors and pictures are the same in each. Change as often as you like.' : <>Your words and pictures are the same in each. Today’s doctors stand there once you <Link component={RouterLink} to={`${ROUTES.WEBSITE_FRONT}#shown`}>show them on the front page</Link>.</>}
    >
      <Box role="radiogroup" aria-label="Design" sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5 }}>
        {Object.entries(DESIGNS).map(([design, { label, text }]) => {
          const isOn = design === look.design
          return (
            <ButtonBase key={design} role="radio" aria-checked={isOn} onClick={() => onChoose(design)} sx={{ flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start', textAlign: 'left', overflow: 'hidden', borderRadius: 3, border: `1px solid ${isOn ? tokens.ward : tokens.line}`, ...(isOn && { boxShadow: `0 0 0 2px ${tokens.ward}` }), '&:hover': { borderColor: isOn ? tokens.ward : tokens.slate } }}>
              <DesignThumb design={design} colors={look} isDark={isDark} />
              <Box sx={{ p: 1.75, flex: 1, borderTop: `1px solid ${tokens.line}`, bgcolor: isOn ? tokens.wardTint : tokens.surface }}>
                <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
                <Typography variant="body2" color="textSecondary">{text}</Typography>
              </Box>
            </ButtonBase>
          )
        })}
      </Box>
    </Panel>
  )
}

function Editor({ website }) {
  const { values: look, hasChanges, change, reset } = useDraft(website, toForm)
  const save = useSaveLook()
  const { isDeviceDark } = useHospitalTheme()
  const isDark = look.themeMode === 'DARK' || (look.themeMode === 'SYSTEM' && isDeviceDark)
  const set = (name, value) => {
    save.reset()
    change(name, value)
  }
  const submit = (event) => {
    event.preventDefault()
    save.mutate(look, { onSuccess: (answer) => reset(answer.website) })
  }

  return (
    <Box component="form" noValidate onSubmit={submit}>
      <PageHeader title="Look" description="How your web page looks. Your colours are also where your staff sign in and work." />
      <Columns sideWidth="minmax(0, 1.15fr)" sideStays side={<LookPreview look={look} />}>
        <Designs look={look} isDark={isDark} hasDoctors={website.showDoctors} onChoose={(design) => set('design', design)} />
        <Panel title="Colours" note="Take them from your logo.">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 3 }}>
            <ColorChoice label="Main colour" value={look.color} colors={MAIN_COLORS} onChange={(color) => set('color', color)} note={usedColor(look.color) === look.color ? 'Buttons, links and large areas.' : 'Too pale to read: a darker shade of it is used on white.'} />
            <ColorChoice label="Second colour" value={look.accent} colors={ACCENT_COLORS} onChange={(color) => set('accent', color)} note="Marks what is now, and sets a tile or two off." />
          </Box>
        </Panel>
        <Panel title="Light or dark" note={look.design === 'NIGHT' ? 'For where your staff work: this design is always dark itself.' : 'On your page and where your staff work. Anyone can change it for themselves.'}>
          <ToggleButtonGroup exclusive value={look.themeMode} onChange={(event, mode) => mode && set('themeMode', mode)} aria-label="Light or dark">
            {Object.entries(THEME_MODES).map(([mode, { label }]) => <ToggleButton key={mode} value={mode} sx={{ px: 2, textTransform: 'none' }}>{label}</ToggleButton>)}
          </ToggleButtonGroup>
        </Panel>
      </Columns>
      <SaveBar
        hasChanges={hasChanges}
        save={save}
        onUndo={() => {
          save.reset()
          reset()
        }}
        label="Save look"
      />
    </Box>
  )
}

/** The ready-made design, the hospital's two colours, and light or dark, tried out beside it before they are saved. */
function WebsiteLookPage() {
  const { data, isPending, error } = useWebsiteToEdit()
  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  return <Editor website={data} />
}

export default WebsiteLookPage
