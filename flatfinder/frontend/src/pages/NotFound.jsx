import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <div className="max-w-lg text-center card p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">404</p>
        <h1 className="font-display text-4xl font-bold text-slate-900 mt-4">Page not found</h1>
        <p className="text-slate-500 mt-4">
          The page you requested does not exist or may have been moved.
        </p>
        <Link to="/" className="btn-primary inline-flex items-center justify-center mt-8 py-3 px-6">
          Back to Home
        </Link>
      </div>
    </div>
  )
}
