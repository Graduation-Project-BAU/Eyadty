import './MedicineParticles.css'

const particles = [
  { left: 5, delay: 0, duration: 22 },
  { left: 15, delay: 4, duration: 25 },
  { left: 25, delay: 2, duration: 20 },
  { left: 35, delay: 7, duration: 26 },
  { left: 45, delay: 3, duration: 23 },
  { left: 55, delay: 8, duration: 21 },
  { left: 65, delay: 1, duration: 27 },
  { left: 75, delay: 6, duration: 24 },
  { left: 85, delay: 4, duration: 22 },
  { left: 95, delay: 9, duration: 25 },
]

export default function MedicineParticles() {
  return (
    <div className="medicine-particles" aria-hidden="true">
      {particles.map((particle, index) => (
        <span
          key={particle.left}
          className="medicine-particle"
          style={{
            left: `${particle.left}%`,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`,
          }}
        >
          {index % 2 === 0 ? '💊' : '💉'}
        </span>
      ))}
    </div>
  )
}
