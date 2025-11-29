import { useEffect, useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import {
  Sparkles,
  Calendar,
  TrendingUp,
  FileText,
  Settings,
  CreditCard,
  LogOut,
} from 'lucide-react'

interface Subscription {
  id: string
  status: string | null
  currentPeriodEnd: string | null
  cancelAtPeriodEnd: boolean
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState(true)
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      fetchSubscription()
    }
  }, [session])

  const fetchSubscription = async () => {
    try {
      const response = await fetch('/api/stripe/subscription')
      const data = await response.json()
      setSubscription(data.subscription)
    } catch (error) {
      console.error('Error fetching subscription:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubscribe = async () => {
    setCheckoutLoading(true)
    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()

      if (data.url) {
        window.location.href = data.url
      } else {
        alert('Error creating checkout session')
      }
    } catch (error) {
      console.error('Checkout error:', error)
      alert('Error starting checkout')
    } finally {
      setCheckoutLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Sparkles className="h-12 w-12 text-primary-600 animate-pulse mx-auto" />
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  const hasActiveSubscription = subscription?.status === 'active'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Sparkles className="h-8 w-8 text-primary-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">
                AI Content Planner
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {session?.user?.email}
              </span>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Subscription Required Message */}
        {!hasActiveSubscription && (
          <div className="mb-8 bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-lg">
            <div className="flex items-start">
              <CreditCard className="h-6 w-6 text-yellow-400 mr-3 mt-1" />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                  Subscription Required
                </h3>
                <p className="text-yellow-700 mb-4">
                  Subscribe to AI Content Planner Pro to unlock all features and
                  start planning your content with AI.
                </p>
                <button
                  onClick={handleSubscribe}
                  disabled={checkoutLoading}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-md font-medium disabled:opacity-50"
                >
                  {checkoutLoading ? 'Loading...' : 'Subscribe Now - $29/month'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {session?.user?.name || 'User'}!
          </h1>
          {hasActiveSubscription && (
            <p className="text-gray-600">
              Your subscription is active. Enjoy all premium features.
            </p>
          )}
        </div>

        {/* Stats Grid */}
        {hasActiveSubscription ? (
          <>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-600">
                    Content Plans
                  </h3>
                  <FileText className="h-5 w-5 text-primary-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">12</p>
                <p className="text-sm text-green-600 mt-2">+3 this week</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-600">
                    Scheduled Posts
                  </h3>
                  <Calendar className="h-5 w-5 text-primary-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">47</p>
                <p className="text-sm text-green-600 mt-2">Next: Tomorrow</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-600">
                    Engagement Rate
                  </h3>
                  <TrendingUp className="h-5 w-5 text-primary-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">8.4%</p>
                <p className="text-sm text-green-600 mt-2">+2.1% increase</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Quick Actions
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <button className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-primary-600 transition">
                  <Sparkles className="h-6 w-6 text-primary-600" />
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">
                      Generate Content Ideas
                    </h3>
                    <p className="text-sm text-gray-600">
                      AI-powered suggestions for your next post
                    </p>
                  </div>
                </button>

                <button className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-primary-600 transition">
                  <Calendar className="h-6 w-6 text-primary-600" />
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">
                      Schedule Content
                    </h3>
                    <p className="text-sm text-gray-600">
                      Add new posts to your calendar
                    </p>
                  </div>
                </button>

                <button className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-primary-600 transition">
                  <TrendingUp className="h-6 w-6 text-primary-600" />
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">
                      View Analytics
                    </h3>
                    <p className="text-sm text-gray-600">
                      Track your content performance
                    </p>
                  </div>
                </button>

                <button className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-primary-600 transition">
                  <Settings className="h-6 w-6 text-primary-600" />
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Settings</h3>
                    <p className="text-sm text-gray-600">
                      Manage your account and preferences
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Recent Content */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Recent Content Plans
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Social Media Campaign Q1
                    </h3>
                    <p className="text-sm text-gray-600">
                      Created 2 days ago • 15 posts scheduled
                    </p>
                  </div>
                  <button className="text-primary-600 hover:text-primary-700 font-medium">
                    View
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Blog Content Calendar
                    </h3>
                    <p className="text-sm text-gray-600">
                      Created 5 days ago • 8 posts scheduled
                    </p>
                  </div>
                  <button className="text-primary-600 hover:text-primary-700 font-medium">
                    View
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Sparkles className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Premium Features Locked
            </h2>
            <p className="text-gray-600 mb-6">
              Subscribe to access the AI Content Planner dashboard and all premium
              features.
            </p>
            <button
              onClick={handleSubscribe}
              disabled={checkoutLoading}
              className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-lg font-semibold disabled:opacity-50"
            >
              {checkoutLoading ? 'Loading...' : 'Subscribe Now'}
            </button>
          </div>
        )}

        {/* Subscription Info */}
        {subscription && (
          <div className="mt-8 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Subscription Status
            </h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span
                  className={`font-semibold ${
                    subscription.status === 'active'
                      ? 'text-green-600'
                      : 'text-yellow-600'
                  }`}
                >
                  {subscription.status?.toUpperCase() || 'INACTIVE'}
                </span>
              </div>
              {subscription.currentPeriodEnd && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Next billing date:</span>
                  <span className="font-semibold text-gray-900">
                    {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
