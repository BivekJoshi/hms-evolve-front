import Typography from '@mui/material/Typography'
import WebsiteList from '../../components/website/WebsiteList.jsx'
import { CONSENT_FIELD, TESTIMONIAL_FIELDS } from '../../constants/website.js'

const column = {
  label: 'Who and what they said',
  render: ({ name, detail, text }) => (
    <>
      <Typography sx={{ fontWeight: 600 }}>{[name, detail].filter(Boolean).join(', ')}</Typography>
      <Typography variant="body2" color="textSecondary" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{text}</Typography>
    </>
  ),
}

/** What people said about the hospital, shown on its web page with their consent. */
function WebsiteTestimonialsPage() {
  return (
    <WebsiteList
      name="testimonials"
      title="Testimonials"
      description="What patients and their families said about you, in their own words. They stand on your web page in this order."
      thing="testimonial"
      fields={TESTIMONIAL_FIELDS}
      addFields={[CONSENT_FIELD]}
      nameOf={(row) => row.name}
      column={column}
      empty="No testimonials yet. Ask someone you treated whether you may put their words on your page."
    />
  )
}

export default WebsiteTestimonialsPage
