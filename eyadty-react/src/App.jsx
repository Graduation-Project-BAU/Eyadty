import { useState } from 'react'

function App() {
  const [previewComplete, setPreviewComplete] = useState(false)

  function handlePreview(event) {
    event.preventDefault()
    setPreviewComplete(true)
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
      <header className="mb-10">
        <p className="mb-8 text-2xl font-semibold tracking-tight text-primary-800">
          Eyadty<span className="text-primary-600">.</span>
        </p>
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">
          Theme preview
        </p>
        <h1>A calm foundation for care.</h1>
        <p className="mt-4 max-w-xl text-muted">
          Preview the shared colors, typography, and controls for Eyadty.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="controls-heading"
          className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8"
        >
          <h2 id="controls-heading">Forms and actions</h2>
          <p id="preview-note" className="mt-2 text-sm text-muted">
            This is a local interface preview. No information is saved.
          </p>

          <form
            className="mt-7"
            aria-describedby="preview-note"
            onSubmit={handlePreview}
            onReset={() => setPreviewComplete(false)}
          >
            <label htmlFor="preview-name" className="mb-2 block text-sm font-semibold">
              Full name
            </label>
            <input
              id="preview-name"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              required
              className="min-h-12 w-full rounded-control border border-control-border bg-surface px-4 py-3 text-ink placeholder:text-muted focus:border-primary-600"
            />

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="submit"
                className="min-h-11 rounded-control bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-800 active:bg-ink motion-reduce:transition-none"
              >
                Test interaction
              </button>
              <button
                type="reset"
                className="min-h-11 rounded-control border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-primary-800 transition-colors hover:bg-primary-50 motion-reduce:transition-none"
              >
                Reset
              </button>
              <button
                type="button"
                disabled
                className="min-h-11 cursor-not-allowed rounded-control bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white opacity-50"
              >
                Disabled
              </button>
            </div>

            <p role="status" className="mt-4 min-h-6 text-sm font-medium text-primary-800">
              {previewComplete ? 'Interaction preview complete.' : ''}
            </p>
          </form>
        </section>

        <section
          aria-labelledby="palette-heading"
          className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8"
        >
          <h2 id="palette-heading">Color and typography</h2>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <div aria-hidden="true" className="mb-2 h-16 rounded-control bg-primary-700" />
              <p className="text-sm font-medium">Teal</p>
            </div>
            <div>
              <div aria-hidden="true" className="mb-2 h-16 rounded-control bg-mint" />
              <p className="text-sm font-medium">Mint</p>
            </div>
          </div>
          <div className="mt-7 border-t border-line pt-6">
            <h2>Comfortable to read.</h2>
            <p className="mt-3 text-muted">
              Clear headings and readable text, with space to focus on what matters.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

export default App
