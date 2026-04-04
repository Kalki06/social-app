'use client'

import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

// ── NotificationBell component ──────────────────────────────────────────────
// Drop this into any navbar to show a bell icon with unread count badge.
// Clicking opens a dropdown showing last 10 notifications.
// Each notification links to a page. Mark All Read clears the badge.
// ────────────────────────────────────────────────────────────────────────────

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([])   // list of notifications
  const [unreadCount, setUnreadCount] = useState(0)         // how many not read yet
  const [open, setOpen] = useState(false)                   // dropdown open or closed
  const dropdownRef = useRef(null)                          // ref to detect clicks outside

  useEffect(() => {
    fetchNotifications()

    // Close dropdown if user clicks anywhere outside of it
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Fetch last 10 notifications for the logged in user
  async function fetchNotifications() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)           // only MY notifications
        .order('created_at', { ascending: false })  // newest first
        .limit(10)                         // only show last 10

      if (error) throw error

      setNotifications(data || [])

      // Count how many have not been read yet (read_at is null)
      const unread = (data || []).filter(n => !n.read_at).length
      setUnreadCount(unread)
    } catch (error) {
      console.error('Error fetching notifications:', error)
    }
  }

  // Mark ALL notifications as read when user opens the dropdown
  async function markAllRead() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      await supabase
        .from('notifications')
        .update({ read_at: new Date().toISOString() })
        .eq('user_id', user.id)
        .is('read_at', null)  // only update the unread ones

      // Update local state so badge disappears immediately
      setNotifications(prev => prev.map(n => ({ ...n, read_at: n.read_at || new Date().toISOString() })))
      setUnreadCount(0)
    } catch (error) {
      console.error('Error marking notifications as read:', error)
    }
  }

  // Format how long ago the notification was sent (e.g. "2h ago", "3d ago")
  function timeAgo(timestamp) {
    const diff = (Date.now() - new Date(timestamp)) / 1000  // difference in seconds
    if (diff < 60) return 'just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return `${Math.floor(diff / 86400)}d ago`
  }

  // Icon for each notification type
  function getIcon(type) {
    if (type === 'new_interest') return '🙋'
    if (type === 'interest_accepted') return '✅'
    if (type === 'interest_rejected') return '❌'
    return '🔔'
  }

  return (
    <div className="relative" ref={dropdownRef}>

      {/* Bell button */}
      <button
        onClick={() => {
          setOpen(!open)
          // Auto mark as read when opening dropdown
          if (!open && unreadCount > 0) markAllRead()
        }}
        className="relative p-2 text-gray-700 hover:text-purple-600 transition-colors"
        title="Notifications"
      >
        {/* Bell SVG icon */}
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>

        {/* Red badge - only shows when there are unread notifications */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50">

          {/* Dropdown header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h3 className="font-bold text-gray-900">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs text-purple-600 hover:text-purple-800 font-medium"
              >
                Mark all read
              </button>
            )}
          </div>

          {/* Notification list */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <div className="text-3xl mb-2">🔔</div>
                <p className="text-sm">No notifications yet</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <Link
                  key={notif.id}
                  href={notif.link || '/projects'}
                  onClick={() => setOpen(false)}
                  className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 ${
                    !notif.read_at ? 'bg-purple-50' : ''  // purple tint for unread
                  }`}
                >
                  {/* Notification type icon */}
                  <span className="text-xl flex-shrink-0 mt-0.5">{getIcon(notif.type)}</span>

                  <div className="flex-1 min-w-0">
                    {/* Notification message text */}
                    <p className={`text-sm leading-snug ${!notif.read_at ? 'text-gray-900 font-medium' : 'text-gray-600'}`}>
                      {notif.message}
                    </p>
                    {/* Time ago */}
                    <p className="text-xs text-gray-400 mt-1">{timeAgo(notif.created_at)}</p>
                  </div>

                  {/* Blue dot for unread */}
                  {!notif.read_at && (
                    <span className="w-2 h-2 bg-purple-500 rounded-full flex-shrink-0 mt-2" />
                  )}
                </Link>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-2 border-t border-gray-100 text-center">
              <button
                onClick={() => { fetchNotifications(); setOpen(false) }}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                Refresh
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}