import Box from '@mui/material/Box'

/**
 * Its children on screen, and `paper` instead of them once the page is printed. For lists
 * and statements that are printed as they stand: on paper a date is in both calendars.
 */
function OnPaper({ paper, children }) {
  return (
    <>
      <Box component="span" sx={{ '@media print': { display: 'none' } }}>{children}</Box>
      <Box component="span" sx={{ display: 'none', whiteSpace: 'normal', '@media print': { display: 'inline' } }}>{paper}</Box>
    </>
  )
}

export default OnPaper
