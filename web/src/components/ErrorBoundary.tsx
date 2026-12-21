import { Component, type ReactNode } from 'react'

/** If a page crashes, show a way out instead of a blank screen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error(error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center" role="alert">
        <h1 className="text-xl font-semibold">Something went wrong on this page</h1>
        <p className="text-sm opacity-70">Reloading usually fixes it. If it keeps happening, please tell us on the Contact page.</p>
        <button className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </div>
    )
  }
}
