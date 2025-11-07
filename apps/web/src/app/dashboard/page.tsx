import DashboardLayout from '@/components/DashboardLayout'

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Welcome to HumanOS</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Your personal operating system dashboard
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Tasks Today</h3>
            <p className="text-3xl font-bold mt-2">12</p>
            <p className="text-sm text-green-600 mt-2">5 completed</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Financial Health</h3>
            <p className="text-3xl font-bold mt-2">$5.2k</p>
            <p className="text-sm text-blue-600 mt-2">This month</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Health Score</h3>
            <p className="text-3xl font-bold mt-2">87%</p>
            <p className="text-sm text-green-600 mt-2">+3% this week</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Goals</h3>
            <p className="text-3xl font-bold mt-2">4</p>
            <p className="text-sm text-purple-600 mt-2">2 on track</p>
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-lg">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-semibold mb-2">🤖 AI Recommendation</h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Based on your patterns, now is the best time to work on your high-priority tasks.
                You're typically most productive at this hour.
              </p>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                View Recommended Tasks
              </button>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Recent Tasks</h2>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded">
                  <div>
                    <p className="font-medium">Sample Task {i}</p>
                    <p className="text-sm text-gray-500">Due today</p>
                  </div>
                  <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-800 rounded">High</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Financial Overview</h2>
            <div className="space-y-3">
              {['Groceries', 'Transportation', 'Entertainment'].map((category, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{category}</span>
                  <span className="font-semibold">${(Math.random() * 500).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
