import { useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import DownloadOutlined from '@mui/icons-material/DownloadOutlined'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import FigureTable from '../../components/figures/FigureTable.jsx'
import FiguresSheet from '../../components/figures/FiguresSheet.jsx'
import MonthPicker from '../../components/figures/MonthPicker.jsx'
import { FIGURE_PARTS } from '../../constants/figures.js'
import { monthOfDay, readMonth } from '../../helper/figuresMonth.js'
import { useFigures, useFiguresFile, useFiguresPaper } from '../../hooks/useFigures.js'
import { usePaper } from '../../hooks/usePaper.js'
import { formatPeriod, hospitalDay } from '../../utils/hospitalTime.js'

const RUNNING = { RUNNING: { label: 'Not over yet', color: 'warning' } }

/** The tables of one part. Narrow ones stand in pairs where there is room; one that is left over takes the row. */
function PartTables({ section }) {
  const isWide = (table) => table.columns.length > 4
  const narrow = section.tables.filter((table) => !isWide(table))
  const alone = narrow.length % 2 ? narrow.at(-1) : null
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, alignItems: 'start' }}>
      {section.tables.map((table, index) => (
        <Box key={`${section.key} ${index}`} sx={{ minWidth: 0, ...((isWide(table) || table === alone) && { gridColumn: '1 / -1' }) }}>
          <FigureTable table={{ ...table, title: table.title ?? section.title }} />
        </Box>
      ))}
    </Box>
  )
}

/** The hospital's figures of one whole month. The address keeps the month and the part, so it can be shared or reopened. */
function MonthlyFiguresPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const today = hospitalDay()
  // What stands in the address goes to the backend as it is: it says what is wrong with it.
  const calendar = searchParams.get('calendar') ?? 'BS'
  const pickedCalendar = calendar === 'AD' ? 'AD' : 'BS'
  const month = searchParams.get('month') ?? monthOfDay(today, pickedCalendar)
  const asked = searchParams.get('part')
  const part = Object.hasOwn(FIGURE_PARTS, asked ?? '') ? asked : 'outpatients'
  const change = (next) => setSearchParams({ calendar, month, part, ...next }, { replace: true })

  const { data, isPending, error, isPlaceholderData } = useFigures({ calendar, month })
  const { paper, print } = usePaper()
  const forPaper = useFiguresPaper()
  const file = useFiguresFile()
  const shown = error ? null : data
  const isReady = Boolean(shown) && !isPlaceholderData
  const refused = forPaper.error ?? file.error
  const paperKey = `${calendar} ${month}`
  const hasPaper = paper?.key === paperKey
  const section = shown?.sections.find(({ key }) => key === part)

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <PageHeader
          title="Monthly figures"
          status={isReady && shown.month.isRunning && <StatusChip status="RUNNING" meta={RUNNING} />}
          description="What the hospital did in one month, to copy into its monthly report. Nothing is sent from here."
          action={
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              <Button
                variant="outlined"
                color="inherit"
                size="large"
                startIcon={<DownloadOutlined />}
                disabled={!isReady}
                loading={file.isPending}
                onClick={() => file.mutate({ params: { calendar, month }, from: shown?.month.from, to: shown?.month.to })}
              >
                Download for Excel
              </Button>
              <Button
                variant="contained"
                size="large"
                startIcon={<PrintOutlined />}
                disabled={!isReady}
                loading={forPaper.isPending}
                onClick={() => forPaper.mutate({ calendar, month }, { onSuccess: (figures) => print(<FiguresSheet key={paperKey} figures={figures} />) })}
              >
                Print
              </Button>
            </Box>
          }
        />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 2, rowGap: 1, mb: 2 }}>
          <MonthPicker calendar={pickedCalendar} month={readMonth(month) ? month : monthOfDay(today, pickedCalendar)} today={today} onChange={change} />
          {isReady && <Typography color="textSecondary">{formatPeriod(shown.month.from, shown.month.to, calendar === 'BS' ? 'AD' : 'BS')}</Typography>}
        </Box>
        {refused && <Alert severity="error" sx={{ mb: 2 }} onClose={() => { forPaper.reset(); file.reset() }}>{refused.message}</Alert>}
        {isPending && <PageLoader />}
        {error && <Alert severity="error">{error.message}</Alert>}
        {shown && (
          <Box sx={{ opacity: isPlaceholderData ? 0.5 : 1 }} aria-busy={isPlaceholderData}>
            {shown.remarks.length > 0 && <Alert severity="info" sx={{ mb: 2 }}>{shown.remarks.map((remark) => <div key={remark}>{remark}</div>)}</Alert>}
            <Tabs value={part} onChange={(event, next) => change({ part: next })} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 2.5 }}>
              {Object.entries(FIGURE_PARTS).map(([key, label]) => <Tab key={key} value={key} label={label} />)}
            </Tabs>
            {section && <PartTables section={section} />}
            <Box sx={{ display: 'grid', gap: 1, mt: 2.5 }}>
              {[...shown.notes, shown.byHand].map((line) => <Typography key={line} variant="body2" color="textSecondary">{line}</Typography>)}
            </Box>
          </Box>
        )}
      </Box>
      {/* Printed past the button, the audit log would not know of it. */}
      {hasPaper ? paper : <Box sx={{ display: 'none', '@media print': { display: 'block' } }}>Use the Print button on the page to print the monthly figures.</Box>}
    </>
  )
}

export default MonthlyFiguresPage
