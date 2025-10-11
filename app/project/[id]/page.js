// 'use client'

// import { useEffect, useState } from 'react'
// import { supabase } from '@/lib/supabase'
// import { useRouter, useParams } from 'next/navigation'
// import Link from 'next/link'
// import toast, { Toaster } from 'react-hot-toast'

// export default function ProjectDetailPage() {
//   const router = useRouter()
//   const params = useParams()
//   const projectId = params.id
  
//   const [user, setUser] = useState(null)
//   const [project, setProject] = useState(null)
//   const [creator, setCreator] = useState(null)
//   const [skills, setSkills] = useState([])
//   const [interests, setInterests] = useState([])
//   const [hasExpressedInterest, setHasExpressedInterest] = useState(false)
//   const [loading, setLoading] = useState(true)
//   const [actionLoading, setActionLoading] = useState(false)

//   useEffect(() => {
//     if (projectId) {
//       getUser()
//       fetchProjectDetails()
//     }
//   }, [projectId])

//   async function getUser() {
//     const { data: { user } } = await supabase.auth.getUser()
//     setUser(user)
//   }

//   async function fetchProjectDetails() {
//     try {
//       // Fetch project
//       const { data: projectData, error: projectError } = await supabase
//         .from('projects')
//         .select('*')
//         .eq('id', projectId)
//         .single()

//       if (projectError) throw projectError
//       setProject(projectData)

//       // Fetch creator profile
//       const { data: creatorData, error: creatorError } = await supabase
//         .from('profiles')
//         .select('*')
//         .eq('id', projectData.creator_id)
//         .single()

//       if (creatorError) throw creatorError
//       setCreator(creatorData)

//       // Fetch skills
//       const { data: skillsData, error: skillsError } = await supabase
//         .from('project_skills')
//         .select('*')
//         .eq('project_id', projectId)

//       if (skillsError) throw skillsError
//       setSkills(skillsData || [])

//       // Fetch interests (for creator view)
//       const { data: { user } } = await supabase.auth.getUser()
      
//       if (user && projectData.creator_id === user.id) {
//         const { data: interestsData, error: interestsError } = await supabase
//           .from('interests')
//           .select(`
//             *,
//             profiles:user_id (name, email, college, department, major)
//           `)
//           .eq('project_id', projectId)

//         if (!interestsError) {
//           setInterests(interestsData || [])
//         }
//       }

//       // Check if current user has expressed interest
//       if (user) {
//         const { data: userInterest } = await supabase
//           .from('interests')
//           .select('*')
//           .eq('project_id', projectId)
//           .eq('user_id', user.id)
//           .single()

//         setHasExpressedInterest(!!userInterest)
//       }

//     } catch (error) {
//       console.error('Error fetching project:', error)
//       toast.error('Failed to load project details')
//     } finally {
//       setLoading(false)
//     }
//   }

//   async function handleExpressInterest() {
//     if (!user) {
//       toast.error('Please sign in to express interest')
//       return
//     }

//     setActionLoading(true)

//     try {
//       const { error } = await supabase
//         .from('interests')
//         .insert({
//           project_id: projectId,
//           user_id: user.id,
//           status: 'pending',
//         })

//       if (error) throw error

//       toast.success('Interest expressed successfully!')
//       setHasExpressedInterest(true)
//       fetchProjectDetails()
//     } catch (error) {
//       console.error('Error expressing interest:', error)
//       toast.error(error.message || 'Failed to express interest')
//     } finally {
//       setActionLoading(false)
//     }
//   }

//   async function handleUpdateInterest(interestId, newStatus) {
//     setActionLoading(true)

//     try {
//       const { error } = await supabase
//         .from('interests')
//         .update({ status: newStatus })
//         .eq('id', interestId)

//       if (error) throw error

//       toast.success(`Interest ${newStatus}!`)
//       fetchProjectDetails()
//     } catch (error) {
//       console.error('Error updating interest:', error)
//       toast.error('Failed to update interest')
//     } finally {
//       setActionLoading(false)
//     }
//   }

//   async function handleCloseProject() {
//     if (!confirm('Are you sure you want to close this project?')) return

//     setActionLoading(true)

//     try {
//       const { error } = await supabase
//         .from('projects')
//         .update({ status: 'closed' })
//         .eq('id', projectId)

