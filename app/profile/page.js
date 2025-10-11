// 'use client'

// import { useEffect, useState } from 'react'
// import { supabase } from '@/lib/supabase'
// import { useRouter } from 'next/navigation'
// import Link from 'next/link'
// import toast, { Toaster } from 'react-hot-toast'

// export default function ProfilePage() {
//   const router = useRouter()
//   const [user, setUser] = useState(null)
//   const [profile, setProfile] = useState(null)
//   const [skills, setSkills] = useState([])
//   const [myProjects, setMyProjects] = useState([])
//   const [interestedProjects, setInterestedProjects] = useState([])
//   const [loading, setLoading] = useState(true)

//   // Edit mode states
//   const [isEditing, setIsEditing] = useState(false)
//   const [editLoading, setEditLoading] = useState(false)
//   const [editName, setEditName] = useState('')
//   const [editCollege, setEditCollege] = useState('')
//   const [editDepartment, setEditDepartment] = useState('')
//   const [editMajor, setEditMajor] = useState('')
//   const [editSkills, setEditSkills] = useState([])
//   const [newSkill, setNewSkill] = useState('')

//   useEffect(() => {
//     fetchProfileData()
//   }, [])

//   async function fetchProfileData() {
//     try {
//       const { data: { user } } = await supabase.auth.getUser()
//       if (!user) {
//         router.push('/auth')
//         return
//       }
//       setUser(user)

//       // Fetch profile
//       const { data: profileData, error: profileError } = await supabase
//         .from('profiles')
//         .select('*')
//         .eq('id', user.id)
//         .single()

//       if (profileError) throw profileError
//       setProfile(profileData)
      
//       // Set edit values
//       setEditName(profileData.name)
//       setEditCollege(profileData.college)
//       setEditDepartment(profileData.department)
//       setEditMajor(profileData.major)

//       // Fetch skills
//       const { data: skillsData, error: skillsError } = await supabase
//         .from('skills')
//         .select('*')
//         .eq('profile_id', user.id)

//       if (skillsError) throw skillsError
//       setSkills(skillsData || [])
//       setEditSkills(skillsData?.map(s => s.skill_name) || [])

//       // Fetch my projects
//       const { data: projectsData, error: projectsError } = await supabase
//         .from('projects')
//         .select('*, project_skills(skill_name)')
//         .eq('creator_id', user.id)
//         .order('created_at', { ascending: false })

//       if (projectsError) throw projectsError
//       setMyProjects(projectsData || [])

//       // Fetch projects I'm interested in
//       const { data: interestsData, error: interestsError } = await supabase
//         .from('interests')
//         .select(`
//           *,
//           projects (
//             id,
//             title,
//             description,
//             status,
//             project_skills(skill_name)
//           )
//         `)
//         .eq('user_id', user.id)

//       if (interestsError) throw interestsError
//       setInterestedProjects(interestsData || [])

//     } catch (error) {
//       console.error('Error fetching profile:', error)
//       toast.error('Failed to load profile')
//     } finally {
//       setLoading(false)
//     }
//   }

//   function startEditing() {
//     setIsEditing(true)
//   }

//   function cancelEditing() {
//     setIsEditing(false)
//     setEditName(profile.name)
//     setEditCollege(profile.college)
//     setEditDepartment(profile.department)
//     setEditMajor(profile.major)
//     setEditSkills(skills.map(s => s.skill_name))
//   }

//   function addSkill() {
//     if (newSkill.trim() && !editSkills.includes(newSkill.trim()) && editSkills.length < 10) {
//       setEditSkills([...editSkills, newSkill.trim()])
//       setNewSkill('')
//     }
//   }

//   function removeSkill(skillToRemove) {
//     setEditSkills(editSkills.filter(s => s !== skillToRemove))
//   }

//   async function saveProfile() {
//     if (editSkills.length === 0) {
//       toast.error('Please add at least one skill')
//       return
//     }

//     setEditLoading(true)

//     try {
//       // Update profile
//       const { error: profileError } = await supabase
//         .from('profiles')
//         .update({
//           name: editName.trim(),
//           college: editCollege.trim(),
//           department: editDepartment.trim(),
//           major: editMajor.trim(),
//         })
//         .eq('id', user.id)

//       if (profileError) throw profileError

