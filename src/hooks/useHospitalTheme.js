import { useContext } from 'react'
import { ThemeContext } from '../context/themeContext.js'

/** Light or dark, who decided it, and how to change it. */
export const useHospitalTheme = () => useContext(ThemeContext)