//       if (error) throw error

//       toast.success('Project closed successfully!')
//       setProject({ ...project, status: 'closed' })
//     } catch (error) {
//       console.error('Error closing project:', error)
//       toast.error('Failed to close project')
//     } finally {
//       setActionLoading(false)
//     }
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
//           <p className="text-gray-600">Loading project...</p>
//         </div>
//       </div>
//     )
//   }

//   if (!project) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-center">
//           <p className="text-xl text-gray-600">Project not found</p>
//           <Link href="/projects" className="text-purple-600 hover:underline mt-4 inline-block">
//             ← Back to Projects
//           </Link>
//         </div>
//       </div>
//     )
//   }

//   const isCreator = user && project.creator_id === user.id

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
//       <Toaster position="top-center" />

//       {/* Navbar */}
//       <nav className="bg-white shadow-sm border-b border-gray-200">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between items-center h-16">
//             <Link href="/projects" className="flex items-center gap-2">
//               <span className="text-2xl">✨</span>
//               <h1 className="text-2xl font-bold text-purple-600">Social</h1>
//             </Link>
//             <Link
//               href="/projects"
//               className="text-gray-700 hover:text-purple-600 transition-colors"
//             >
//               ← Back to Projects
//             </Link>
//           </div>
//         </div>
//       </nav>

//       <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* Project Details Card */}
//         <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
//           {/* Status Badge */}
//           <div className="flex items-center justify-between mb-6">
//             <span className={`px-4 py-2 rounded-full text-sm font-medium ${
//               project.status === 'open' 
//                 ? 'bg-green-100 text-green-700' 
//                 : 'bg-gray-100 text-gray-700'
//             }`}>
//               {project.status === 'open' ? '🟢 Open' : '⚫ Closed'}
//             </span>
//             {isCreator && project.status === 'open' && (
//               <button
//                 onClick={handleCloseProject}
//                 disabled={actionLoading}
//                 className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
//               >
//                 Close Project
//               </button>
//             )}
//           </div>

//           {/* Title */}
//           <h1 className="text-4xl font-bold text-gray-900 mb-4">
//             {project.title}
//           </h1>

//           {/* Creator Info */}
//           <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
//             <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
//               <span className="text-xl font-bold text-purple-600">
//                 {creator?.name?.charAt(0) || 'U'}
//               </span>
//             </div>
//             <div>
//               <p className="font-medium text-gray-900">{creator?.name}</p>
//               <p className="text-sm text-gray-600">{creator?.college}</p>
//               <p className="text-xs text-gray-500">{creator?.department} • {creator?.major}</p>
//             </div>
//           </div>

//           {/* Description */}
//           <div className="mb-6">
//             <h2 className="text-xl font-bold text-gray-900 mb-3">About this project</h2>
//             <p className="text-gray-700 whitespace-pre-line leading-relaxed">
//               {project.description}
//             </p>
//           </div>

//           {/* Required Skills */}
//           <div className="mb-8">
//             <h2 className="text-xl font-bold text-gray-900 mb-3">Required Skills</h2>
//             <div className="flex flex-wrap gap-2">
//               {skills.map((skill, index) => (
//                 <span
//                   key={index}
//                   className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium"
//                 >
//                   {skill.skill_name}
//                 </span>
//               ))}
//             </div>
//           </div>

//           {/* Action Button for Non-Creators */}
//           {!isCreator && project.status === 'open' && (
//             <button
//               onClick={handleExpressInterest}
//               disabled={hasExpressedInterest || actionLoading}
//               className="w-full bg-purple-600 text-white py-4 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
//             >
//               {actionLoading 
//                 ? 'Processing...' 
//                 : hasExpressedInterest 
//                   ? '✓ Interest Expressed' 
//                   : 'Express Interest'}
//             </button>
//           )}
//         </div>

