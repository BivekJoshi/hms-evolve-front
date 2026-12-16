import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { paperUrl, photoUrl, woundPhotoUrl } from '../../api/records.js'
import { PAPER_KINDS, PHOTO_FIELDS, WOUND_KINDS } from '../../constants/record.js'
import { tokens } from '../../theme/tokens.js'
import { formatPastDay } from '../../utils/hospitalTime.js'

/** Every picture in the record, the latest first: of the patient, of wounds, and papers that are pictures. */
function picturesOf({ patient, health, papers }) {
  const wounds = health.wounds.flatMap((wound) =>
    wound.checks.filter((check) => check.hasPhoto).map((check) => ({ key: `wound-${check.id}`, at: check.createdAt, url: woundPhotoUrl(patient.id, wound.id, check.id), title: `${WOUND_KINDS[wound.kind]}, ${wound.place}`, by: check.checkedBy })),
  )
  const scans = papers
    .filter((paper) => paper.mimeType.startsWith('image/'))
    .map((paper) => ({ key: `paper-${paper.id}`, at: paper.day ?? paper.createdAt, url: paperUrl(patient.id, paper.id), title: paper.title, by: [paper.kind !== 'PHOTO' && PAPER_KINDS[paper.kind], paper.addedBy].filter(Boolean).join(', ') }))
  const face = patient.photoAt ? [{ key: 'patient', at: patient.photoAt, url: photoUrl(patient), title: patient.name, by: 'The photo at the top' }] : []
  return [...face, ...wounds, ...scans].toSorted((a, b) => Date.parse(b.at) - Date.parse(a.at))
}

/** A photo opens at its full size in a new tab. Added ones are kept with the papers, where they are taken off too. */
function PhotosSection({ record, ask }) {
  const pictures = picturesOf(record)
  const add = () => ask({ title: 'Add a photo', fields: PHOTO_FIELDS, change: (values) => ({ part: 'papers', values: { ...values, kind: 'PHOTO' } }), submitLabel: 'Add photo' })

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
        <Typography color="textSecondary">{pictures.length ? 'Photos of wounds are added with the wound.' : 'No photos yet.'}</Typography>
        <Button variant="contained" onClick={add} sx={{ flexShrink: 0 }}>Add a photo</Button>
      </Box>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))', gap: 2 }}>
        {pictures.map(({ key, at, url, title, by }) => (
          <Box component="li" key={key} sx={{ minWidth: 0 }}>
            <Link href={url} target="_blank" rel="noopener" color="inherit" underline="hover">
              <Box
                component="img"
                crossOrigin="use-credentials" // asks as our own page: the API refuses to be shown on others
                src={url}
                alt=""
                loading="lazy"
                sx={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: '8px', border: `1px solid ${tokens.line}`, bgcolor: tokens.wash }}
              />
              <Typography sx={{ mt: 0.75, fontWeight: 600, overflowWrap: 'anywhere' }}>{title}</Typography>
            </Link>
            <Typography variant="body2" color="textSecondary">{[formatPastDay(at), by].filter(Boolean).join(' · ')}</Typography>
          </Box>
        ))}
      </Box>
    </>
  )
}

export default PhotosSection
