import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { ADD_BEDS_FIELDS, BED_COUNT_FIELD, BED_FIELDS, WARD_FIELDS } from '../../constants/admission.js'
import { admissionPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useAddBeds, useCreateWard, useUpdateBed, useUpdateWard, useWards } from '../../hooks/useWards.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

function Bed({ bed, isWardOpen, onEdit }) {
  const { patient } = bed
  const isOff = !bed.isActive || !isWardOpen
  return (
    <Box component="li" sx={{ border: `1px solid ${patient ? tokens.ward : tokens.line}`, borderRadius: 2, p: 1.5, minHeight: 84, bgcolor: patient ? tokens.wardTint : 'transparent', opacity: isOff ? 0.6 : 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 30 }}>
        <Typography variant="body2" color="text.secondary">Bed {bed.name}</Typography>
        {onEdit && (
          <IconButton size="small" onClick={onEdit} aria-label={`Edit bed ${bed.name}`}>
            <EditOutlined fontSize="inherit" />
          </IconButton>
        )}
      </Box>
      {patient && (
        <Link component={RouterLink} to={admissionPath(patient.admissionId)} color="inherit" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
          {patient.name}
        </Link>
      )}
      {patient?.isReady && <Typography variant="body2">Ready to go home</Typography>}
      {!patient && <Typography sx={{ color: isOff ? 'text.secondary' : 'primary.main', fontWeight: 600 }}>{isOff ? 'Not in use' : 'Free'}</Typography>}
    </Box>
  )
}

/** Every ward and who is in each bed. The admin sets them up here. */
function BedsPage() {
  const { can } = useAuth()
  const { data: wards, isPending, error } = useWards()
  const create = useCreateWard()
  const update = useUpdateWard()
  const add = useAddBeds()
  const updateBed = useUpdateBed()
  const switchWard = useUpdateWard()
  const [dialog, setDialog] = useState(null) // { name: 'ward' | 'beds' | 'bed', ward?, bed? } | null
  const canSetUp = can('ward:manage')
  const name = dialog?.name
  const ward = dialog?.ward
  const wardId = ward?.id
  const bed = dialog?.bed
  const bedId = bed?.id

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const close = () => setDialog(null)
  const open = (next) => {
    for (const mutation of [create, update, add, updateBed]) mutation.reset()
    setDialog(next)
  }

  return (
    <Box>
      <PageHeader
        title="Beds"
        action={
          canSetUp && (
            <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => open({ name: 'ward' })}>
              Add ward
            </Button>
          )
        }
      />
      {switchWard.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={switchWard.reset}>{switchWard.error.message}</Alert>}
      {wards.length === 0 && <Alert severity="info">{canSetUp ? 'No wards yet. Add the first one.' : 'No wards yet. An admin adds them.'}</Alert>}
      <Box sx={{ display: 'grid', gap: 2.5 }}>
        {wards.map((item) => {
          const inUse = item.beds.filter((entry) => entry.isActive && item.isActive)
          return (
            <Panel
              key={item.id}
              title={item.isActive ? item.name : `${item.name} (turned off)`}
              action={
                canSetUp && (
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <Button size="small" onClick={() => open({ name: 'ward', ward: item })} aria-label={`Edit ${item.name}`}>Edit</Button>
                    <Button size="small" onClick={() => open({ name: 'beds', ward: item })} aria-label={`Add beds to ${item.name}`}>Add beds</Button>
                    <Button
                      size="small"
                      color="inherit"
                      loading={switchWard.isPending && switchWard.variables?.id === item.id}
                      onClick={() => switchWard.mutate({ id: item.id, isActive: !item.isActive })}
                      aria-label={`${item.isActive ? 'Turn off' : 'Turn on'} ${item.name}`}
                    >
                      {item.isActive ? 'Turn off' : 'Turn on'}
                    </Button>
                  </Box>
                )
              }
            >
              <Typography color="text.secondary" sx={{ mb: 1.5 }}>
                {formatMoney(item.dailyPrice)} a day · {inUse.filter((entry) => !entry.patient).length} of {inUse.length} free
              </Typography>
              <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 1.25 }}>
                {item.beds.map((entry) => (
                  <Bed key={entry.id} bed={entry} isWardOpen={item.isActive} onEdit={canSetUp ? () => open({ name: 'bed', ward: item, bed: entry }) : undefined} />
                ))}
              </Box>
            </Panel>
          )
        })}
      </Box>

      {name === 'ward' && (
        <FormDialog
          title={ward ? `Edit ${ward.name}` : 'Add a ward'}
          fields={ward ? WARD_FIELDS : [...WARD_FIELDS, BED_COUNT_FIELD]}
          initialValues={ward}
          mutation={ward ? update : create}
          toPayload={(values) => (wardId ? { id: wardId, ...values } : values)}
          submitLabel={ward ? 'Save' : 'Add ward'}
          onClose={close}
          onSaved={close}
        />
      )}
      {name === 'beds' && (
        <FormDialog title={`Add beds to ${ward.name}`} fields={ADD_BEDS_FIELDS} mutation={add} toPayload={(values) => ({ id: wardId, ...values })} submitLabel="Add beds" onClose={close} onSaved={close} />
      )}
      {name === 'bed' && (
        <FormDialog
          title={`Bed ${bed.name}, ${ward.name}`}
          fields={BED_FIELDS}
          initialValues={bed}
          mutation={updateBed}
          toPayload={(values) => ({ id: bedId, ...values })}
          submitLabel="Save"
          onClose={close}
          onSaved={close}
          extraAction={
            <Button color="inherit" onClick={() => updateBed.mutate({ id: bedId, isActive: !bed.isActive }, { onSuccess: close })} disabled={updateBed.isPending}>
              {bed.isActive ? 'Not in use' : 'Use again'}
            </Button>
          }
        />
      )}
    </Box>
  )
}

export default BedsPage
