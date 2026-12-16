import { useState } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import AdmitDialog from '../../components/admission/AdmitDialog.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { ADMISSION_LISTS, ADMISSION_STATUS, BED_URGENCY, describeBed, statusOf, STAY_OUTCOMES } from '../../constants/admission.js'
import { admissionPath } from '../../constants/routes.js'
import { useAdmissions } from '../../hooks/useAdmissions.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay } from '../../utils/hospitalTime.js'

const EMPTY = {
  ADMITTED: 'Nobody is admitted.',
  REQUESTED: 'Nobody is waiting for a bed.',
  READY: 'Nobody is ready to go home.',
  DISCHARGED: 'Nobody has been discharged yet.',
}

/** Everyone staying in the hospital, waiting for a bed, or gone home. */
function AdmissionsPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [text, setText] = useState('')
  const [admitting, setAdmitting] = useState(null) // { request } | null; request undefined = someone new
  const search = useDebouncedValue(text.trim())
  const status = Object.hasOwn(ADMISSION_LISTS, searchParams.get('status') ?? '') ? searchParams.get('status') : 'ADMITTED'
  const page = Number(searchParams.get('page')) || 1
  const query = useAdmissions({ page, status, ...(search && { search }) })
  const counts = query.data?.counts ?? {}
  const setFilter = (change) => setSearchParams({ status, page: '1', ...change }, { replace: true })

  const seesMoney = can('admission:account')
  const canManage = can('admission:manage')
  // Nurses and pharmacists work with whoever is here now.
  const lists = Object.entries(ADMISSION_LISTS).filter(([key]) => seesMoney || can('consultation:write') || key === 'ADMITTED' || key === 'READY')
  const isWaiting = status === 'REQUESTED'

  const columns = [
    {
      label: 'Patient',
      render: (row) => (
        <>
          <Typography sx={{ fontWeight: 600 }}>{row.patient.name}</Typography>
          <Typography variant="body2" color="textSecondary">No. {row.patient.patientNo}</Typography>
        </>
      ),
    },
    ...(isWaiting ? [
          { label: 'How soon', render: (row) => <StatusChip status={row.urgency} meta={BED_URGENCY} /> },
          { label: 'Note', render: (row) => [row.expectedDays && `About ${row.expectedDays === 1 ? 'one day' : `${row.expectedDays} days`}`, row.note].filter(Boolean).join('. ') || '—' },
        ] : [{ label: 'Bed', render: (row) => (row.bed ? describeBed(row.bed) : '—') }]),
    { label: 'Doctor', render: (row) => row.doctor.name },
    { label: isWaiting ? 'Asked' : 'Admitted', nowrap: true, render: (row) => formatDay(row.admittedAt ?? row.createdAt) },
    ...(status === 'ADMITTED' ? [{ label: 'Goes home', nowrap: true, render: (row) => (row.homeOn ? formatDay(row.homeOn) : '—') }] : []),
    ...(status === 'DISCHARGED'
      ? [{ label: 'Discharged', nowrap: true, render: (row) => <>{formatDay(row.dischargedAt)}{row.outcome && row.outcome !== 'HOME' && <Typography variant="body2" color="textSecondary">{STAY_OUTCOMES[row.outcome]}</Typography>}</> }]
      : []),
    ...(seesMoney && !isWaiting
      ? [
          {
            label: 'Bill',
            align: 'right',
            nowrap: true,
            render: (row) => {
              const held = row.deposit.TREATMENT + row.deposit.MEDICINE
              const isOpen = !row.paidBill
              return (
                <>
                  <Typography sx={{ fontWeight: 600 }}>{formatMoney(row.paidBill?.total ?? row.total)}</Typography>
                  {isOpen && (
                    <Typography variant="body2" color={held < row.total ? 'error' : 'textSecondary'}>
                      Deposit {formatMoney(held)}
                    </Typography>
                  )}
                </>
              )
            },
          },
        ]
      : []),
    { label: 'Status', render: (row) => <StatusChip status={statusOf(row)} meta={ADMISSION_STATUS} /> },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) =>
        isWaiting && canManage ? (
          <Box sx={{ display: 'inline-flex', gap: 1 }}>
            <Button size="small" variant="contained" onClick={() => setAdmitting({ request: row })}>
              Give a bed
            </Button>
            <Button size="small" variant="outlined" component={RouterLink} to={admissionPath(row.id)}>
              Open
            </Button>
          </Box>
        ) : (
          <Button size="small" variant="outlined" component={RouterLink} to={admissionPath(row.id)}>
            Open
          </Button>
        ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Admissions"
        action={
          canManage && (
            <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => setAdmitting({})}>
              Admit a patient
            </Button>
          )
        }
      />
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'Nobody here matches this search.' : EMPTY[status]}
        onPageChange={(next) => setFilter({ page: String(next) })}
        toolbar={
          <>
            <TextField
              label="Search"
              placeholder="Name, phone or number"
              size="small"
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                if (page > 1) setFilter({ page: '1' })
              }}
              sx={{ m: 2, width: 300, maxWidth: 'calc(100% - 32px)' }}
            />
            <Tabs value={status} onChange={(event, next) => setFilter({ status: next })} variant="scrollable" allowScrollButtonsMobile sx={{ px: 1 }}>
              {lists.map(([key, label]) => (
                <Tab key={key} value={key} label={`${label} (${counts[key] ?? 0})`} />
              ))}
            </Tabs>
          </>
        }
      />
      {admitting && <AdmitDialog request={admitting.request} onClose={() => setAdmitting(null)} onSaved={({ admission }) => navigate(admissionPath(admission.id))} />}
    </Box>
  )
}

export default AdmissionsPage
