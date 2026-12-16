import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import { reloadForNewVersion } from './config/newVersion.js'
import { queryClient } from './config/queryClient.js'
import AppErrorBoundary from './components/common/AppErrorBoundary.jsx'
import AuthProvider from './context/AuthProvider.jsx'
import theme from './theme/theme.js'
import App from './App.jsx'

reloadForNewVersion()

// The theme sits outermost so the app-wide error screen is styled too.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <App />
          </AuthProvider>
        </QueryClientProvider>
      </AppErrorBoundary>
    </ThemeProvider>
  </StrictMode>,
)
