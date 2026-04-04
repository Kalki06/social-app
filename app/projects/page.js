'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast, { Toaster } from 'react-hot-toast'
import NotificationBell from '@/app/components/NotificationBell'

const CATEGORY_EMOJIS = {
  'Web Dev': '🌐',
  'Mobile App': '📱',
  'AI/ML': '🤖',
  'Design': '🎨',
  'Research': '🔬',
  'Startup': '🚀',
  'Hackathon': '⚡',
  'Open Source': '💻',
  'Other': '📁',
}

const CATEGORY_COLORS = {
  'Web Dev': 'bg-blue-100 text-blue-700',
  'Mobile App': 'bg-green-100 text-green-700',
  'AI/ML': 'bg-orange-100 text-orange-700',
  'Design': 'bg-pink-100 text-pink-700',
  'Research': 'bg-cyan-100 text-cyan-700',
  'Startup': 'bg-red-100 text-red-700',
  'Hackathon': 'bg-yellow-100 text-yellow-700',
  'Open Source': 'bg-indigo-100 text-indigo-700',
  'Other': 'bg-gray-100 text-gray-700',
}

export default function ProjectsPage() {
  const router = useRouter()

  const [user, setUser] = useState(null)
  const [projects, setProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [loading, setLoading] = useState(true)

  // filter states
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSkill, setSelectedSkill] = useState('all')
  const [selectedCollege, setSelectedCollege] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [allSkills, setAllSkills] = useState([])
  const [allColleges, setAllColleges] = useState([])
  const [showFilters, setShowFilters] = useState(false)

  // navbar badge states
  const [pendingCount, setPendingCount] = useState(0)
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // bookmarks - a Set of project IDs that I have bookmarked
  // Set is like an array but each value is unique and it's fast to check if something is inside
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set())
  const [bookmarkLoading, setBookmarkLoading] = useState(null) // stores the project ID currently being toggled

  useEffect(() => {
    getUser()
    fetchProjects()
    fetchPendingInterests()
    fetchHasUnreadMessages()
    fetchBookmarks()
  }, [])

  useEffect(() => {
    filterProjects()
  }, [searchQuery, selectedSkill, selectedCollege, selectedCategory, sortBy, projects])

  async function getUser() {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  // Fetch all project IDs that I have bookmarked
  async function fetchBookmarks() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('bookmarks')
        .select('project_id')   // we only need the project ID
        .eq('user_id', user.id)

      if (error) throw error

      // Store just the IDs in a Set for fast lookup
      // e.g. bookmarkedIds.has('abc-123') returns true/false instantly
      const ids = new Set(data?.map(b => b.project_id) || [])
      setBookmarkedIds(ids)
    } catch (error) {
      console.error('Error fetching bookmarks:', error)
    }
  }

  // Toggle bookmark - if already bookmarked, remove it. If not, add it.
  async function toggleBookmark(e, projectId) {
    // Stop the click from also opening the project detail page
    e.preventDefault()
    e.stopPropagation()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast.error('Please sign in to bookmark projects')
      return
    }

    // Show loading spinner on this specific bookmark button
    setBookmarkLoading(projectId)

    try {
      if (bookmarkedIds.has(projectId)) {
        // ── REMOVE bookmark ──
        const { error } = await supabase
          .from('bookmarks')
          .delete()
          .eq('user_id', user.id)
          .eq('project_id', projectId)

        if (error) throw error

        // Update the Set by removing this project ID
        setBookmarkedIds(prev => {
          const next = new Set(prev)
          next.delete(projectId)
          return next
        })
        toast.success('Bookmark removed')

      } else {
        // ── ADD bookmark ──
        const { error } = await supabase
          .from('bookmarks')
          .insert({ user_id: user.id, project_id: projectId })

        if (error) throw error

        // Update the Set by adding this project ID
        setBookmarkedIds(prev => new Set([...prev, projectId]))
        toast.success('Project bookmarked!')
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error)
      toast.error('Failed to update bookmark')
    } finally {
      setBookmarkLoading(null)
    }
  }

  async function fetchHasUnreadMessages() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { count } = await supabase
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .eq('receiver_id', user.id)
        .is('read_at', null)
      setHasUnreadMessages((count || 0) > 0)
    } catch (error) {
      console.error('Error checking unread messages:', error)
    }
  }

  async function fetchPendingInterests() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: userProjects } = await supabase
        .from('projects').select('id').eq('creator_id', user.id)
      if (!userProjects?.length) return
      const projectIds = userProjects.map(p => p.id)
      const { data: pendingInterests } = await supabase
        .from('interests').select('id').in('project_id', projectIds).eq('status', 'pending')
      setPendingCount(pendingInterests?.length || 0)
    } catch (error) {
      console.error('Error fetching pending interests:', error)
    }
  }

  async function fetchProjects() {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          profiles:creator_id (name, college),
          project_skills (skill_name),
          interests (id)
        `)
        .eq('status', 'open')
        .order('created_at', { ascending: false })

      if (error) throw error

      setProjects(data || [])
      setFilteredProjects(data || [])

      const skills = new Set()
      data?.forEach(project => {
        project.project_skills?.forEach(skill => skills.add(skill.skill_name))
      })
      setAllSkills(Array.from(skills).sort())

      const colleges = new Set()
      data?.forEach(project => {
        if (project.profiles?.college) colleges.add(project.profiles.college)
      })
      setAllColleges(Array.from(colleges).sort())

    } catch (error) {
      console.error('Error fetching projects:', error)
      toast.error('Failed to load projects')
    } finally {
      setLoading(false)
    }
  }

  function filterProjects() {
    let filtered = [...projects]

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(project =>
        project.title?.toLowerCase().includes(query) ||
        project.description?.toLowerCase().includes(query) ||
        project.project_skills?.some(s => s.skill_name.toLowerCase().includes(query))
      )
    }

    if (selectedSkill !== 'all') {
      filtered = filtered.filter(project =>
        project.project_skills?.some(s => s.skill_name === selectedSkill)
      )
    }

    if (selectedCollege !== 'all') {
      filtered = filtered.filter(project => project.profiles?.college === selectedCollege)
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(project => project.category === selectedCategory)
    }

    if (sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    } else if (sortBy === 'oldest') {
      filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    } else if (sortBy === 'most_interested') {
      filtered.sort((a, b) => (b.interests?.length || 0) - (a.interests?.length || 0))
    }

    setFilteredProjects(filtered)
  }

  function clearAllFilters() {
    setSearchQuery('')
    setSelectedSkill('all')
    setSelectedCollege('all')
    setSelectedCategory('all')
    setSortBy('newest')
  }

  const activeFilterCount = [
    searchQuery.trim() !== '',
    selectedSkill !== 'all',
    selectedCollege !== 'all',
    selectedCategory !== 'all',
    sortBy !== 'newest',
  ].filter(Boolean).length

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-lg font-medium text-gray-600">Loading projects...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 text-gray-900">
      <Toaster position="top-center" />

      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">

            <div className="flex items-center gap-2">
              <span className="text-2xl">✨</span>
              <h1 className="text-2xl font-bold text-purple-600">Social</h1>
            </div>

            {/* Desktop links */}
            <div className="hidden sm:flex items-center gap-6">
              <NotificationBell />
              <Link href="/messages" className="text-gray-800 hover:text-purple-600 relative flex items-center gap-1">
                Messages
                {hasUnreadMessages && <span className="w-2.5 h-2.5 bg-green-500 rounded-full" />}
              </Link>
              <Link href="/feed" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">
                Feed
              </Link>
              <Link href="/profile" className="text-gray-800 hover:text-purple-600 relative">
                Profile
                {pendingCount > 0 && (
                  <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {pendingCount}
                  </span>
                )}
              </Link>
              <button onClick={signOut} className="text-gray-800 hover:text-purple-600">Sign Out</button>
            </div>

            {/* Mobile hamburger */}
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="sm:hidden p-2 rounded-md hover:bg-gray-100">
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
          </div>

          {/* Mobile dropdown */}
          {mobileMenuOpen && (
            <div className="sm:hidden border-t border-gray-200 py-3 space-y-2">
              <Link href="/messages" className="flex items-center gap-2 px-4 py-2 text-gray-800 hover:bg-purple-50 rounded-lg">
                Messages
                {hasUnreadMessages && <span className="w-2.5 h-2.5 bg-green-500 rounded-full" />}
              </Link>
              <Link href="/profile" className="block px-4 py-2 text-gray-800 hover:bg-purple-50 rounded-lg">
                Profile {pendingCount > 0 && <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{pendingCount}</span>}
              </Link>
              <button onClick={signOut} className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-purple-50 rounded-lg">Sign Out</button>
            </div>
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Discover Projects</h1>
            <p className="text-gray-600 mt-1">
              {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''} found
            </p>
          </div>
          <Link href="/create-project" className="mt-4 sm:mt-0 bg-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-700 transition">
            + Create Project
          </Link>
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2 mb-5">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
              selectedCategory === 'all'
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300'
            }`}
          >
            All
          </button>
          {Object.entries(CATEGORY_EMOJIS).map(([cat, emoji]) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(selectedCategory === cat ? 'all' : cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all border flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300'
              }`}
            >
              <span>{emoji}</span>
              <span>{cat}</span>
            </button>
          ))}
        </div>

        {/* Search bar */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search projects by title, description, or skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-5 py-3 pl-12 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <svg className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
          )}
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border font-medium text-sm transition-colors ${
              showFilters || (activeFilterCount > 0 && selectedCategory === 'all')
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
            </svg>
            Filters
            {activeFilterCount > 0 && (
              <span className="bg-white text-purple-600 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="most_interested">Most Interested</option>
          </select>

          {activeFilterCount > 0 && (
            <button onClick={clearAllFilters} className="px-4 py-2 text-sm text-red-600 font-medium border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
              Clear All
            </button>
          )}

          {selectedSkill !== 'all' && (
            <span className="flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
              Skill: {selectedSkill}
              <button onClick={() => setSelectedSkill('all')} className="ml-1 font-bold">×</button>
            </span>
          )}
          {selectedCollege !== 'all' && (
            <span className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              College: {selectedCollege}
              <button onClick={() => setSelectedCollege('all')} className="ml-1 font-bold">×</button>
            </span>
          )}
        </div>

        {/* Expanded filter panel */}
        {showFilters && (
          <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Skill</label>
              <select value={selectedSkill} onChange={(e) => setSelectedSkill(e.target.value)} className="w-full px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                <option value="all">All Skills</option>
                {allSkills.map(skill => <option key={skill} value={skill}>{skill}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by College</label>
              <select value={selectedCollege} onChange={(e) => setSelectedCollege(e.target.value)} className="w-full px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                <option value="all">All Colleges</option>
                {allColleges.map(college => <option key={college} value={college}>{college}</option>)}
              </select>
            </div>
          </div>
        )}

        {/* Projects grid */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-3">📭</div>
            <h3 className="text-2xl font-bold text-gray-700">No projects found</h3>
            <p className="text-gray-500 mb-6">
              {activeFilterCount > 0 || searchQuery ? 'Try adjusting your filters.' : 'Be the first to create a project!'}
            </p>
            {activeFilterCount > 0 && (
              <button onClick={clearAllFilters} className="mr-3 px-6 py-3 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 font-medium">Clear Filters</button>
            )}
            {!searchQuery && activeFilterCount === 0 && (
              <Link href="/create-project" className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700">Create First Project</Link>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div key={project.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition overflow-hidden flex flex-col relative">

                {/* Bookmark button - top right corner of the card */}
                {/* e.preventDefault stops the card click from opening the project page */}
                <button
                  onClick={(e) => toggleBookmark(e, project.id)}
                  disabled={bookmarkLoading === project.id}
                  className="absolute top-2 right-2 z-10 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                  title={bookmarkedIds.has(project.id) ? 'Remove bookmark' : 'Save project'}
                >
                  {bookmarkLoading === project.id ? (
                    // Spinner while toggling
                    <svg className="animate-spin w-4 h-4 text-purple-600" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : bookmarkedIds.has(project.id) ? (
                    // Filled bookmark icon = already saved
                    <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M5 3a2 2 0 00-2 2v16l7-3 7 3V5a2 2 0 00-2-2H5z" />
                    </svg>
                  ) : (
                    // Outline bookmark icon = not saved yet
                    <svg className="w-4 h-4 text-gray-400 hover:text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3a2 2 0 00-2 2v16l7-3 7 3V5a2 2 0 00-2-2H5z" />
                    </svg>
                  )}
                </button>

                {/* Cover image or placeholder */}
                {project.cover_image_url ? (
                  <img src={project.cover_image_url} alt={project.title} className="w-full h-40 object-cover" />
                ) : (
                  <div className="w-full h-40 bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center">
                    <span className="text-5xl">{CATEGORY_EMOJIS[project.category] || '🚀'}</span>
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1">

                  {/* Category badge */}
                  {project.category && (
                    <span className={`self-start px-2 py-1 rounded-full text-xs font-semibold mb-2 ${CATEGORY_COLORS[project.category] || 'bg-gray-100 text-gray-700'}`}>
                      {CATEGORY_EMOJIS[project.category]} {project.category}
                    </span>
                  )}

                  <h3 className="text-xl font-bold text-gray-900 mb-1">{project.title}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-2 flex-1">{project.description}</p>

                  {/* Skills */}
                  {project.project_skills?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {project.project_skills.slice(0, 3).map((skill, i) => (
                        <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">{skill.skill_name}</span>
                      ))}
                      {project.project_skills.length > 3 && (
                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">+{project.project_skills.length - 3} more</span>
                      )}
                    </div>
                  )}

                  {/* Creator + view button */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div>
                      <p className="font-medium text-gray-900">{project.profiles?.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-600">{project.profiles?.college || ''}</p>
                      {project.interests?.length > 0 && (
                        <p className="text-xs text-purple-600 font-medium mt-0.5">{project.interests.length} interested</p>
                      )}
                    </div>
                    <Link href={`/project/${project.id}`} className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition-colors">
                      View Details
                    </Link>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}