//       // Delete old skills
//       const { error: deleteError } = await supabase
//         .from('skills')
//         .delete()
//         .eq('profile_id', user.id)

//       if (deleteError) throw deleteError

//       // Insert new skills
//       const skillsData = editSkills.map(skill => ({
//         profile_id: user.id,
//         skill_name: skill,
//       }))

//       const { error: skillsError } = await supabase
//         .from('skills')
//         .insert(skillsData)

//       if (skillsError) throw skillsError

//       toast.success('Profile updated successfully!')
//       setIsEditing(false)
//       fetchProfileData()
//     } catch (error) {
//       console.error('Error updating profile:', error)
//       toast.error('Failed to update profile')
//     } finally {
//       setEditLoading(false)
//     }
//   }

//   async function signOut() {
//     await supabase.auth.signOut()
//     router.push('/auth')
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
//           <p className="text-gray-600">Loading profile...</p>
//         </div>
//       </div>
//     )
//   }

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
//             <div className="flex items-center gap-4">
//               <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors">
//                 Projects
//               </Link>
//               <button onClick={signOut} className="text-gray-700 hover:text-purple-600 transition-colors">
//                 Sign Out
//               </button>
//             </div>
//           </div>
//         </div>
//       </nav>

//       <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* Profile Card */}
//         <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
//           <div className="flex items-start justify-between mb-6">
//             <div className="flex items-center gap-6">
//               <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
//                 <span className="text-4xl font-bold text-white">
//                   {profile?.name?.charAt(0) || 'U'}
//                 </span>
//               </div>
//               <div>
//                 {!isEditing ? (
//                   <>
//                     <h1 className="text-3xl font-bold text-gray-900 mb-1">{profile?.name}</h1>
//                     <p className="text-gray-600">{profile?.email}</p>
//                     <p className="text-sm text-gray-500 mt-1">
//                       {profile?.college} • {profile?.department}
//                     </p>
//                     <p className="text-sm text-gray-500">{profile?.major}</p>
//                   </>
//                 ) : (
//                   <div className="space-y-3 w-full">
//                     <input
//                       type="text"
//                       value={editName}
//                       onChange={(e) => setEditName(e.target.value)}
//                       className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 placeholder-gray-500"
//                       placeholder="Name"
//                     />
//                     <input
//                       type="text"
//                       value={editCollege}
//                       onChange={(e) => setEditCollege(e.target.value)}
//                       className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 placeholder-gray-500"
//                       placeholder="College/University"
//                     />
//                     <input
//                       type="text"
//                       value={editDepartment}
//                       onChange={(e) => setEditDepartment(e.target.value)}
//                       className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 placeholder-gray-500"
//                       placeholder="Department"
//                     />
//                     <input
//                       type="text"
//                       value={editMajor}
//                       onChange={(e) => setEditMajor(e.target.value)}
//                       className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 placeholder-gray-500"
//                       placeholder="Major"
//                     />
//                   </div>
//                 )}
//               </div>
//             </div>
//             {!isEditing ? (
//               <button
//                 onClick={startEditing}
//                 className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
//               >
//                 Edit Profile
//               </button>
//             ) : (
//               <div className="flex gap-2">
//                 <button
//                   onClick={cancelEditing}
//                   className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   onClick={saveProfile}
//                   disabled={editLoading}
//                   className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
//                 >
//                   {editLoading ? 'Saving...' : 'Save'}
//                 </button>
//               </div>
//             )}
//           </div>

//           {/* Skills Section */}
//           <div>
//             <h2 className="text-xl font-bold text-gray-900 mb-3">Skills</h2>
//             {!isEditing ? (
//               <div className="flex flex-wrap gap-2">
//                 {skills.map((skill) => (
//                   <span key={skill.id} className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium">
//                     {skill.skill_name}
//                   </span>
//                 ))}
//               </div>
//             ) : (
//               <div>
//                 <div className="flex gap-2 mb-3">
//                   <input
//                     type="text"
//                     value={newSkill}
//                     onChange={(e) => setNewSkill(e.target.value)}
//                     onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
//                     className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 placeholder-gray-500"
//                     placeholder="Add a skill..."
//                   />
//                   <button
//                     onClick={addSkill}
//                     className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
//                   >
//                     + Add
//                   </button>
//                 </div>
//                 <div className="flex flex-wrap gap-2">
//                   {editSkills.map((skill, index) => (
//                     <span
//                       key={index}
//                       className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium flex items-center gap-2"
//                     >
//                       {skill}
//                       <button
//                         onClick={() => removeSkill(skill)}
//                         className="text-purple-500 hover:text-purple-700 font-bold"
//                       >
//                         ×
//                       </button>
//                     </span>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* My Projects Section */}
//         <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
//           <div className="flex items-center justify-between mb-6">
//             <h2 className="text-2xl font-bold text-gray-900">
//               My Projects ({myProjects.length})
//             </h2>
//             <Link
//               href="/create-project"
//               className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
//             >
//               + Create New
//             </Link>
//           </div>

