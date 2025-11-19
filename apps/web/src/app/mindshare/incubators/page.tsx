'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function IncubatorsPage() {
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'pro' | 'enterprise'>('pro');

  const plans = {
    basic: {
      name: 'Basic Incubator',
      price: 29,
      maxIdeas: 1,
      features: [
        'AI validation for 1 idea',
        'Basic market analysis',
        'SWOT analysis',
        'Email support',
      ],
    },
    pro: {
      name: 'Pro Incubator',
      price: 99,
      maxIdeas: 5,
      features: [
        'AI validation for up to 5 ideas',
        'Comprehensive market research',
        'Competitor analysis',
        'SWOT & risk analysis',
        'Growth roadmap',
        'Priority email support',
        'VC matching',
      ],
      popular: true,
    },
    enterprise: {
      name: 'Enterprise Incubator',
      price: 299,
      maxIdeas: 20,
      features: [
        'AI validation for up to 20 ideas',
        'Deep market research',
        'Comprehensive competitor analysis',
        'Advanced SWOT & risk analysis',
        'Detailed growth roadmap',
        'Financial projections',
        'VC introductions',
        'Dedicated support',
        '1-on-1 consultation call',
      ],
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-3">
            <Link
              href="/mindshare"
              className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center"
            >
              <span className="text-white text-xl">←</span>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">AI Incubator</h1>
              <p className="text-sm text-gray-600">
                Validate your ideas with comprehensive AI analysis
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl shadow-xl p-8 mb-12 text-white">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold mb-4">
              Turn Your Ideas Into Reality
            </h2>
            <p className="text-lg text-purple-100 mb-6">
              Get comprehensive AI-powered analysis, market research, competitor insights, and a
              detailed roadmap to bring your ideas to life. Connect with VCs and investors who
              are looking for ideas like yours.
            </p>
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🤖</span>
                <span>AI-Powered Analysis</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl">📊</span>
                <span>Market Research</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl">💰</span>
                <span>VC Matching</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Plans */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-center text-gray-900 mb-2">
            Choose Your Plan
          </h3>
          <p className="text-center text-gray-600 mb-8">
            Select the plan that best fits your needs
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(plans).map(([key, plan]) => (
              <div
                key={key}
                className={`bg-white rounded-2xl shadow-lg p-6 relative ${
                  plan.popular ? 'ring-2 ring-purple-600' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="px-4 py-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-medium rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <h4 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h4>
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold text-gray-900">${plan.price}</span>
                    <span className="text-gray-600 ml-2">/ session</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    Up to {plan.maxIdeas} idea{plan.maxIdeas > 1 ? 's' : ''}
                  </p>
                </div>

                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <svg
                        className="w-5 h-5 text-green-500 mr-2 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-sm text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setSelectedPlan(key as any)}
                  className={`w-full px-6 py-3 rounded-lg font-medium transition ${
                    plan.popular
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-lg'
                      : 'border-2 border-purple-600 text-purple-600 hover:bg-purple-50'
                  }`}
                >
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Features Grid */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            What You'll Get
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">🎯</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Feasibility Score</h4>
                <p className="text-sm text-gray-600">
                  AI-calculated score on how practical and achievable your idea is
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">📈</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Market Potential</h4>
                <p className="text-sm text-gray-600">
                  Analysis of market size, growth trends, and opportunities
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">⚔️</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Competitive Edge</h4>
                <p className="text-sm text-gray-600">
                  How differentiated your idea is from existing solutions
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">💰</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Monetization Score</h4>
                <p className="text-sm text-gray-600">
                  Evaluation of revenue model clarity and viability
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">⚠️</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Risk Analysis</h4>
                <p className="text-sm text-gray-600">
                  Identification of potential challenges and mitigation strategies
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">🗺️</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Growth Roadmap</h4>
                <p className="text-sm text-gray-600">
                  Step-by-step milestones for the first 6-12 months
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl shadow-xl p-8 text-white text-center">
          <h3 className="text-2xl font-bold mb-2">Ready to Validate Your Ideas?</h3>
          <p className="text-purple-100 mb-6">
            Join hundreds of entrepreneurs who have validated and launched their ideas with our AI Incubator
          </p>
          <button className="px-8 py-3 bg-white text-purple-600 rounded-lg font-bold hover:shadow-lg transition">
            Start Your Incubator Session
          </button>
        </div>
      </div>
    </div>
  );
}
