'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast, { Toaster } from 'react-hot-toast'

export default function CreateProjectPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [skills, setSkills] = useState([])
  const [currentSkill, setCurrentSkill] = useState('')

  const addSkill = () => {
    if (currentSkill.trim() && skills.length < 10 && !skills.includes(currentSkill.trim())) {
      setSkills([...skills, currentSkill.trim()])
      setCurrentSkill('')
    }
  }

  const removeSkill = (index) => {
    setSkills(skills.filter((_, i) => i !== index))
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (skills.length === 0) {
      toast.error('Please add at least one required skill')
      return
    }

    setLoading(true)

    try {
      // Get current user session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      
      if (sessionError || !session) {
        toast.error('Please sign in to create a project')
        router.push('/auth')
        return
      }

      const userId = session.user.id

      console.log('Creating project with user ID:', userId) // Debug log

      // Create project
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .insert({
          creator_id: userId,
          title: title.trim(),
          description: description.trim(),
          status: 'open',
        })
        .select()
        .single()

      if (projectError) {
        console.error('Project creation error:', projectError)
        throw new Error(projectError.message)
      }

      console.log('Project created:', project) // Debug log

      // Add skills
      const skillsData = skills.map(skill => ({
        project_id: project.id,
        skill_name: skill,
      }))

      const { error: skillsError } = await supabase
        .from('project_skills')
        .insert(skillsData)

      if (skillsError) {
        console.error('Skills error:', skillsError)
        throw new Error(skillsError.message)
      }

      toast.success('Project created successfully!')
      
      // Wait a moment then redirect
      setTimeout(() => {
        router.push('/projects')
      }, 500)
    } catch (error) {
      console.error('Error creating project:', error)
      toast.error(error.message || 'Failed to create project')
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <Toaster position="top-center" />

      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/projects" className="flex items-center gap-2">
              <span className="text-2xl">✨</span>
              <h1 className="text-2xl font-bold text-purple-600">Social</h1>
            </Link>
            <Link
              href="/projects"
              className="text-gray-700 hover:text-purple-600 transition-colors font-medium"
            >
              ← Back to Projects
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Project</h1>
            <p className="text-gray-600">Share your idea and find the perfect team members</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Mobile App for Campus Food Delivery"
                className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 transition-all"
                maxLength={100}
              />
              <p className="text-xs text-gray-500 mt-1 font-medium">{title.length}/100 characters</p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Project Description *
              </label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your project idea, goals, and what you're looking to build..."
                rows={6}
                className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 resize-none transition-all"
                maxLength={1000}
              />
              <p className="text-xs text-gray-500 mt-1 font-medium">{description.length}/1000 characters</p>
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Required Skills * (Add at least 1)
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={currentSkill}
                  onChange={(e) => setCurrentSkill(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addSkill()
                    }
                  }}
                  placeholder="e.g., React, UI Design, Python"
                  className="flex-1 px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 transition-all"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  disabled={!currentSkill.trim() || skills.length >= 10}
                  className="px-6 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  + Add
                </button>
              </div>

              {/* Skills List */}
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {skills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-medium flex items-center gap-2"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(index)}
                        className="text-purple-600 hover:text-purple-900 font-bold text-lg leading-none"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <p className="text-xs text-gray-600 mt-2 font-medium">
                {skills.length}/10 skills added
                {skills.length === 0 && (
                  <span className="text-red-600"> (minimum 1 required)</span>
                )}
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading || skills.length === 0}
                className="w-full bg-purple-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating Project...
                  </span>
                ) : (
                  'Create Project'
                )}
              </button>
            </div>

            {/* Cancel */}
            <div className="text-center">
              <Link
                href="/projects"
                className="text-gray-600 hover:text-gray-900 transition-colors font-medium"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 className="font-semibold text-purple-900 mb-2">💡 Tips for a great project post:</h3>
          <ul className="text-sm text-purple-800 space-y-1 list-disc list-inside">
            <li>Use a clear, descriptive title</li>
            <li>Explain what you want to build and why</li>
            <li>Specify the skills you need help with</li>
            <li>Mention the expected timeline or commitment</li>
          </ul>
        </div>
      </div>
    </div>
  )
}