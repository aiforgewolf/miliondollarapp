import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between text-center">
        <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          HumanOS
        </h1>
        <p className="text-2xl mb-8 text-gray-600 dark:text-gray-300">
          Your Personal Operating System
        </p>
        <p className="text-lg mb-12 text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
          Unify your tasks, finances, health, AI assistants, and notes into one intelligent platform.
          Let AI predict what you should do next to achieve your goals.
        </p>

        <div className="flex gap-4 justify-center mb-16">
          <Link
            href="/dashboard"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/auth/login"
            className="border border-gray-300 dark:border-gray-700 hover:border-gray-400 px-8 py-3 rounded-lg font-semibold transition-colors"
          >
            Sign In
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div className="p-6 border border-gray-200 dark:border-gray-800 rounded-lg">
            <h3 className="text-xl font-semibold mb-2">🎯 Unified System</h3>
            <p className="text-gray-600 dark:text-gray-400">
              All your personal systems in one place: tasks, finances, health, notes, and more.
            </p>
          </div>
          <div className="p-6 border border-gray-200 dark:border-gray-800 rounded-lg">
            <h3 className="text-xl font-semibold mb-2">🤖 AI Intelligence</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Predictive recommendations and insights to help you achieve your goals faster.
            </p>
          </div>
          <div className="p-6 border border-gray-200 dark:border-gray-800 rounded-lg">
            <h3 className="text-xl font-semibold mb-2">🔌 Integrations</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Connect with Google, Notion, GitHub, Slack, Apple Health, banks, and more.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
