import { useState } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { BROKEN_FIELDS, DUE_STATE, EQUIPMENT_FIELDS, EQUIPMENT_LISTS, EQUIPMENT_STATUS, equipmentPayload } from '../../constants/equipment.js'
import { equipmentPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useEquipmentList, useReportBroken, useSaveEquipment } from '../../hooks/useEquipment.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatDay } from '../../utils/hospitalTime.js'

const EMPTY = {
  IN_USE: 'Nothing in the register yet.',
  DUE: 'No service or calibration is due within a month.',
  BROKEN: 'Nothing is broken.',
  RETIRED: 'Nothing was taken out of use.',
}

/** The hospital's machines and instruments. Anyone who works with them may say that one is broken. */
function EquipmentListPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const asked = searchParams.get('list')
  const tab = Object.hasOwn(EQUIPMENT_LISTS, asked ?? '') ? asked : 'IN_USE'
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebouncedValue(text.trim())
  const query = useEquipmentList({ list: tab, page, ...(search && { search }) })
  const dialogs = useFormDialog({ save: useSaveEquipment(), broken: useReportBroken() })
  const list = query.data?.list ?? tab
  const counts = query.data?.counts ?? {}

  const reportBroken = (row) => {
    const requestKey = newRequestKey()
    dialogs.open('broken', { title: `${row.name} is broken`, text: 'The admin gets a notice.', fields: BROKEN_FIELDS, toPayload: (values) => ({ id: row.id, requestKey, ...values }), submitLabel: 'Report' })
  }

  const columns = [
    {
      label: 'Equipment',
      render: (row) => (
        <>
          <Link component={RouterLink} to={equipmentPath(row.id)} sx={{ fontWeight: 600 }}>{row.name}</Link>
          <Typography variant="body2" color="textSecondary">{[row.maker, row.model].filter(Boolean).join(' ')}</Typography>
          {/* On a phone the place has no column of its own. */}
          <Typography variant="body2" sx={{ display: { sm: 'none' } }}>{row.place}</Typography>
        </>
      ),
    },
    { label: 'Where', wide: true, render: (row) => row.place ?? '—' },
    { label: 'Serial number', wide: true, render: (row) => row.serialNo ?? '—' },
    ...(list === 'RETIRED'
      ? []
      : [
          {
            label: 'Next due',
            wide: true,
            render: (row) =>
              row.dueOn ? (
                <>
                  <Typography noWrap>{formatDay(row.dueOn)}</Typography>
                  <Typography variant="body2" color="textSecondary">{row.dueOn === row.nextServiceOn ? 'Service' : 'Calibration'}</Typography>
                </>
              ) : (
                '—'
              ),
          },
          {
            label: 'Status',
            render: (row) => (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {row.status === 'BROKEN' && <StatusChip status="BROKEN" meta={EQUIPMENT_STATUS} />}
                {row.state !== 'OK' && <StatusChip status={row.state} meta={DUE_STATE} />}
                {row.status === 'IN_USE' && row.state === 'OK' && <StatusChip status="IN_USE" meta={EQUIPMENT_STATUS} />}
              </Box>
            ),
          },
          {
            label: 'Actions',
            align: 'right',
            nowrap: true,
            render: (row) => row.status === 'IN_USE' && <Button size="small" color="inherit" onClick={() => reportBroken(row)}>It’s broken</Button>,
          },
        ]),
  ]

  return (
    <Box>
      <PageHeader
        title="Equipment"
        description="Machines and instruments, and when each is due for a service or a calibration."
        action={
          can('equipment:manage') && (
            <Button
              variant="contained"
              size="large"
              startIcon={<AddOutlined />}
              onClick={() => dialogs.open('save', { title: 'Add to the register', fields: EQUIPMENT_FIELDS, toPayload: equipmentPayload, submitLabel: 'Add', onSaved: ({ equipment }) => navigate(equipmentPath(equipment.id)) })}
            >
              Add equipment
            </Button>
          )
        }
      />
      <Tabs
        value={tab}
        onChange={(event, next) => {
          setSearchParams(next === 'IN_USE' ? {} : { list: next }, { replace: true })
          setPage(1)
        }}
        variant="scrollable"
        sx={{ mb: 2.5 }}
      >
        {Object.entries(EQUIPMENT_LISTS).map(([key, label]) => (
          <Tab key={key} value={key} label={counts[key] ? `${label} (${counts[key]})` : label} />
        ))}
      </Tabs>
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'Nothing matches this search.' : EMPTY[list]}
        onPageChange={setPage}
        toolbar={
          <TextField
            label="Search"
            placeholder="Name, maker, serial number or place"
            size="small"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setPage(1)
            }}
            sx={{ m: 2, width: 360, maxWidth: 'calc(100% - 32px)' }}
          />
        }
      />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default EquipmentListPage
