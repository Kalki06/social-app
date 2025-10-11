'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast, { Toaster } from 'react-hot-toast'

export default function ProjectsPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [projects, setProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSkill, setSelectedSkill] = useState('all')
  const [allSkills, setAllSkills] = useState([])
  const [pendingCount, setPendingCount] = useState(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    getUser()
    fetchProjects()
    fetchPendingInterests()
  }, [])

  useEffect(() => {
    filterProjects()
  }, [searchQuery, selectedSkill, projects])

  async function getUser() {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  async function fetchPendingInterests() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: userProjects } = await supabase
        .from('projects')
        .select('id')
        .eq('creator_id', user.id)

      if (!userProjects?.length) return

      const projectIds = userProjects.map(p => p.id)

      const { data: pendingInterests } = await supabase
        .from('interests')
        .select('id')
        .in('project_id', projectIds)
        .eq('status', 'pending')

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
          project_skills (skill_name)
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
    } catch (error) {
      console.error('Error fetching projects:', error)
      toast.error('Failed to load projects')
    } finally {
      setLoading(false)
    }
  }

  function filterProjects() {
    let filtered = projects

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(project => {
        const titleMatch = project.title?.toLowerCase().includes(query)
        const descriptionMatch = project.description?.toLowerCase().includes(query)
        const skillsMatch = project.project_skills?.some(skill =>
          skill.skill_name.toLowerCase().includes(query)
        )
        return titleMatch || descriptionMatch || skillsMatch
      })
    }

    if (selectedSkill !== 'all') {
      filtered = filtered.filter(project =>
        project.project_skills?.some(skill => skill.skill_name === selectedSkill)
      )
    }

    setFilteredProjects(filtered)
  }

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 flex items-center justify-center">
        <p className="text-lg font-medium">Loading projects...</p>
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

            {/* Desktop Menu */}
            <div className="hidden sm:flex items-center gap-4">
              <Link href="/messages" className="text-gray-800 hover:text-purple-600">Messages</Link>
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

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="sm:hidden p-2 rounded-md hover:bg-gray-100"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="sm:hidden border-t border-gray-200 py-3 space-y-2">
              <Link href="/messages" className="block px-4 py-2 text-gray-800 hover:bg-purple-50 rounded-lg">Messages</Link>
              <Link href="/profile" className="block px-4 py-2 text-gray-800 hover:bg-purple-50 rounded-lg">Profile</Link>
              <button onClick={signOut} className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-purple-50 rounded-lg">
                Sign Out
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Discover Projects</h1>
            <p className="text-gray-600 mt-1">Find exciting projects to collaborate on</p>
          </div>
          <Link href="/create-project" className="bg-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-700 transition">
            + Create Project
          </Link>
        </div>

        {/* Search & Filter */}
        <div className="space-y-4 mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Search projects by title, description, or skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-5 py-3 pl-12 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <svg className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {allSkills.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm font-medium text-gray-700">Filter by skill:</label>
              <select
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
                className="px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="all">All Skills</option>
                {allSkills.map(skill => (
                  <option key={skill} value={skill}>{skill}</option>
                ))}
              </select>
              {selectedSkill !== 'all' && (
                <button
                  onClick={() => setSelectedSkill('all')}
                  className="text-sm text-purple-600 hover:text-purple-700"
                >
                  Clear filter
                </button>
              )}
            </div>
          )}
        </div>

        {/* Projects */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-16 text-gray-700">
            <div className="text-6xl mb-3">📭</div>
            <h3 className="text-2xl font-bold">No projects found</h3>
            <p className="text-gray-500 mb-6">
              {searchQuery ? 'Try adjusting your search terms.' : 'Be the first to create a project!'}
            </p>
            {!searchQuery && (
              <Link href="/create-project" className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700">
                Create First Project
              </Link>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div key={project.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-1">{project.title}</h3>
                <p className="text-gray-600 mb-4 line-clamp-2">{project.description}</p>

                {project.project_skills?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.project_skills.slice(0, 3).map((skill, i) => (
                      <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                        {skill.skill_name}
                      </span>
                    ))}
                    {project.project_skills.length > 3 && (
                      <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                        +{project.project_skills.length - 3} more
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div>
                    <p className="font-medium text-gray-900">{project.profiles?.name || 'Unknown'}</p>
                    <p className="text-xs text-gray-600">{project.profiles?.college || ''}</p>
                  </div>
                  <Link href={`/project/${project.id}`} className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
