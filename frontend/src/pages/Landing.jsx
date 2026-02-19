import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-brand-black via-brand-black to-brand-black/95" />
      <div
        className="absolute inset-0 opacity-30 bg-cover bg-center"
        style={{
          backgroundImage: `url(https://image.tmdb.org/t/p/original/wwemzKWzjKYJFfCeiB57q3r4Bcm.jpg)`,
        }}
      />
      <div className="absolute inset-0 bg-hero-pattern bg-bottom bg-no-repeat" />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="flex items-center justify-between px-6 py-4 md:px-12 md:py-6">
          <Link to="/" className="text-2xl md:text-3xl font-bold text-brand-red tracking-tight">
            StreamVault
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="px-4 py-2 rounded-md text-white font-medium hover:bg-white/10 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-md bg-brand-red text-white font-semibold hover:bg-brand-redDark transition-colors"
            >
              Get Started
            </Link>
          </div>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center px-6 text-center pb-24">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold max-w-4xl leading-tight animate-fade-in">
            Unlimited movies, shows, and more.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-gray-300 max-w-xl animate-slide-up">
            Watch anywhere. Stream on one account. Premium quality, every time.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 animate-slide-up">
            <Link
              to="/register"
              className="px-8 py-4 rounded-lg bg-brand-red text-white font-semibold text-lg hover:bg-brand-redDark transition-all hover:scale-105"
            >
              Create Account
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 rounded-lg glass text-white font-semibold text-lg hover:bg-white/10 transition-all"
            >
              Sign In
            </Link>
          </div>
        </main>

        <footer className="relative z-10 py-4 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} StreamVault. For portfolio use.
        </footer>
      </div>
    </div>
  );
}
