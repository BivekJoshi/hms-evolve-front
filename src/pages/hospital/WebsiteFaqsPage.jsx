import Typography from '@mui/material/Typography'
import WebsiteList from '../../components/website/WebsiteList.jsx'
import { FAQ_FIELDS } from '../../constants/website.js'

const column = {
  label: 'Question and answer',
  render: ({ question, answer }) => (
    <>
      <Typography sx={{ fontWeight: 600 }}>{question}</Typography>
      <Typography variant="body2" color="textSecondary" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{answer}</Typography>
    </>
  ),
}

/** Questions patients often ask, answered on the hospital's web page. */
function WebsiteFaqsPage() {
  return (
    <WebsiteList
      name="faqs"
      title="FAQs"
      description="Questions patients often ask, with your answers. They stand on your web page in this order."
      thing="question"
      fields={FAQ_FIELDS}
      nameOf={(row) => row.question}
      column={column}
      empty="No questions yet. Start with what the front desk is asked every day: appointments, opening hours, insurance, visiting times."
    />
  )
}

export default WebsiteFaqsPage
