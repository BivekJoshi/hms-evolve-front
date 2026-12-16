import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SetupList from '../../components/common/SetupList.jsx'
import { ROOM_FIELDS } from '../../constants/theatre.js'
import { useCreateRoom, useRooms, useUpdateRoom } from '../../hooks/useTheatre.js'

const columns = [{ label: 'Room', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> }]

/** The rooms operations are planned in. */
function OperatingRoomsPage() {
  const rooms = useRooms()
  const create = useCreateRoom()
  const update = useUpdateRoom()
  const toggle = useUpdateRoom()

  return (
    <Box>
      <SetupList
        isPage
        title="Operating rooms"
        description="Doctors plan operations in these rooms. One room holds one operation at a time."
        addLabel="Add room"
        query={rooms}
        create={create}
        update={update}
        toggle={toggle}
        fields={ROOM_FIELDS}
        columns={columns}
        empty="No operating rooms yet."
      />
    </Box>
  )
}

export default OperatingRoomsPage