//         {/* Interested Users (Creator View) */}
//         {isCreator && interests.length > 0 && (
//           <div className="bg-white rounded-2xl shadow-xl p-8">
//             <h2 className="text-2xl font-bold text-gray-900 mb-6">
//               Interested Users ({interests.length})
//             </h2>
//             <div className="space-y-4">
//               {interests.map((interest) => (
//                 <div
//                   key={interest.id}
//                   className="border border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors"
//                 >
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-4">
//                       <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
//                         <span className="text-xl font-bold text-blue-600">
//                           {interest.profiles?.name?.charAt(0) || 'U'}
//                         </span>
//                       </div>
//                       <div>
//                         <p className="font-medium text-gray-900">{interest.profiles?.name}</p>
//                         <p className="text-sm text-gray-600">{interest.profiles?.email}</p>
//                         <p className="text-xs text-gray-500">
//                           {interest.profiles?.college} • {interest.profiles?.department}
//                         </p>
//                         <span className={`inline-block mt-1 px-2 py-1 rounded text-xs font-medium ${
//                           interest.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
//                           interest.status === 'accepted' ? 'bg-green-100 text-green-700' :
//                           'bg-red-100 text-red-700'
//                         }`}>
//                           {interest.status}
//                         </span>
//                       </div>
//                     </div>
//                     {interest.status === 'pending' && (
//                       <div className="flex gap-2">
//                         <button
//                           onClick={() => handleUpdateInterest(interest.id, 'accepted')}
//                           disabled={actionLoading}
//                           className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
//                         >
//                           Accept
//                         </button>
//                         <button
//                           onClick={() => handleUpdateInterest(interest.id, 'rejected')}
//                           disabled={actionLoading}
//                           className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
//                         >
//                           Reject
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}

//         {/* Empty State for Creator */}
//         {isCreator && interests.length === 0 && (
//           <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
//             <div className="text-6xl mb-4">👥</div>
//             <h3 className="text-xl font-bold text-gray-900 mb-2">No interested users yet</h3>
//             <p className="text-gray-600">
//               When people express interest in your project, they'll appear here.
//             </p>
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }

'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import toast, { Toaster } from 'react-hot-toast'

