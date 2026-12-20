import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

type HealthState =
  | { status: 'loading' }
  | { status: 'ok'; app: string }
  | { status: 'error'; message: string }

function App() {
  const [health, setHealth] = useState<HealthState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    fetch(`${API_URL}/health`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Backend returned ${response.status}`)
        }
        return response.json() as Promise<{ status: string; app: string }>
      })
      .then((data) => setHealth({ status: 'ok', app: data.app }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setHealth({
          status: 'error',
          message: error instanceof Error ? error.message : 'Unknown error',
        })
      })

    return () => controller.abort()
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">LifeOS</h1>
            <p className="text-sm text-slate-500">
              Understand your time. Plan your day.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            MVP · Phase 1
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-6 py-10">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Project foundation</h2>
          <p className="mt-1 text-sm text-slate-600">
            Frontend, backend, and database are being connected in Phase 1.
          </p>

          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">
              Backend connection
            </p>
            {health.status === 'loading' && (
              <p className="mt-1 text-sm text-slate-500">
                Checking backend...
              </p>
            )}
            {health.status === 'ok' && (
              <p className="mt-1 text-sm font-medium text-emerald-700">
                Connected to {health.app}
              </p>
            )}
            {health.status === 'error' && (
              <p className="mt-1 text-sm font-medium text-red-700">
                Backend unavailable: {health.message}
              </p>
            )}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {['Activities', 'Daily plan', 'Reports'].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500"
            >
              <p className="font-medium text-slate-700">{item}</p>
              <p className="mt-1">Coming in a later phase</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}

export default App
