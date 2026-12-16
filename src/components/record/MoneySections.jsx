import Section from './Section.jsx'
import DepositAccount from '../billing/DepositAccount.jsx'
import InsuranceList from '../insurance/InsuranceList.jsx'
import { useDeposit } from '../../hooks/useDeposits.js'
import { usePatientInsurance } from '../../hooks/useInsurance.js'

export function DepositSection({ record, onPrint }) {
  const query = useDeposit(record.patient.id)
  return <Section query={query}>{(account) => <DepositAccount account={account} onPrint={onPrint} />}</Section>
}

export function InsuranceSection({ record }) {
  const query = usePatientInsurance(record.patient.id)
  return <Section query={query}>{(insurance) => <InsuranceList insurance={insurance} />}</Section>
}
