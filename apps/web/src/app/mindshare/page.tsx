'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function MindSharePage() {
  const [newIdea, setNewIdea] = useState('');
  const [ideas, setIdeas] = useState<any[]>([]);

  const handleSubmitIdea = async () => {
    if (!newIdea.trim() || newIdea.length > 200) return;

    // TODO: Call API to create idea
    console.log('Submitting idea:', newIdea);
    setNewIdea('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl font-bold">💡</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  MindShare
                </h1>
                <p className="text-sm text-gray-600">Share ideas, find collaborators</p>
              </div>
            </div>
            <nav className="flex items-center space-x-4">
              <Link
                href="/mindshare/my-ideas"
                className="text-gray-700 hover:text-purple-600 font-medium"
              >
                My Ideas
              </Link>
              <Link
                href="/mindshare/matches"
                className="text-gray-700 hover:text-purple-600 font-medium"
              >
                Matches
              </Link>
              <Link
                href="/mindshare/connections"
                className="text-gray-700 hover:text-purple-600 font-medium"
              >
                Connections
              </Link>
              <Link
                href="/mindshare/incubators"
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg transition"
              >
                AI Incubator
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Create Idea Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Share your idea</h2>
          <div className="space-y-4">
            <div>
              <textarea
                value={newIdea}
                onChange={(e) => setNewIdea(e.target.value)}
                placeholder="What's your big idea? (max 200 characters)"
                maxLength={200}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              />
              <div className="flex items-center justify-between mt-2">
                <span className={`text-sm ${newIdea.length > 180 ? 'text-red-500' : 'text-gray-500'}`}>
                  {newIdea.length}/200 characters
                </span>
                <button
                  onClick={handleSubmitIdea}
                  disabled={!newIdea.trim() || newIdea.length > 200}
                  className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Share Idea
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Feed Filters */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">
          <div className="flex items-center space-x-4 overflow-x-auto">
            <button className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg font-medium whitespace-nowrap">
              All Ideas
            </button>
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">
              Tech
            </button>
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">
              Finance
            </button>
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">
              Health
            </button>
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">
              Social
            </button>
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium whitespace-nowrap">
              Trending
            </button>
          </div>
        </div>

        {/* Ideas Feed */}
        <div className="space-y-4">
          {/* Empty State */}
          {ideas.length === 0 && (
            <div className="bg-white rounded-xl shadow-md p-12 text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">💡</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No ideas yet
              </h3>
              <p className="text-gray-600">
                Be the first to share an idea! The community is waiting.
              </p>
            </div>
          )}

          {/* Sample Idea Card (for demonstration) */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold">JD</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">John Doe</h3>
                    <p className="text-sm text-gray-500">2 hours ago</p>
                  </div>
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full">
                    Tech
                  </span>
                </div>
                <p className="text-gray-800 mb-4">
                  A platform that connects remote workers with coworking spaces globally, with AI-powered space recommendations based on work style.
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <button className="flex items-center space-x-1 hover:text-purple-600">
                      <span>❤️</span>
                      <span>24</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-purple-600">
                      <span>💬</span>
                      <span>8</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-purple-600">
                      <span>🔗</span>
                      <span>3 matches</span>
                    </button>
                  </div>
                  <button className="px-4 py-2 text-purple-600 hover:bg-purple-50 rounded-lg font-medium text-sm">
                    Connect
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
