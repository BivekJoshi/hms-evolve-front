import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'

/** The lists of a page, `{ KEY: { label } }`, each with how many are on it. */
function ListTabs({ lists, counts = {}, value, onChange }) {
  return (
    <Tabs value={value} onChange={(event, next) => onChange(next)} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 2.5 }}>
      {Object.entries(lists).map(([key, { label }]) => (
        <Tab key={key} value={key} label={counts[key] ? `${label} (${counts[key]})` : label} />
      ))}
    </Tabs>
  )
}

export default ListTabs
