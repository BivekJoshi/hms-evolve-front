import { useState } from 'react'
import { useNavigate } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import AddOutlined from '@mui/icons-material/AddOutlined'
import PageHeader from '../../components/common/PageHeader.jsx'
import PackageSalesTable from '../../components/package/PackageSalesTable.jsx'
import SellPackageDialog from '../../components/package/SellPackageDialog.jsx'
import { packageSalePath } from '../../constants/routes.js'
import DateField from '../../form/DateField.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { usePackageSales } from '../../hooks/usePackages.js'

/** Check-up packages that were sold, newest first, with how far the tests of each are. */
function PackageSalesPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const [day, setDay] = useState('')
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const [isSelling, setIsSelling] = useState(false)
  const search = useDebouncedValue(text.trim())
  const query = usePackageSales({ page, ...(day && { day }), ...(search && { search }) })
  const isFiltered = Boolean(day || search)

  return (
    <Box>
      <PageHeader
        title="Packages sold"
        description="Who bought a check-up package, and how far their tests are."
        action={can('package:sell') && <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => setIsSelling(true)}>Sell a package</Button>}
      />
      <PackageSalesTable
        query={query}
        empty={isFiltered ? 'No package matches this.' : 'No package was sold yet.'}
        onPageChange={setPage}
        toolbar={
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', p: 2 }}>
            <DateField
              label="Day"
              size="small"
              value={day}
              onChange={(next) => {
                setDay(next)
                setPage(1)
              }}
              helperText={day ? undefined : 'Showing every day'}
            />
            <TextField
              label="Patient"
              placeholder="Name, phone or patient number"
              size="small"
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setPage(1)
              }}
              sx={{ width: 300, maxWidth: '100%' }}
            />
          </Box>
        }
      />
      {isSelling && <SellPackageDialog onClose={() => setIsSelling(false)} onSaved={({ sale }) => navigate(packageSalePath(sale.id))} />}
    </Box>
  )
}

export default PackageSalesPage
