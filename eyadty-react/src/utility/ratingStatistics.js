export function ratingStatistics(doctors, ratings, departmentId = '', doctorId = '') {
  const byDoctor = new Map(ratings.map(rating => [rating.doctorId, rating]))
  const rows = doctors
    .filter(doctor => (!departmentId || String(doctor.departmentId) === departmentId)
      && (!doctorId || String(doctor.id) === doctorId))
    .map(doctor => {
      const rating = byDoctor.get(doctor.id)
      const count = rating?.isDemo !== true && Number.isInteger(rating?.count) && rating.count > 0
        && Number.isFinite(rating.average) && rating.average >= 1 && rating.average <= 5 ? rating.count : 0
      const distribution = Array.from({ length: 5 }, (_, index) => ({ stars: index + 1,
        count: count ? rating.distribution?.find(bucket => bucket.stars === index + 1)?.count ?? 0 : 0 }))
      return { ...doctor, count, average: count ? rating.average : null, distribution }
    })
    .sort((a, b) => (b.average ?? -1) - (a.average ?? -1) || b.count - a.count || a.id - b.id)
  const count = rows.reduce((total, doctor) => total + doctor.count, 0)
  const distribution = Array.from({ length: 5 }, (_, index) => ({ stars: index + 1,
    count: rows.reduce((sum, doctor) => sum + doctor.distribution[index].count, 0) }))
  return {
    rows,
    count,
    distribution,
    fiveStarPercentage: count ? distribution[4].count / count * 100 : null,
    ratedDoctors: rows.filter(doctor => doctor.count > 0).length,
    average: count ? rows.reduce((total, doctor) => total + (doctor.average ?? 0) * doctor.count, 0) / count : null,
  }
}
