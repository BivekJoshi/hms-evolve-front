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
import { ADD_BEDS_FIELDS, BED_COUNT_FIELD, BED_FIELDS, BED_LOOK, lookOf, WARD_FIELDS } from '../../constants/admission.js'
import { admissionPath, ROUTES } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useAddBeds, useCreateWard, useUpdateBed, useUpdateWard, useWards } from '../../hooks/useWards.js'
import { tokens, tones } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatShortDay } from '../../utils/hospitalTime.js'

/** Paper colour of a bed's card; its edge is the colour it has on the dashboard's board. */
const CARD_TINT = { taken: tokens.surface, ready: tones.warning.tint, free: tones.success.tint, dirty: tones.warning.tint, cleaning: tones.info.tint, off: tokens.wash }

function Bed({ bed, ward, onEdit }) {
  const { patient } = bed
  const look = lookOf(bed, ward)
  const { label, border, text } = BED_LOOK[look]
  return (
    <Box
      component="li"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: 78,
        pl: 1.75,
        pr: 1,
        py: 1,
        border: `1px solid ${look === 'free' ? tones.success.tint : tokens.line}`,
        borderRadius: 2,
        bgcolor: CARD_TINT[look],
        '&::before': { content: '""', position: 'absolute', inset: '0 auto 0 0', width: 4, bgcolor: border },
        // Where there is a pointer, editing waits until it is over the bed.
        '@media (hover: hover)': {
          '& .hms-bed-edit': { opacity: 0, transition: 'opacity 120ms ease' },
          '&:hover .hms-bed-edit, & .hms-bed-edit:focus-visible': { opacity: 1 },
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 28 }}>
        <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, color: 'text.secondary' }}>Bed {bed.name}</Typography>
        {onEdit && (
          <IconButton className="hms-bed-edit" size="small" onClick={onEdit} aria-label={`Edit bed ${bed.name}`}>
            <EditOutlined sx={{ fontSize: 16 }} />
          </IconButton>
        )}
      </Box>
      {patient ? (
        <Link component={RouterLink} to={admissionPath(patient.admissionId)} color="textPrimary" underline="hover" sx={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.35, overflowWrap: 'anywhere' }}>
          {patient.name}
        </Link>
      ) : bed.cleaning !== 'READY' && look !== 'off' ? (
        <Link component={RouterLink} to={ROUTES.CLEANING} underline="hover" sx={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.35, color: text }}>{label}</Link>
      ) : (
        <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.35, color: text }}>{label}</Typography>
      )}
      {look === 'ready' && <Typography sx={{ mt: 0.25, fontSize: '0.78125rem', fontWeight: 500, color: tones.warning.ink }}>{label}</Typography>}
      {look === 'taken' && patient.homeOn && <Typography sx={{ mt: 0.25, fontSize: '0.78125rem', color: 'text.secondary' }}>Until about {formatShortDay(patient.homeOn)}</Typography>}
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
          const free = inUse.filter((entry) => !entry.patient)
          const toClean = free.filter((entry) => entry.cleaning !== 'READY').length
          return (
            <Panel
              key={item.id}
              title={item.isActive ? item.name : `${item.name} (turned off)`}
              note={`${free.length} of ${inUse.length} free${toClean ? `, ${toClean} not clean yet` : ''} · ${formatMoney(item.dailyPrice)} a day`}
              action={
                canSetUp && (
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'flex-end', mr: -1.5 }}>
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
              <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(148px, 1fr))', gap: 1 }}>
                {item.beds.map((entry) => (
                  <Bed key={entry.id} bed={entry} ward={item} onEdit={canSetUp ? () => open({ name: 'bed', ward: item, bed: entry }) : undefined} />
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
