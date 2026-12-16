import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { NO_FILTERS } from '../constants/patientFilters.js'
import { readFilters, toAddress, toParams } from '../helper/patientFilters.js'
import { useDebouncedValue } from './useDebouncedValue.js'

/**
 * The patient list's filters. They are copied into the page's address once the
 * typing stops, so that Back from a patient returns to the same list.
 */
export function usePatientFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState(() => readFilters(searchParams))
  const [page, setPage] = useState(() => Number(searchParams.get('page')) || 1)
  const settled = useDebouncedValue(filters)
  const address = toAddress(settled, page)

  useEffect(() => {
    if (address !== searchParams.toString()) setSearchParams(address, { replace: true })
  }, [address, searchParams, setSearchParams])

  const change = (values) => {
    setFilters((current) => ({ ...current, ...values }))
    setPage(1)
  }

  return { filters, change, clear: () => change(NO_FILTERS), setPage, params: { ...toParams(settled), page } }
}
