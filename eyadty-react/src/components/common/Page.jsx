function Page({ title, description, children, actions }) {
  return (
    <section>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1>{title}</h1>
          {description ? (
            <p className="mt-4 max-w-3xl text-lg text-muted">{description}</p>
          ) : null}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}
export default Page
