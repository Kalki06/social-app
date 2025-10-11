'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    college: '',
    department: '',
    major: '',
    skills: []
  })

  const [skillInput, setSkillInput] = useState('')

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const addSkill = () => {
    if (skillInput.trim() && formData.skills.length < 5) {
      setFormData({
        ...formData,
        skills: [...formData.skills, skillInput.trim()]
      })
      setSkillInput('')
    }
  }

  const removeSkill = (index) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((_, i) => i !== index)
    })
  }

  const handleSkillKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addSkill()
    }
  }

  //   async function handleSignUp(e) {
  //   e.preventDefault()
  //   setLoading(true)
  //   setError('')

  //   try {
  //     // Validation
  //     if (!formData.name || !formData.college || !formData.department || !formData.major) {
  //       throw new Error('Please fill in all fields')
  //     }

  //     if (formData.skills.length < 3) {
  //       throw new Error('Please add at least 3 skills')
  //     }

  //     console.log('Starting signup process...')
  //     console.log('Email:', formData.email)

  //     // STEP 1: Create auth user with options
  //     const { data: authData, error: authError } = await supabase.auth.signUp({
  //       email: formData.email,
  //       password: formData.password,
  //       options: {
  //         emailRedirectTo: 'http://localhost:3000/projects',
  //         data: {
  //           name: formData.name,
  //           college: formData.college,
  //         }
  //       }
  //     })

  //     if (authError) {
  //       console.error('Auth error details:', authError)

  //       // Better error messages
  //       if (authError.message.includes('invalid')) {
  //         throw new Error('Please use a valid email address (try @gmail.com or @yahoo.com)')
  //       }
  //       throw authError
  //     }

  //     if (!authData.user) {
  //       throw new Error('User creation failed - no user returned')
  //     }

  //     console.log('User created:', authData.user.id)
  //     console.log('Session:', authData.session ? 'Yes' : 'No')

  //     // Check if email confirmation is required
  //     if (!authData.session) {
  //       alert('📧 Please check your email to confirm your account, then try logging in.')
  //       setIsSignUp(false) // Switch to sign in tab
  //       setLoading(false)
  //       return
  //     }

  //     // STEP 2: Wait for auth to complete
  //     await new Promise(resolve => setTimeout(resolve, 2000))

  //     // STEP 3: Create profile
  //     console.log('Creating profile...')
  //     const { error: profileError } = await supabase
  //       .from('profiles')
  //       .insert([{
  //         id: authData.user.id,
  //         email: formData.email,
  //         name: formData.name,
  //         college: formData.college,
  //         department: formData.department,
  //         major: formData.major,
  //       }])

  //     if (profileError) {
  //       console.error('Profile error:', profileError)
  //       throw new Error(`Profile creation failed: ${profileError.message}`)
  //     }

  //     console.log('Profile created successfully')

  //     // STEP 4: Add skills
  //     if (formData.skills.length > 0) {
  //       console.log('Adding skills...')
  //       const skillsData = formData.skills.map(skill => ({
  //         profile_id: authData.user.id,
  //         skill_name: skill,
  //       }))

  //       const { error: skillsError } = await supabase
  //         .from('skills')
  //         .insert(skillsData)

  //       if (skillsError) {
  //         console.error('Skills error:', skillsError)
  //         throw new Error(`Skills creation failed: ${skillsError.message}`)
  //       }

  //       console.log('Skills added successfully')
  //     }

  //     // Success!
  //     alert('✅ Account created successfully!')
  //     window.location.href = '/projects'

  //   } catch (err) {
  //     console.error('Full signup error:', err)
  //     setError(err.message || 'Failed to create account. Please try again.')
  //   } finally {
  //     setLoading(false)
  //   }
  // }

  async function handleSignUp(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Validation
      if (!formData.name || !formData.college || !formData.department || !formData.major) {
        throw new Error('Please fill in all fields')
      }

      if (formData.skills.length < 3) {
        throw new Error('Please add at least 3 skills')
      }

      console.log('Starting signup process...')

      // STEP 1: Create auth user with metadata
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            college: formData.college,
            department: formData.department,
            major: formData.major,
          }
        }
      })

      if (authError) throw authError
      if (!authData.user) throw new Error('User creation failed')

      console.log('User created:', authData.user.id)

      // Check if email confirmation is required
      if (!authData.session) {
        alert('📧 Account created! Please check your email to confirm, then sign in.')
        setIsSignUp(false)
        setLoading(false)
        return
      }

      // STEP 2: Wait for trigger to create profile
      await new Promise(resolve => setTimeout(resolve, 2000))

      // STEP 3: Verify profile was created, if not create it manually
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', authData.user.id)
        .single()

      if (!existingProfile) {
        console.log('Profile not created by trigger, creating manually...')

        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            email: formData.email,
            name: formData.name,
            college: formData.college,
            department: formData.department,
            major: formData.major,
          })

        if (profileError) throw new Error(`Profile creation failed: ${profileError.message}`)
      }

      console.log('Profile verified/created')

      // STEP 4: Add skills
      if (formData.skills.length > 0) {
        const skillsData = formData.skills.map(skill => ({
          profile_id: authData.user.id,
          skill_name: skill,
        }))

        const { error: skillsError } = await supabase
          .from('skills')
          .insert(skillsData)

        if (skillsError) throw new Error(`Skills creation failed: ${skillsError.message}`)
      }

      alert('✅ Account created successfully!')
      window.location.href = '/projects'

    } catch (err) {
      console.error('Full signup error:', err)
      setError(err.message || 'Failed to create account')
    } finally {
      setLoading(false)
    }
  }

  async function handleSignIn(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      })

      if (error) throw error

      console.log('Login successful!')
      window.location.href = '/projects'

    } catch (err) {
      console.error('Login error:', err)
      setError(err.message || 'Failed to log in')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-purple-600 mb-2">✨ Social</h1>
          <p className="text-gray-600">Connect with students to bring your ideas to life</p>
        </div>

        {/* Toggle Tabs */}
        <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(false)
              setError('')
            }}
            className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${!isSignUp
                ? 'bg-white shadow-md text-purple-600'
                : 'text-gray-600 hover:text-gray-800'
              }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsSignUp(true)
              setError('')
            }}
            className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${isSignUp
                ? 'bg-white shadow-md text-purple-600'
                : 'text-gray-600 hover:text-gray-800'
              }`}
          >
            Sign Up
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
            <p className="font-medium">Error</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={isSignUp ? handleSignUp : handleSignIn} className="space-y-4">

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 transition-all"
              placeholder="you@college.edu"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              required
              minLength={6}
              className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 transition-all"
              placeholder="••••••••"
            />
          </div>

          {/* Sign Up Additional Fields */}
          {isSignUp && (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required={isSignUp}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 transition-all"
                  placeholder="Your Full Name"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  College/University
                </label>
                <input
                  type="text"
                  name="college"
                  value={formData.college}
                  onChange={handleInputChange}
                  required={isSignUp}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 transition-all"
                  placeholder="GGSIPU"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Department
                </label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  required={isSignUp}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 transition-all"
                  placeholder="Computer Science"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Major/Program
                </label>
                <input
                  type="text"
                  name="major"
                  value={formData.major}
                  onChange={handleInputChange}
                  required={isSignUp}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 transition-all"
                  placeholder="BCA"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Skills (Add 3-5 skills)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyPress={handleSkillKeyPress}
                    className="flex-1 px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 transition-all"
                    placeholder="e.g., React, Python, Design"
                    disabled={formData.skills.length >= 5}
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    disabled={formData.skills.length >= 5 || !skillInput.trim()}
                    className="px-6 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    +
                  </button>
                </div>

                {/* Skills Display */}
                {formData.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {formData.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-medium flex items-center gap-2"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeSkill(index)}
                          className="hover:text-purple-900 font-bold text-lg leading-none"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Skill count indicator */}
                <p className="text-xs text-gray-600 mt-2 font-medium">
                  {formData.skills.length}/5 skills added
                  {formData.skills.length < 3 && (
                    <span className="text-red-600"> (minimum 3 required)</span>
                  )}
                </p>
              </div>
            </>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 px-4 py-4 bg-purple-600 text-white text-lg font-bold rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              isSignUp ? 'Create Account' : 'Sign In'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-600">
          {isSignUp ? (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setIsSignUp(false)}
                className="text-purple-600 font-semibold hover:text-purple-700"
              >
                Sign In
              </button>
            </p>
          ) : (
            <p>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => setIsSignUp(true)}
                className="text-purple-600 font-semibold hover:text-purple-700"
              >
                Sign Up
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}