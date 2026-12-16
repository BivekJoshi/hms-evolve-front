// Before the app has loaded: a dark page starts dark, not with a white flash.
// What it reads is written by src/context/HospitalThemeProvider.jsx.
try {
  if (JSON.parse(localStorage.getItem('hms.lastLook')).isDark) document.documentElement.classList.add('starts-dark')
} catch {
  // Nothing remembered: light.
}