export default function ProjectDetailPage() {
  const router = useRouter()
  const params = useParams()
  const projectId = params.id
  
  const [user, setUser] = useState(null)
  const [project, setProject] = useState(null)
  const [creator, setCreator] = useState(null)
  const [skills, setSkills] = useState([])
  const [interests, setInterests] = useState([])
  const [hasExpressedInterest, setHasExpressedInterest] = useState(false)
  const [interestStatus, setInterestStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (projectId) {
      getUser()
      fetchProjectDetails()
    }
  }, [projectId])

  async function getUser() {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  async function fetchProjectDetails() {
    try {
      // Fetch project
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single()

      if (projectError) throw projectError
      setProject(projectData)

      // Fetch creator profile
      const { data: creatorData, error: creatorError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', projectData.creator_id)
        .single()

      if (creatorError) throw creatorError
      setCreator(creatorData)

      // Fetch skills
      const { data: skillsData, error: skillsError } = await supabase
        .from('project_skills')
        .select('*')
        .eq('project_id', projectId)

      if (skillsError) throw skillsError
      setSkills(skillsData || [])

      // Fetch interests (for creator view)
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user && projectData.creator_id === user.id) {
        const { data: interestsData, error: interestsError } = await supabase
          .from('interests')
          .select(`
            *,
            profiles:user_id (name, email, college, department, major)
          `)
          .eq('project_id', projectId)

        if (!interestsError) {
          setInterests(interestsData || [])
        }
      }

      // Check if current user has expressed interest
      if (user) {
        const { data: userInterest } = await supabase
          .from('interests')
          .select('*')
          .eq('project_id', projectId)
          .eq('user_id', user.id)
          .single()

        setHasExpressedInterest(!!userInterest)
      }

    } catch (error) {
      console.error('Error fetching project:', error)
      toast.error('Failed to load project details')
    } finally {
      setLoading(false)
    }
  }

  async function handleExpressInterest() {
    if (!user) {
      toast.error('Please sign in to express interest')
      return
    }

    setActionLoading(true)

    try {
      const { error } = await supabase
        .from('interests')
        .insert({
          project_id: projectId,
          user_id: user.id,
          status: 'pending',
        })

      if (error) throw error

      toast.success('Interest expressed successfully!')
      setHasExpressedInterest(true)
      fetchProjectDetails()
    } catch (error) {
      console.error('Error expressing interest:', error)
      toast.error(error.message || 'Failed to express interest')
    } finally {
      setActionLoading(false)
    }
  }

  async function handleUpdateInterest(interestId, newStatus) {
    setActionLoading(true)

    try {
      const { error } = await supabase
        .from('interests')
        .update({ status: newStatus })
        .eq('id', interestId)

      if (error) throw error

      toast.success(`Interest ${newStatus}!`)
      fetchProjectDetails()
    } catch (error) {
      console.error('Error updating interest:', error)
      toast.error('Failed to update interest')
    } finally {
      setActionLoading(false)
    }
  }

  async function handleCloseProject() {
    if (!confirm('Are you sure you want to close this project?')) return

    setActionLoading(true)

    try {
      const { error } = await supabase
        .from('projects')
        .update({ status: 'closed' })
        .eq('id', projectId)

      if (error) throw error

      toast.success('Project closed successfully!')
      setProject({ ...project, status: 'closed' })
    } catch (error) {
      console.error('Error closing project:', error)
      toast.error('Failed to close project')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading project...</p>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600">Project not found</p>
          <Link href="/projects" className="text-purple-600 hover:underline mt-4 inline-block">
            ← Back to Projects
          </Link>
        </div>
      </div>
    )
  }

  const isCreator = user && project.creator_id === user.id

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
              className="text-gray-700 hover:text-purple-600 transition-colors"
            >
              ← Back to Projects
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Project Details Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          {/* Status Badge */}
          <div className="flex items-center justify-between mb-6">
            <span className={`px-4 py-2 rounded-full text-sm font-medium ${
              project.status === 'open' 
                ? 'bg-green-100 text-green-700' 
                : 'bg-gray-100 text-gray-700'
            }`}>
              {project.status === 'open' ? '🟢 Open' : '⚫ Closed'}
            </span>
            {isCreator && project.status === 'open' && (
              <button
                onClick={handleCloseProject}
                disabled={actionLoading}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
              >
                Close Project
              </button>
            )}
          </div>

          {/* Title */}
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {project.title}
          </h1>

          {/* Creator Info */}
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <span className="text-xl font-bold text-purple-600">
                {creator?.name?.charAt(0) || 'U'}
              </span>
            </div>
            <div>
              <p className="font-medium text-gray-900">{creator?.name}</p>
              <p className="text-sm text-gray-600">{creator?.college}</p>
              <p className="text-xs text-gray-500">{creator?.department} • {creator?.major}</p>
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-3">About this project</h2>
            <p className="text-gray-700 whitespace-pre-line leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Required Skills */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">Required Skills</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium"
                >
                  {skill.skill_name}
                </span>
              ))}
            </div>
          </div>

          {/* Action Button for Non-Creators */}
          {!isCreator && project.status === 'open' && (
            <button
              onClick={handleExpressInterest}
              disabled={hasExpressedInterest || actionLoading}
              className="w-full bg-purple-600 text-white py-4 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
              {actionLoading 
                ? 'Processing...' 
                : hasExpressedInterest 
                  ? '✓ Interest Expressed' 
                  : 'Express Interest'}
            </button>
          )}
        </div>

        {/* Interested Users (Creator View) */}
        {isCreator && interests.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Interested Users ({interests.length})
            </h2>
            <div className="space-y-4">
              {interests.map((interest) => (
                <div
                  key={interest.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-xl font-bold text-blue-600">
                          {interest.profiles?.name?.charAt(0) || 'U'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{interest.profiles?.name}</p>
                        <p className="text-sm text-gray-600">{interest.profiles?.email}</p>
                        <p className="text-xs text-gray-500">
                          {interest.profiles?.college} • {interest.profiles?.department}
                        </p>
                        <span className={`inline-block mt-1 px-2 py-1 rounded text-xs font-medium ${
                          interest.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          interest.status === 'accepted' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {interest.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {interest.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleUpdateInterest(interest.id, 'accepted')}
                            disabled={actionLoading}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleUpdateInterest(interest.id, 'rejected')}
                            disabled={actionLoading}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {interest.status === 'accepted' && (
                        <Link
                          href="/messages"
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                          Message
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State for Creator */}
        {isCreator && interests.length === 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No interested users yet</h3>
            <p className="text-gray-600">
              When people express interest in your project, they'll appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}