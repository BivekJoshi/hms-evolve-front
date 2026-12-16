import Box from '@mui/material/Box'

/** What can be done with a record: buttons in a row, each as wide as its words. Notices stand above them. On a phone the buttons fill the width. */
function ActionRow({ children }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 1.25,
        '& > .MuiAlert-root, & > .MuiTypography-root': { flexBasis: '100%', order: -1 },
        '& > .MuiButton-root': { minHeight: 44, width: { xs: '100%', sm: 'auto' } },
      }}
    >
      {children}
    </Box>
  )
}

export default ActionRow
