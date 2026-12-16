const SOON_MS = 2 * 60 * 60 * 1000

/** Every dose due within two hours of `now`, or late, over the wards shown: the soonest first. */
export const dosesDue = (wards, now) =>
  wards
    .flatMap((ward) =>
      ward.patients.flatMap(({ id, patient, bedName, nurse, allergies, doses }) =>
        doses.map((dose) => ({ ...dose, key: `${id}-${dose.id}`, admissionId: id, patient, bedName, wardName: ward.name, nurse, allergies, time: new Date(dose.dueAt).getTime() })),
      ),
    )
    .filter((dose) => dose.time <= now + SOON_MS)
    .map((dose) => {
      if (dose.isLate) return { ...dose, state: 'LATE' }
      return { ...dose, state: dose.time <= now ? 'NOW' : 'SOON' }
    })
    .sort((a, b) => a.time - b.time)

/** What a handover of this ward has to explain: `{ doses, readings }`, how many are late. */
export const lateOn = (ward) => ({
  doses: ward.patients.reduce((sum, row) => sum + row.lateDoses.length, 0),
  readings: ward.patients.filter((row) => row.isReadingDue).length,
})