//           {myProjects.length === 0 ? (
//             <div className="text-center py-8 text-gray-500">
//               <p className="mb-4">You haven't created any projects yet.</p>
//               <Link href="/create-project" className="text-purple-600 hover:underline">
//                 Create your first project
//               </Link>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {myProjects.map((project) => (
//                 <Link
//                   key={project.id}
//                   href={`/project/${project.id}`}
//                   className="block border border-gray-200 rounded-lg p-4 hover:border-purple-300 hover:shadow-md transition-all"
//                 >
//                   <div className="flex items-start justify-between">
//                     <div className="flex-1">
//                       <h3 className="text-lg font-bold text-gray-900 mb-1">
//                         {project.title}
//                       </h3>
//                       <p className="text-gray-600 text-sm line-clamp-2 mb-2">
//                         {project.description}
//                       </p>
//                       {project.project_skills && project.project_skills.length > 0 && (
//                         <div className="flex flex-wrap gap-1">
//                           {project.project_skills.slice(0, 3).map((skill, index) => (
//                             <span
//                               key={index}
//                               className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs"
//                             >
//                               {skill.skill_name}
//                             </span>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                     <span
//                       className={`ml-4 px-3 py-1 rounded-full text-xs font-medium ${
//                         project.status === 'open'
//                           ? 'bg-green-100 text-green-700'
//                           : 'bg-gray-100 text-gray-700'
//                       }`}
//                     >
//                       {project.status}
//                     </span>
//                   </div>
//                 </Link>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Interested Projects Section */}
//         <div className="bg-white rounded-2xl shadow-xl p-8">
//           <h2 className="text-2xl font-bold text-gray-900 mb-6">
//             Interested Projects ({interestedProjects.length})
//           </h2>

