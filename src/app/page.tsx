export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
      <div className="text-center px-6">
        <h1 className="text-5xl font-bold mb-4">
          DeepLevel Screen Share
        </h1>

        <p className="text-slate-400 text-lg mb-8">
          Secure Remote Support Platform
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/agent/login"
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium hover:bg-blue-700"
          >
            Agent Login
          </a>

          <a
            href="/join/demo"
            className="rounded-lg border border-slate-700 px-6 py-3 font-medium hover:bg-slate-900"
          >
            Join Session
          </a>
        </div>
      </div>
    </main>
  );
}
