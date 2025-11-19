'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function MatchesPage() {
  const [matches, setMatches] = useState<any[]>([]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link
                href="/mindshare"
                className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center"
              >
                <span className="text-white text-xl">←</span>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">AI Matches</h1>
                <p className="text-sm text-gray-600">
                  Discover similar ideas and collaboration opportunities
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Info Banner */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg p-6 mb-8 text-white">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-2xl">🤖</span>
            </div>
            <div>
              <h2 className="text-xl font-bold mb-1">AI-Powered Matching</h2>
              <p className="text-purple-100">
                Our AI analyzes your ideas and finds the most relevant matches based on semantic similarity,
                complementary approaches, and collaboration potential.
              </p>
            </div>
          </div>
        </div>

        {/* Match Type Filters */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">
          <div className="flex items-center space-x-4">
            <button className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg font-medium">
              All Matches
            </button>
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium">
              Similar Ideas
            </button>
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium">
              Complementary
            </button>
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium">
              High Potential
            </button>
          </div>
        </div>

        {/* Matches List */}
        {matches.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">🔗</span>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              No matches yet
            </h3>
            <p className="text-gray-600 mb-6">
              Share some ideas and our AI will find matching ideas and potential collaborators for you.
            </p>
            <Link
              href="/mindshare"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg transition"
            >
              Share Your First Idea
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Sample Match Card */}
            <div className="bg-white rounded-xl shadow-md p-6">
              {/* Match Score */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <svg className="w-16 h-16 transform -rotate-90">
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="#E5E7EB"
                        strokeWidth="4"
                        fill="none"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="#8B5CF6"
                        strokeWidth="4"
                        fill="none"
                        strokeDasharray={`${87 * 1.76} ${176}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold text-purple-600">87%</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">High Match</h3>
                    <p className="text-sm text-gray-600">Complementary idea</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full font-medium">
                  Collaboration Ready
                </span>
              </div>

              {/* Your Idea */}
              <div className="mb-4 p-4 bg-purple-50 rounded-lg">
                <p className="text-sm text-purple-600 font-medium mb-1">Your Idea:</p>
                <p className="text-gray-800">
                  A platform for remote workers to find and book coworking spaces globally.
                </p>
              </div>

              {/* Matched Idea */}
              <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-blue-600 font-medium">Matched Idea:</p>
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">SK</span>
                    </div>
                    <span className="text-sm text-gray-700 font-medium">Sarah Kim</span>
                  </div>
                </div>
                <p className="text-gray-800">
                  An app that helps digital nomads find the best cafes and workspaces based on WiFi speed, noise levels, and amenities.
                </p>
              </div>

              {/* AI Analysis */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 font-medium mb-2">🤖 AI Analysis:</p>
                <p className="text-gray-700 text-sm mb-3">
                  These ideas complement each other perfectly. You focus on coworking spaces while Sarah focuses on
                  cafes and casual workspaces. Together, you could create a comprehensive platform for remote workers.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-white border border-purple-200 text-purple-700 text-xs rounded-full">
                    Database integration opportunity
                  </span>
                  <span className="px-3 py-1 bg-white border border-purple-200 text-purple-700 text-xs rounded-full">
                    Shared target audience
                  </span>
                  <span className="px-3 py-1 bg-white border border-purple-200 text-purple-700 text-xs rounded-full">
                    Technical synergy
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-3">
                <button className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg transition">
                  Connect as Co-Author
                </button>
                <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50">
                  View Profile
                </button>
                <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                  ❌
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
