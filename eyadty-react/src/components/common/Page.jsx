import { useEffect } from 'react'
function Page({ title, description, children, actions, introClass = '' }) {
  useEffect(() => { document.title = `${title} | Eyadty` }, [title])
  return (
    <section className="min-w-0">
      <div className={`mb-8 flex flex-wrap items-start justify-between gap-5 sm:mb-9 ${introClass}`}>
        <div className="min-w-0 max-w-3xl">
          <h1>{title}</h1>
          {description ? (
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-3 sm:pt-1">{actions}</div> : null}
      </div>
      {children}
    </section>
  )
}
export default Page
