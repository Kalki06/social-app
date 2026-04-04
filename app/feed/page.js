'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast, { Toaster } from 'react-hot-toast'
import NotificationBell from '@/app/components/NotificationBell'

export default function FeedPage() {
  const router = useRouter()

  const [user, setUser] = useState(null)
  // feedItems = all activity from everyone (global feed)
  const [feedItems, setFeedItems] = useState([])
  // loading = true while fetching
  const [loading, setLoading] = useState(true)
  // activeTab = 'global' shows everyone's activity, 'mine' shows only my activity
  const [activeTab, setActiveTab] = useState('global')
  // unreadMessages = for the navbar dot
  const [unreadMessages, setUnreadMessages] = useState(false)
  // pendingInterests = for the profile badge
  const [pendingInterests, setPendingInterests] = useState(0)

  useEffect(() => {
    fetchFeed()
  }, [])

  async function fetchFeed() {
    try {
      // Get who is logged in
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }
      setUser(user)

      // Fetch activity feed — join the user's profile so we can show their name + avatar
      // Order newest first so most recent activity is at the top
      const { data: feedData, error } = await supabase
        .from('activity_feed')
        .select(`
          *,
          profile:user_id (id, name, avatar_url, college)
        `)
        .order('created_at', { ascending: false })
        .limit(100) // cap at 100 items so page doesn't get too long

      if (error) throw error
      setFeedItems(feedData || [])

      // Check for unread messages (for navbar dot)
      const { data: unreadData } = await supabase
        .from('messages')
        .select('id')
        .eq('receiver_id', user.id)
        .is('read_at', null)
      setUnreadMessages((unreadData || []).length > 0)

      // Check pending interests on my projects (for profile badge)
      const { data: myProjects } = await supabase
        .from('projects').select('id').eq('creator_id', user.id)
      if (myProjects && myProjects.length > 0) {
        const projectIds = myProjects.map(p => p.id)
        const { data: pendingData } = await supabase
          .from('interests').select('id')
          .in('project_id', projectIds).eq('status', 'pending')
        setPendingInterests((pendingData || []).length)
      }

    } catch (error) {
      console.error('Error fetching feed:', error)
      toast.error('Failed to load activity feed')
    } finally {
      setLoading(false)
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  // ── TIME AGO HELPER ───────────────────────────────────────────────────────
  function timeAgo(dateStr) {
    const seconds = Math.floor((new Date() - new Date(dateStr)) / 1000)
    if (seconds < 60) return 'just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  // ── ACTIVITY TYPE CONFIG ──────────────────────────────────────────────────
  // Maps each activity type to an emoji + color for the icon dot
  function getActivityConfig(type) {
    const configs = {
      'new_project':           { emoji: '🚀', color: 'bg-purple-100 text-purple-600', label: 'New Project' },
      'joined_project':        { emoji: '🤝', color: 'bg-green-100 text-green-600',   label: 'Joined Project' },
      'expressed_interest':    { emoji: '✋', color: 'bg-blue-100 text-blue-600',     label: 'Expressed Interest' },
      'accepted_collaborator': { emoji: '✅', color: 'bg-green-100 text-green-600',   label: 'Accepted' },
      'project_update':        { emoji: '📢', color: 'bg-yellow-100 text-yellow-600', label: 'Update' },
      'new_review':            { emoji: '⭐', color: 'bg-yellow-100 text-yellow-600', label: 'Review' },
    }
    // Return config for this type, or a generic fallback
    return configs[type] || { emoji: '📌', color: 'bg-gray-100 text-gray-600', label: 'Activity' }
  }

  // ── FILTER ITEMS BASED ON ACTIVE TAB ─────────────────────────────────────
  // 'global' = show all activity
  // 'mine'   = show only activity where user_id matches the logged-in user
  const displayedItems = activeTab === 'mine'
    ? feedItems.filter(item => item.user_id === user?.id)
    : feedItems

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading feed...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <Toaster position="top-center" />

      {/* ── NAVBAR ── */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/projects" className="flex items-center gap-2">
              <span className="text-2xl">✨</span>
              <h1 className="text-2xl font-bold text-purple-600">Social</h1>
            </Link>

            {/* Desktop nav links */}
            <div className="hidden md:flex items-center gap-6">
                <NotificationBell />
              <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">
                Projects
              </Link>

              {/* Messages link with unread dot */}
              <Link href="/messages" className="relative text-gray-700 hover:text-purple-600 transition-colors font-medium">
                Messages
                {unreadMessages && (
                  <span className="absolute -top-1 -right-2 w-2 h-2 bg-green-500 rounded-full" />
                )}
              </Link>

              {/* Activity Feed — highlighted since we're on it */}
              <Link href="/feed" className="text-purple-600 font-bold border-b-2 border-purple-600 pb-0.5">
                Feed
              </Link>


              {/* Profile with pending badge */}
              <Link href="/profile" className="relative text-gray-700 hover:text-purple-600 transition-colors font-medium">
                Profile
                {pendingInterests > 0 && (
                  <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {pendingInterests}
                  </span>
                )}
              </Link>

              <button onClick={signOut} className="text-gray-700 hover:text-red-600 transition-colors font-medium">
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── PAGE HEADER ── */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">🌐 Activity Feed</h1>
          <p className="text-gray-500">See what everyone in the community is up to</p>
        </div>

        {/* ── TABS: Global / My Activity ── */}
        <div className="flex gap-2 mb-6 bg-white rounded-xl p-1.5 shadow-sm border border-gray-100 w-fit">
          <button
            onClick={() => setActiveTab('global')}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'global'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            🌐 Global Feed
          </button>
          <button
            onClick={() => setActiveTab('mine')}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'mine'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            👤 My Activity
          </button>
        </div>

        {/* ── FEED LIST ── */}
        {displayedItems.length === 0 ? (
          // Empty state
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <div className="text-6xl mb-4">
              {activeTab === 'mine' ? '😶' : '🌱'}
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {activeTab === 'mine' ? 'No activity yet' : 'Feed is empty'}
            </h3>
            <p className="text-gray-500 mb-6">
              {activeTab === 'mine'
                ? 'Start by creating a project or expressing interest in one!'
                : 'Be the first! Create a project or express interest in one.'}
            </p>
            <Link href="/projects"
              className="inline-block bg-purple-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-purple-700 transition-colors">
              Browse Projects
            </Link>
          </div>
        ) : (
          // Timeline
          <div className="relative">
            {/* Vertical connecting line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />

            <div className="space-y-4">
              {displayedItems.map((item) => {
                const config = getActivityConfig(item.type)

                return (
                  <div key={item.id} className="relative flex gap-4 pl-16">

                    {/* Activity type icon — sits on the timeline line */}
                    <div className={`absolute left-3 top-3 w-7 h-7 rounded-full flex items-center justify-center text-sm border-2 border-white shadow ${config.color}`}>
                      {config.emoji}
                    </div>

                    {/* Feed card */}
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start gap-3">

                        {/* User avatar */}
                        {item.profile?.avatar_url ? (
                          <img src={item.profile.avatar_url} alt={item.profile?.name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-gray-100 flex-shrink-0" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-bold text-white">
                              {item.profile?.name?.charAt(0).toUpperCase() || 'U'}
                            </span>
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          {/* Activity message */}
                          <p className="text-gray-800 text-sm leading-relaxed">
                            {item.message}
                          </p>

                          {/* Bottom row: college + time + activity type badge */}
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            {item.profile?.college && (
                              <span className="text-xs text-gray-400">{item.profile.college}</span>
                            )}
                            <span className="text-gray-300 text-xs">•</span>
                            <span className="text-xs text-gray-400">{timeAgo(item.created_at)}</span>
                            <span className="text-gray-300 text-xs">•</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${config.color}`}>
                              {config.label}
                            </span>
                          </div>
                        </div>

                        {/* Clickable arrow — only if there's a link */}
                        {item.link && (
                          <Link href={item.link}
                            className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-purple-50 hover:text-purple-600 text-gray-400 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* End of feed message */}
            <div className="mt-8 text-center">
              <p className="text-gray-400 text-sm">
                {displayedItems.length >= 100
                  ? 'Showing the latest 100 activities'
                  : `${displayedItems.length} activit${displayedItems.length === 1 ? 'y' : 'ies'} total`}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}