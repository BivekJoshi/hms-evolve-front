import { ageFrom } from '../utils/hospitalTime.js'

const SMALL_CHILD_YEARS = 5

/** Whether to offer it at all: not for men, and not on the page of a newborn or small child. */
export const canBePregnant = ({ gender, dateOfBirth }) => gender !== 'MALE' && (ageFrom(dateOfBirth) ?? SMALL_CHILD_YEARS) >= SMALL_CHILD_YEARS

/** Whose record has the section: also whoever has something in it. */
export const hasMaternity = ({ patient, health }) => canBePregnant(patient) || Boolean(health?.mother || health?.pregnancy || health?.children?.length)
