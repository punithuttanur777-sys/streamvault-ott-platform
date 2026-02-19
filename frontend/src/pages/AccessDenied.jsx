import { Link } from 'react-router-dom';

export default function AccessDenied() {
  return (
    <div className="min-h-screen bg-brand-black text-white flex items-center justify-center px-6">
      <div className="max-w-md w-full glass rounded-2xl p-8 text-center">
        <h1 className="text-2xl font-bold mb-3">Access Denied</h1>
        <p className="text-gray-400 mb-6">
          You do not have permission to access this admin page.
        </p>
        <Link
          to="/browse"
          className="inline-block px-5 py-2.5 rounded-lg bg-brand-red hover:bg-brand-redDark transition-colors font-medium"
        >
          Back to Browse
        </Link>
      </div>
    </div>
  );
}
