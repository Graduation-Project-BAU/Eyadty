import visit from '../../assets/home/article-visit.webp'
import pressure from '../../assets/home/article-pressure.webp'
import exercise from '../../assets/home/article-exercise.webp'
import Icon from '../common/Icon'

const articles = [
  {
    title: 'Make the most of your doctor visit',
    description: 'A guide to preparing questions, describing symptoms, and taking notes during your visit.',
    href: 'https://medlineplus.gov/ency/patientinstructions/000860.htm',
    image: visit,
    position: '50% 35%',
  },
  {
    title: 'Measuring blood pressure',
    description: 'Find out what the two numbers mean and what happens during a blood pressure check.',
    href: 'https://medlineplus.gov/lab-tests/measuring-blood-pressure/',
    image: pressure,
    position: '50% 58%',
  },
  {
    title: 'Benefits of exercise',
    description: 'Learn about the benefits of regular physical activity and ways to make it part of your routine.',
    href: 'https://medlineplus.gov/benefitsofexercise.html',
    image: exercise,
    position: '50% 42%',
  },
]

export default function HomeArticles() {
  return (
    <section aria-labelledby="home-articles-heading" className="border-t border-line pt-7 sm:pt-9">
      <h2 data-home-reveal id="home-articles-heading" className="text-3xl sm:text-4xl">Health articles and information</h2>
      <p data-home-reveal="1" className="mt-2 text-muted">Patient guides from MedlinePlus, a service of the U.S. National Library of Medicine.</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:items-stretch">
        {articles.map(({ title, description, href, image, position }, index) => (
          <article
            key={href}
            data-home-reveal={index}
            className={`home-card home-interactive grid overflow-hidden rounded-panel border border-line bg-surface shadow-panel hover:border-primary-700/40 ${index === 0 ? 'sm:col-span-2 lg:col-span-1 lg:row-span-2' : 'lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)]'}`}
          >
            <div className={`relative overflow-hidden ${index === 0 ? 'aspect-[2/1]' : 'aspect-video lg:aspect-auto'}`}>
              <img
                src={image}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 size-full object-cover"
                style={{ objectPosition: position }}
              />
            </div>
            <div className="flex flex-col items-start p-4 sm:p-5">
              <h3 className={index === 0 ? 'text-2xl font-semibold' : 'text-lg font-semibold'}>
                <a href={href} className="home-interactive inline-flex items-baseline gap-2 rounded-sm text-primary-800 underline-offset-4 hover:underline">
                  {title} <Icon name="external" className="size-4 self-center" />
                </a>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
