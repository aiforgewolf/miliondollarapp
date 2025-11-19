'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function MyIdeasPage() {
  const [ideas, setIdeas] = useState<any[]>([]);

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
                <h1 className="text-2xl font-bold text-gray-900">My Ideas</h1>
                <p className="text-sm text-gray-600">Manage your shared ideas</p>
              </div>
            </div>
            <Link
              href="/mindshare/incubators"
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg transition"
            >
              Validate with AI
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Ideas</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">💡</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Likes</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">❤️</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Matches Found</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🔗</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Connections</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">👥</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">
          <div className="flex items-center space-x-4">
            <button className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg font-medium">
              All
            </button>
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium">
              Active
            </button>
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium">
              Validated
            </button>
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium">
              Archived
            </button>
          </div>
        </div>

        {/* Ideas List */}
        {ideas.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">💡</span>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              No ideas yet
            </h3>
            <p className="text-gray-600 mb-6">
              Start sharing your ideas and connect with potential collaborators and investors.
            </p>
            <Link
              href="/mindshare"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg transition"
            >
              Share Your First Idea
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Sample Idea Card */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full">
                      Tech
                    </span>
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                      Active
                    </span>
                  </div>
                  <p className="text-gray-800 text-lg mb-2">
                    Your idea content here...
                  </p>
                  <p className="text-sm text-gray-500">Posted 2 days ago</p>
                </div>
                <div className="flex space-x-2">
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                    ✏️
                  </button>
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                    📁
                  </button>
                  <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                    🗑️
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">45</p>
                  <p className="text-sm text-gray-600">Likes</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">12</p>
                  <p className="text-sm text-gray-600">Comments</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">8</p>
                  <p className="text-sm text-gray-600">Matches</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">156</p>
                  <p className="text-sm text-gray-600">Views</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700">
                  View Matches
                </button>
                <button className="flex-1 px-4 py-2 border border-purple-600 text-purple-600 rounded-lg font-medium hover:bg-purple-50">
                  AI Validation
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