//           {interestedProjects.length === 0 ? (
//             <div className="text-center py-8 text-gray-500">
//               <p className="mb-4">You haven't expressed interest in any projects yet.</p>
//               <Link href="/projects" className="text-purple-600 hover:underline">
//                 Browse projects
//               </Link>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {interestedProjects.map((interest) => (
//                 <Link
//                   key={interest.id}
//                   href={`/project/${interest.projects.id}`}
//                   className="block border border-gray-200 rounded-lg p-4 hover:border-purple-300 hover:shadow-md transition-all"
//                 >
//                   <div className="flex items-start justify-between">
//                     <div className="flex-1">
//                       <h3 className="text-lg font-bold text-gray-900 mb-1">
//                         {interest.projects.title}
//                       </h3>
//                       <p className="text-gray-600 text-sm line-clamp-2 mb-2">
//                         {interest.projects.description}
//                       </p>
//                       {interest.projects.project_skills?.length > 0 && (
//                         <div className="flex flex-wrap gap-1">
//                           {interest.projects.project_skills.slice(0, 3).map((skill, index) => (
//                             <span
//                               key={index}
//                               className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs"
//                             >
//                               {skill.skill_name}
//                             </span>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                     <div className="ml-4 text-right">
//                       <span
//                         className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-2 ${
//                           interest.status === 'pending'
//                             ? 'bg-yellow-100 text-yellow-700'
//                             : interest.status === 'accepted'
//                             ? 'bg-green-100 text-green-700'
//                             : 'bg-red-100 text-red-700'
//                         }`}
//                       >
//                         {interest.status}
//                       </span>
//                     </div>
//                   </div>
//                 </Link>
//               ))}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast, { Toaster } from 'react-hot-toast'

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [skills, setSkills] = useState([])
  const [myProjects, setMyProjects] = useState([])
  const [interestedProjects, setInterestedProjects] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Edit mode states
  const [isEditing, setIsEditing] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [editName, setEditName] = useState('')
  const [editCollege, setEditCollege] = useState('')
  const [editDepartment, setEditDepartment] = useState('')
  const [editMajor, setEditMajor] = useState('')
  const [editSkills, setEditSkills] = useState([])
  const [newSkill, setNewSkill] = useState('')

  useEffect(() => {
    fetchProfileData()
  }, [])

  async function fetchProfileData() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth')
        return
      }
      setUser(user)

      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileError) throw profileError
      setProfile(profileData)
      
      // Set edit values
      setEditName(profileData.name)
      setEditCollege(profileData.college)
      setEditDepartment(profileData.department)
      setEditMajor(profileData.major)

      // Fetch skills
      const { data: skillsData, error: skillsError } = await supabase
        .from('skills')
        .select('*')
        .eq('profile_id', user.id)

      if (skillsError) throw skillsError
      setSkills(skillsData || [])
      setEditSkills(skillsData?.map(s => s.skill_name) || [])

      // Fetch my projects
      const { data: projectsData, error: projectsError } = await supabase
        .from('projects')
        .select('*, project_skills(skill_name)')
        .eq('creator_id', user.id)
        .order('created_at', { ascending: false })

      if (projectsError) throw projectsError
      setMyProjects(projectsData || [])

      // Fetch projects I'm interested in
      const { data: interestsData, error: interestsError } = await supabase
        .from('interests')
        .select(`
          *,
          projects (
            id,
            title,
            description,
            status,
            project_skills(skill_name)
          )
        `)
        .eq('user_id', user.id)

      if (interestsError) throw interestsError
      setInterestedProjects(interestsData || [])

    } catch (error) {
      console.error('Error fetching profile:', error)
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  function startEditing() {
    setIsEditing(true)
  }

  function cancelEditing() {
    setIsEditing(false)
    setEditName(profile.name)
    setEditCollege(profile.college)
    setEditDepartment(profile.department)
    setEditMajor(profile.major)
    setEditSkills(skills.map(s => s.skill_name))
  }

  function addSkill() {
    if (newSkill.trim() && !editSkills.includes(newSkill.trim()) && editSkills.length < 10) {
      setEditSkills([...editSkills, newSkill.trim()])
      setNewSkill('')
    }
  }

  function removeSkill(skillToRemove) {
    setEditSkills(editSkills.filter(s => s !== skillToRemove))
  }

  async function saveProfile() {
    if (editSkills.length === 0) {
      toast.error('Please add at least one skill')
      return
    }

    setEditLoading(true)

    try {
      // Update profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          name: editName.trim(),
          college: editCollege.trim(),
          department: editDepartment.trim(),
          major: editMajor.trim(),
        })
        .eq('id', user.id)

      if (profileError) throw profileError

      // Delete old skills
      const { error: deleteError } = await supabase
        .from('skills')
        .delete()
        .eq('profile_id', user.id)

      if (deleteError) throw deleteError

      // Insert new skills
      const skillsData = editSkills.map(skill => ({
        profile_id: user.id,
        skill_name: skill,
      }))

      const { error: skillsError } = await supabase
        .from('skills')
        .insert(skillsData)

      if (skillsError) throw skillsError

      toast.success('Profile updated successfully!')
      setIsEditing(false)
      fetchProfileData()
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Failed to update profile')
    } finally {
      setEditLoading(false)
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading profile...</p>
        </div>
      </div>
    )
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
            <div className="flex items-center gap-4">
              <Link
                href="/projects"
                className="text-gray-700 hover:text-purple-600 transition-colors font-medium"
              >
                Projects
              </Link>
              <button
                onClick={signOut}
                className="text-gray-700 hover:text-red-600 transition-colors font-medium"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-4xl font-bold text-white">
                  {profile?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
              <div>
                {!isEditing ? (
                  <>
                    <h1 className="text-3xl font-bold text-gray-900 mb-1">{profile?.name}</h1>
                    <p className="text-gray-600 font-medium">{profile?.email}</p>
                    <p className="text-sm text-gray-600 mt-2">
                      {profile?.college} • {profile?.department}
                    </p>
                    <p className="text-sm text-gray-600">{profile?.major}</p>
                  </>
                ) : (
                  <div className="space-y-3 w-full">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
                      placeholder="Name"
                    />
                    <input
                      type="text"
                      value={editCollege}
                      onChange={(e) => setEditCollege(e.target.value)}
                      className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
                      placeholder="College/University"
                    />
                    <input
                      type="text"
                      value={editDepartment}
                      onChange={(e) => setEditDepartment(e.target.value)}
                      className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
                      placeholder="Department"
                    />
                    <input
                      type="text"
                      value={editMajor}
                      onChange={(e) => setEditMajor(e.target.value)}
                      className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
                      placeholder="Major"
                    />
                  </div>
                )}
              </div>
            </div>
            
            {!isEditing ? (
              <button
                onClick={startEditing}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors"
              >
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={cancelEditing}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={saveProfile}
                  disabled={editLoading}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:opacity-50"
                >
                  {editLoading ? 'Saving...' : 'Save'}
                </button>
              </div>
            )}
          </div>

          {/* Skills */}
          <div className="pt-6 border-t border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Skills</h2>
            
            {!isEditing ? (
              <div className="flex flex-wrap gap-2">
                {skills.length > 0 ? (
                  skills.map((skill) => (
                    <span
                      key={skill.id}
                      className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium"
                    >
                      {skill.skill_name}
                    </span>
                  ))
                ) : (
                  <p className="text-gray-500">No skills added yet</p>
                )}
              </div>
            ) : (
              <div>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    className="flex-1 px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
                    placeholder="Add a skill..."
                  />
                  <button
                    onClick={addSkill}
                    disabled={!newSkill.trim() || editSkills.length >= 10}
                    className="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:bg-gray-300"
                  >
                    + Add
                  </button>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-2">
                  {editSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium flex items-center gap-2"
                    >
                      {skill}
                      <button
                        onClick={() => removeSkill(skill)}
                        className="text-purple-600 hover:text-purple-800 font-bold text-lg"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                
                <p className="text-sm text-gray-600 font-medium">
                  {editSkills.length}/10 skills
                  {editSkills.length === 0 && (
                    <span className="text-red-600"> (add at least one)</span>
                  )}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* My Projects */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              My Projects ({myProjects.length})
            </h2>
            <Link
              href="/create-project"
              className="bg-purple-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-purple-700 transition-colors text-sm"
            >
              + Create New
            </Link>
          </div>

          {myProjects.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-gray-600 mb-4">You haven't created any projects yet.</p>
              <Link
                href="/create-project"
                className="inline-block bg-purple-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-purple-700 transition-colors"
              >
                Create Your First Project
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/project/${project.id}`}
                  className="block border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">
                        {project.title}
                      </h3>
                      <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                        {project.description}
                      </p>
                      {project.project_skills && project.project_skills.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {project.project_skills.slice(0, 3).map((skill, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium"
                            >
                              {skill.skill_name}
                            </span>
                          ))}
                          {project.project_skills.length > 3 && (
                            <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                              +{project.project_skills.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <span className={`ml-4 px-4 py-1 rounded-full text-xs font-bold flex-shrink-0 ${
                      project.status === 'open' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {project.status.toUpperCase()}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Projects I'm Interested In */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Interested Projects ({interestedProjects.length})
          </h2>

          {interestedProjects.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-gray-600 mb-4">You haven't expressed interest in any projects yet.</p>
              <Link
                href="/projects"
                className="inline-block bg-purple-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-purple-700 transition-colors"
              >
                Browse Projects
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {interestedProjects.map((interest) => (
                <Link
                  key={interest.id}
                  href={`/project/${interest.projects.id}`}
                  className="block border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">
                        {interest.projects.title}
                      </h3>
                      <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                        {interest.projects.description}
                      </p>
                      {interest.projects.project_skills && interest.projects.project_skills.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {interest.projects.project_skills.slice(0, 3).map((skill, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium"
                            >
                              {skill.skill_name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="ml-4 text-right flex-shrink-0">
                      <span className={`inline-block px-4 py-1 rounded-full text-xs font-bold ${
                        interest.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        interest.status === 'accepted' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {interest.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}