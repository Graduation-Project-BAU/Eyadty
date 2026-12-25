export function selectTopDoctors(doctors, ratings, limit = 3) {
  const byId = new Map(ratings.filter(rating => Number.isFinite(rating.average)
    && rating.average >= 1 && rating.average <= 5 && Number.isInteger(rating.count) && rating.count >= 0)
    .map(rating => [rating.doctorId, rating]))
  const eligible = doctors.filter(doctor => doctor.isActive === true && byId.has(doctor.id))
    .map(doctor => ({ doctor, rating: byId.get(doctor.id) }))
  const real = eligible.filter(({ rating }) => rating.isDemo !== true && rating.count > 0)
  const pool = real.length ? real : eligible.filter(({ rating }) => rating.isDemo === true)
  return pool.sort((a, b) => b.rating.average - a.rating.average || b.rating.count - a.rating.count || a.doctor.id - b.doctor.id)
    .slice(0, Math.max(0, limit))
}
