import { useState } from 'react'
import { useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import PackageSalesTable from '../package/PackageSalesTable.jsx'
import SellPackageDialog from '../package/SellPackageDialog.jsx'
import { packageSalePath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { usePackageSales } from '../../hooks/usePackages.js'

/** The check-up packages this patient bought. */
function PackagesSection({ patient }) {
  const { can } = useAuth()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [isSelling, setIsSelling] = useState(false)
  const query = usePackageSales({ page, patientId: patient.id })

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      {can('package:sell') && !patient.diedAt && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" onClick={() => setIsSelling(true)}>Sell a package</Button>
        </Box>
      )}
      {query.isError && query.data && <Alert severity="error">{query.error.message}</Alert>}
      <PackageSalesTable ofPatient query={query} empty="No check-up package yet." onPageChange={setPage} />
      {isSelling && <SellPackageDialog patient={patient} onClose={() => setIsSelling(false)} onSaved={({ sale }) => navigate(packageSalePath(sale.id))} />}
    </Box>
  )
}

export default PackagesSection
