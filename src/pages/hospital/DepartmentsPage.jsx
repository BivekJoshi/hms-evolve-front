import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { DEPARTMENT_STATUS } from '../../constants/booking.js'
import { useCreateDepartment, useDepartments, useUpdateDepartment } from '../../hooks/useStaff.js'

const FIELDS = [{ name: 'name', label: 'Department name', required: true, full: true, hint: 'For example, Cardiology' }]

function DepartmentsPage() {
  const query = useDepartments()
  const create = useCreateDepartment()
  const update = useUpdateDepartment()
  const toggle = useUpdateDepartment()
  const [dialog, setDialog] = useState(null) // { department } | null; department undefined = new

  const department = dialog?.department
  const departmentId = department?.id

  const open = (next) => {
    create.reset()
    update.reset()
    setDialog(next)
  }

  const columns = [
    { label: 'Department', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
    { label: 'Doctors', render: (row) => row.doctorCount },
    { label: 'Status', render: (row) => <StatusChip status={String(row.isActive)} meta={DEPARTMENT_STATUS} /> },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <Box sx={{ display: 'inline-flex', gap: 1 }}>
          <Button size="small" variant="outlined" onClick={() => open({ department: row })}>
            Rename
          </Button>
          <Button
            size="small"
            color="inherit"
            loading={toggle.isPending && toggle.variables?.id === row.id}
            onClick={() => toggle.mutate({ id: row.id, isActive: !row.isActive })}
          >
            {row.isActive ? 'Turn off' : 'Turn on'}
          </Button>
        </Box>
      ),
    },
  ]

  return (
    <Box sx={{ maxWidth: 820, mx: 'auto' }}>
      <PageHeader
        title="Departments"
        description="Doctors belong to a department, and it shows on the patient's ticket."
        action={
          <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => open({})}>
            Add department
          </Button>
        }
      />
      {toggle.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={toggle.reset}>{toggle.error.message}</Alert>}
      <DataTable query={query} columns={columns} empty="No departments yet." />
      {dialog && (
        <FormDialog
          title={department ? `Rename ${department.name}` : 'Add a department'}
          fields={FIELDS}
          initialValues={department}
          mutation={department ? update : create}
          toPayload={(values) => (departmentId ? { id: departmentId, ...values } : values)}
          submitLabel={department ? 'Save' : 'Add department'}
          onClose={() => setDialog(null)}
          onSaved={() => setDialog(null)}
        />
      )}
    </Box>
  )
}

export default DepartmentsPage
