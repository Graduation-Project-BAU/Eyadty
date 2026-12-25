import { test } from 'node:test'
import assert from 'node:assert/strict'
import { selectTopDoctors } from './topDoctors.js'

const doctors = [1, 2, 3, 4, 5].map(id => ({ id, isActive: true }))
const rating = (doctorId, average, count = 1, isDemo = false) => ({ doctorId, average, count, isDemo })

test('top doctors use descending averages then review count with stable ties', () => {
  const ratings = [rating(1, 4, 20), rating(2, 5, 1), rating(3, 4, 30), rating(4, 4, 30)]
  assert.deepEqual(selectTopDoctors(doctors, ratings).map(row => row.doctor.id), [2, 3, 4])
  assert.equal(ratings[0].doctorId, 1)
  assert.deepEqual(doctors.map(doctor => doctor.id), [1, 2, 3, 4, 5])
})

test('an improved rating enters the list and a falling rating leaves it', () => {
  const ratings = [rating(1, 4.5), rating(2, 4.4), rating(3, 4.3), rating(4, 2)]
  assert.deepEqual(selectTopDoctors(doctors, ratings).map(row => row.doctor.id), [1, 2, 3])
  ratings[3] = rating(4, 4.9)
  assert.deepEqual(selectTopDoctors(doctors, ratings).map(row => row.doctor.id), [4, 1, 2])
  ratings[3] = rating(4, 1)
  assert.deepEqual(selectTopDoctors(doctors, ratings).map(row => row.doctor.id), [1, 2, 3])
})

test('demo rankings are used only until eligible real patient ratings exist', () => {
  const demos = [rating(1, 4.9, 0, true), rating(2, 4.2, 0, true)]
  assert.deepEqual(selectTopDoctors(doctors, demos).map(row => row.doctor.id), [1, 2])
  assert.deepEqual(selectTopDoctors(doctors, [...demos, rating(3, 2)]).map(row => row.doctor.id), [3])
})

test('inactive unrated or invalid doctors never enter the ranking', () => {
  const input = doctors.map(doctor => ({ ...doctor, isActive: doctor.id !== 1 }))
  const ratings = [rating(1, 5), rating(2, NaN), rating(3, 6), rating(4, 4, 0)]
  assert.deepEqual(selectTopDoctors(input, ratings), [])
  assert.deepEqual(selectTopDoctors([], []), [])
})
