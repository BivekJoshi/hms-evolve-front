import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useSiteView } from '../../hooks/useSiteView.js'

const FIRST = 12

/** The departments, and the doctors with their week. A department shows only its own doctors; one without any is still named. */
function SiteDoctors({ departments, doctors }) {
  const { design: { Doctor, doctors: listSx } } = useSiteView()
  const [department, setDepartment] = useState(null)
  const [isAll, setIsAll] = useState(false)
  const staffed = departments.filter((name) => doctors.some((doctor) => doctor.department === name))
  const others = departments.filter((name) => !staffed.includes(name))
  const chosen = department ? doctors.filter((doctor) => doctor.department === department) : doctors
  const shown = isAll ? chosen : chosen.slice(0, FIRST)

  return (
    <>
      {staffed.length > 1 && (
        <Box role="group" aria-label="Department" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 4 }}>
          {[null, ...staffed].map((name) => {
            const isOn = name === department
            return (
              <Button key={name ?? 'all'} variant={isOn ? 'contained' : 'outlined'} aria-pressed={isOn} onClick={() => setDepartment(name)} sx={{ borderRadius: '99px' }}>
                {name ?? 'All'}
              </Button>
            )
          })}
        </Box>
      )}
      {doctors.length > 0 && (
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }, columnGap: 4, rowGap: 4.5, ...listSx }}>
          {shown.map((doctor, index) => <Doctor key={`${index}-${doctor.name}`} doctor={doctor} />)}
        </Box>
      )}
      {shown.length < chosen.length && <Button variant="outlined" size="large" onClick={() => setIsAll(true)} sx={{ mt: 4 }}>Show all {chosen.length} doctors</Button>}
      {others.length > 0 && (
        <Typography sx={{ mt: doctors.length > 0 ? 5 : 0, maxWidth: 760 }}>
          {doctors.length > 0 && <b>We also have: </b>}
          {others.join(', ')}
        </Typography>
      )}
    </>
  )
}

export default SiteDoctors
