import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calculateBill } from '../src/helper/billMath.js'
import { feeOn } from '../src/helper/followUp.js'
import { packageLines, packageSums } from '../src/helper/packages.js'

const parts = [
  { kind: 'LAB', name: 'Blood count', price: 300.1, quantity: 1 },
  { kind: 'SERVICE', name: 'Dressing', price: 0.2, quantity: '3' },
]

test('a package costs its price, to the paisa, and never more than its parts', () => {
  assert.deepEqual(packageSums(parts, 200.5), { singly: 300.7, saves: 100.2 })
  assert.equal(calculateBill(packageLines(parts), [], packageSums(parts, 200.5).saves).total, 200.5)
  assert.deepEqual(packageSums(parts, 500), { singly: 300.7, saves: 0 })
  assert.deepEqual(packageSums([], undefined), { singly: 0, saves: 0 })
})

test('a follow-up counts up to its last day, and only with that doctor', () => {
  const followUps = [{ doctorId: 1, until: '2026-12-20', fee: 0, fullFee: 500 }]
  const doctor = { id: 1, consultationFee: 500 }
  assert.equal(feeOn(doctor, followUps, '2026-12-20').consultationFee, 0)
  assert.deepEqual(feeOn(doctor, followUps, '2026-12-21'), { consultationFee: 500, followUp: null })
  assert.equal(feeOn({ ...doctor, id: 2 }, followUps, '2026-12-20').followUp, null)
  assert.equal(feeOn(doctor, undefined, '2026-12-20').consultationFee, 500)
})
