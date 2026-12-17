import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useSiteView } from '../../hooks/useSiteView.js'

const FIRST = 12

/** What people can come for, while the page names no doctors. On a phone each is as wide as its name, so that no word breaks. */
function Departments({ departments }) {
  const { design } = useSiteView()
  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: { xs: 'flex', sm: 'grid' }, flexWrap: 'wrap', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: { xs: 1.5, sm: 2 } }}>
      {departments.map((name) => (
        <Box key={name} component="li" sx={{ flexGrow: 1, ...design.card }}>
          <Box sx={{ p: { xs: 2, sm: 2.5 } }}><Typography variant="h3" sx={{ overflowWrap: 'anywhere' }}>{name}</Typography></Box>
        </Box>
      ))}
    </Box>
  )
}

/** The departments, and the doctors with their week. A department shows only its own doctors; one without any is still named. */
function SiteDoctors({ departments, doctors }) {
  const { design: { Doctor, doctors: listSx } } = useSiteView()
  const [department, setDepartment] = useState(null)
  const [isAll, setIsAll] = useState(false)
  const staffed = departments.filter((name) => doctors.some((doctor) => doctor.department === name))
  const others = departments.filter((name) => !staffed.includes(name))
  const chosen = department ? doctors.filter((doctor) => doctor.department === department) : doctors
  const shown = isAll ? chosen : chosen.slice(0, FIRST)
  if (doctors.length === 0) return <Departments departments={departments} />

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
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }, columnGap: 4, rowGap: 4.5, ...listSx }}>
        {shown.map((doctor, index) => <Doctor key={`${index}-${doctor.name}`} doctor={doctor} />)}
      </Box>
      {shown.length < chosen.length && <Button variant="outlined" size="large" onClick={() => setIsAll(true)} sx={{ mt: 4 }}>Show all {chosen.length} doctors</Button>}
      {others.length > 0 && (
        <Typography sx={{ mt: 5, maxWidth: 760 }}><b>We also have: </b>{others.join(', ')}</Typography>
      )}
    </>
  )
}

export default SiteDoctors
