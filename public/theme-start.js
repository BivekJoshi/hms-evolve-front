// Before the app has loaded: a dark page starts dark, not with a white flash.
// What it reads is written by src/context/HospitalThemeProvider.jsx, and for our own front
// page, which is always dark, by src/layout/MainLayout.jsx.
try {
  const isDarkHome = location.pathname === '/' && localStorage.getItem('hms.darkHome')
  if (isDarkHome || JSON.parse(localStorage.getItem('hms.lastLook')).isDark) document.documentElement.classList.add('starts-dark')
} catch {
  // Nothing remembered: light.
}
