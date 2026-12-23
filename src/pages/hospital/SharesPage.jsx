import { Link as RouterLink, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import Figures from '../../components/common/Figures.jsx'
import Letterhead from '../../components/common/Letterhead.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import SharePeriod from '../../components/share/SharePeriod.jsx'
import { sharePath } from '../../constants/routes.js'
import { SHARE_KINDS } from '../../constants/share.js'
import { toSharePeriod } from '../../helper/share.js'
import { useShares, useSharesFile } from '../../hooks/useHr.js'
import { signedMoney } from '../../utils/format.js'
import { formatPaperPeriod, formatPeriod } from '../../utils/hospitalTime.js'

const Amount = ({ value, isStrong = false }) => <Typography sx={{ fontWeight: isStrong ? 700 : 400, color: value < 0 ? 'error.main' : undefined }}>{signedMoney(value)}</Typography>

/** What every doctor's share comes to, for some days or a payroll. */
function SharesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = toSharePeriod(searchParams)
  const query = useShares(params)
  const file = useSharesFile()
  const { data: shares, isPlaceholderData, error } = query

  const columns = [
    {
      label: 'Doctor',
      render: (row) => (
        <>
          <Link component={RouterLink} to={sharePath(row.id, params)} sx={{ fontWeight: 600 }}>{row.name}</Link>
          {!row.isActive && <Typography variant="body2" color="textSecondary">Account switched off</Typography>}
        </>
      ),
    },
    {
      label: 'Work',
      wide: true,
      render: (row) => (row.kinds.length ? row.kinds.map(({ kind, count, refunds, share }) => <Typography key={kind} variant="body2">{SHARE_KINDS[kind].label}: {count}{refunds > 0 && `, ${refunds} refunded`}, {signedMoney(share)}</Typography>) : <Typography variant="body2" color="textSecondary">Nothing on these days</Typography>),
    },
    { label: 'Came in', align: 'right', nowrap: true, wide: true, render: (row) => <Amount value={row.totals.cameIn} /> },
    { label: 'Share', align: 'right', nowrap: true, render: (row) => <Amount value={row.totals.share} isStrong /> },
    { label: 'Still open', align: 'right', nowrap: true, render: (row) => (row.totals.open === 0 ? '—' : <Amount value={row.totals.open} />) },
  ]

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <PageHeader title="Doctors’ shares" description="Their part of what patients paid for work they did themselves. It is paid with the payroll." />
      </Box>
      {shares && <Box sx={{ display: 'none', '@media print': { display: 'block' } }}><Letterhead hospital={shares.hospital} title={`Doctors’ shares of the fees, ${formatPaperPeriod(shares.from, shares.to)}${shares.run ? `, payroll ${shares.run.runNo}` : ''}`} /></Box>}
      <SharePeriod
        params={params}
        run={shares?.run}
        onChange={(next) => setSearchParams(next, { replace: true })}
        file={file}
        onDownload={() => file.mutate({ ...params, name: `shares-of-fees-${shares?.from}-to-${shares?.to}` })}
        canPrint={Boolean(shares) && !isPlaceholderData}
      />
      {shares && !error && (
        <Box sx={{ mb: 2.5 }}>
          <Figures
            items={[
              { label: 'Shares', value: signedMoney(shares.totals.share), note: formatPeriod(shares.from, shares.to) },
              { label: 'Came in for this work', value: signedMoney(shares.totals.cameIn), note: 'Before tax, less discounts' },
              { label: 'In a finished payroll', value: signedMoney(shares.totals.settled) },
              { label: 'Still open', value: signedMoney(shares.totals.open) },
            ]}
          />
        </Box>
      )}
      <Box sx={{ opacity: isPlaceholderData ? 0.5 : 1 }} aria-busy={isPlaceholderData}>
        <DataTable query={{ ...query, data: shares?.doctors }} columns={columns} empty="Nobody has a share of the fees. An admin sets it on a doctor’s staff page, beside the salary." />
      </Box>
    </>
  )
}

export default SharesPage
