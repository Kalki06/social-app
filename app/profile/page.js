// 'use client'

// import { useEffect, useState, useRef } from 'react'
// import { supabase } from '@/lib/supabase'
// import { useRouter } from 'next/navigation'
// import Link from 'next/link'
// import toast, { Toaster } from 'react-hot-toast'
// import NotificationBell from '@/app/components/NotificationBell'

// export default function ProfilePage() {
//   const router = useRouter()
//   const fileInputRef = useRef(null)

//   const [user, setUser] = useState(null)
//   const [profile, setProfile] = useState(null)
//   const [skills, setSkills] = useState([])
//   const [myProjects, setMyProjects] = useState([])
//   const [interestedProjects, setInterestedProjects] = useState([])
//   const [savedProjects, setSavedProjects] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [avatarUploading, setAvatarUploading] = useState(false)

//   // Edit mode states
//   const [isEditing, setIsEditing] = useState(false)
//   const [editLoading, setEditLoading] = useState(false)
//   const [editName, setEditName] = useState('')
//   const [editCollege, setEditCollege] = useState('')
//   const [editDepartment, setEditDepartment] = useState('')
//   const [editMajor, setEditMajor] = useState('')
//   const [editSkills, setEditSkills] = useState([])
//   const [newSkill, setNewSkill] = useState('')

//   // ── TAB STATE
//   const [activeTab, setActiveTab] = useState('profile') // 'profile' | 'analytics'

//   // ── ANALYTICS STATE
//   const [analytics, setAnalytics] = useState(null)
//   const [analyticsLoading, setAnalyticsLoading] = useState(false)

//   useEffect(() => {
//     fetchProfileData()
//   }, [])

//   // Fetch analytics when tab is switched to analytics
//   useEffect(() => {
//     if (activeTab === 'analytics' && !analytics && user) {
//       fetchAnalytics()
//     }
//   }, [activeTab, user])

//   async function fetchProfileData() {
//     try {
//       const { data: { user } } = await supabase.auth.getUser()
//       if (!user) { router.push('/auth'); return }
//       setUser(user)

//       const { data: profileData, error: profileError } = await supabase
//         .from('profiles').select('*').eq('id', user.id).single()
//       if (profileError) throw profileError
//       setProfile(profileData)
//       setEditName(profileData.name)
//       setEditCollege(profileData.college)
//       setEditDepartment(profileData.department)
//       setEditMajor(profileData.major)

//       const { data: skillsData } = await supabase.from('skills').select('*').eq('profile_id', user.id)
//       setSkills(skillsData || [])
//       setEditSkills(skillsData?.map(s => s.skill_name) || [])

//       const { data: projectsData } = await supabase
//         .from('projects').select('*, project_skills(skill_name)')
//         .eq('creator_id', user.id).order('created_at', { ascending: false })
//       setMyProjects(projectsData || [])

//       const { data: interestsData } = await supabase
//         .from('interests')
//         .select(`*, projects (id, title, description, status, project_skills(skill_name))`)
//         .eq('user_id', user.id)
//       setInterestedProjects(interestsData || [])

//       const { data: bookmarksData } = await supabase
//         .from('bookmarks')
//         .select(`id, created_at, projects (id, title, description, status, category, cover_image_url, project_skills(skill_name))`)
//         .eq('user_id', user.id).order('created_at', { ascending: false })
//       setSavedProjects(bookmarksData || [])

//     } catch (error) {
//       console.error('Error fetching profile:', error)
//       toast.error('Failed to load profile')
//     } finally {
//       setLoading(false)
//     }
//   }

//   // ── FETCH ANALYTICS DATA ──────────────────────────────────────────────────
//   async function fetchAnalytics() {
//     if (!user) return
//     setAnalyticsLoading(true)
//     try {
//       // ── PERSONAL STATS ──
//       // My projects details
//       const { data: myProjectsFull } = await supabase
//         .from('projects').select('id, title, status, created_at, status_label')
//         .eq('creator_id', user.id)

//       // Total interests received on my projects
//       const myProjectIds = (myProjectsFull || []).map(p => p.id)
//       let interestsReceived = []
//       if (myProjectIds.length > 0) {
//         const { data } = await supabase
//           .from('interests').select('id, status, project_id, created_at')
//           .in('project_id', myProjectIds)
//         interestsReceived = data || []
//       }

//       // My sent interests
//       const { data: myInterestsSent } = await supabase
//         .from('interests').select('id, status, created_at').eq('user_id', user.id)

//       // Reviews I received
//       const { data: reviewsReceived } = await supabase
//         .from('reviews').select('id, rating, created_at').eq('reviewee_id', user.id)

//       // Reviews I gave
//       const { data: reviewsGiven } = await supabase
//         .from('reviews').select('id, rating').eq('reviewer_id', user.id)

//       // Followers count
//       const { count: followersCount } = await supabase
//         .from('follows').select('*', { count: 'exact', head: true }).eq('following_id', user.id)

//       // Following count
//       const { count: followingCount } = await supabase
//         .from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', user.id)

//       // Endorsements received
//       const { count: endorsementsCount } = await supabase
//         .from('skill_endorsements').select('*', { count: 'exact', head: true }).eq('endorsed_id', user.id)

//       // Messages sent
//       const { count: messagesSent } = await supabase
//         .from('messages').select('*', { count: 'exact', head: true }).eq('sender_id', user.id)

//       // Bookmarks saved
//       const { count: bookmarksCount } = await supabase
//         .from('bookmarks').select('*', { count: 'exact', head: true }).eq('user_id', user.id)

//       // ── PLATFORM STATS ──
//       const { count: totalUsers } = await supabase
//         .from('profiles').select('*', { count: 'exact', head: true })

//       const { count: totalProjects } = await supabase
//         .from('projects').select('*', { count: 'exact', head: true })

//       const { count: openProjects } = await supabase
//         .from('projects').select('*', { count: 'exact', head: true }).eq('status', 'open')

//       const { count: totalInterests } = await supabase
//         .from('interests').select('*', { count: 'exact', head: true })

//       const { count: totalMessages } = await supabase
//         .from('messages').select('*', { count: 'exact', head: true })

//       const { count: totalReviews } = await supabase
//         .from('reviews').select('*', { count: 'exact', head: true })

//       const { count: totalFollows } = await supabase
//         .from('follows').select('*', { count: 'exact', head: true })

//       // Recent activity (last 30 days) for activity chart
//       const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
//       const { data: recentActivity } = await supabase
//         .from('activity_feed').select('created_at, type')
//         .gte('created_at', thirtyDaysAgo).order('created_at', { ascending: true })

//       // Top 5 projects by interests received
//       const projectInterestMap = {}
//       interestsReceived.forEach(i => {
//         projectInterestMap[i.project_id] = (projectInterestMap[i.project_id] || 0) + 1
//       })
//       const topProjects = (myProjectsFull || [])
//         .map(p => ({ ...p, interestCount: projectInterestMap[p.id] || 0 }))
//         .sort((a, b) => b.interestCount - a.interestCount)
//         .slice(0, 5)

//       // Avg rating
//       const avgRating = (reviewsReceived || []).length > 0
//         ? ((reviewsReceived || []).reduce((s, r) => s + r.rating, 0) / (reviewsReceived || []).length).toFixed(1)
//         : null

//       // Interest acceptance rate
//       const totalSent = (myInterestsSent || []).length
//       const accepted = (myInterestsSent || []).filter(i => i.status === 'accepted').length
//       const acceptanceRate = totalSent > 0 ? Math.round((accepted / totalSent) * 100) : null

//       // Build activity by day for the last 14 days
//       const activityByDay = buildActivityByDay(recentActivity || [], 14)

//       setAnalytics({
//         // Personal
//         projectsCreated: (myProjectsFull || []).length,
//         openProjects: (myProjectsFull || []).filter(p => p.status === 'open').length,
//         interestsReceived: interestsReceived.length,
//         interestsPending: interestsReceived.filter(i => i.status === 'pending').length,
//         interestsAccepted: interestsReceived.filter(i => i.status === 'accepted').length,
//         interestsSent: totalSent,
//         interestsSentAccepted: accepted,
//         acceptanceRate,
//         reviewsReceived: (reviewsReceived || []).length,
//         reviewsGiven: (reviewsGiven || []).length,
//         avgRating,
//         followersCount: followersCount || 0,
//         followingCount: followingCount || 0,
//         endorsementsCount: endorsementsCount || 0,
//         messagesSent: messagesSent || 0,
//         bookmarksCount: bookmarksCount || 0,
//         topProjects,
//         // Platform
//         totalUsers: totalUsers || 0,
//         totalProjects: totalProjects || 0,
//         openProjectsPlatform: openProjects || 0,
//         totalInterests: totalInterests || 0,
//         totalMessages: totalMessages || 0,
//         totalReviews: totalReviews || 0,
//         totalFollows: totalFollows || 0,
//         // Activity chart
//         activityByDay,
//       })
//     } catch (error) {
//       console.error('Analytics error:', error)
//       toast.error('Failed to load analytics')
//     } finally {
//       setAnalyticsLoading(false)
//     }
//   }

//   function buildActivityByDay(events, days) {
//     const result = []
//     for (let i = days - 1; i >= 0; i--) {
//       const d = new Date()
//       d.setDate(d.getDate() - i)
//       const dateStr = d.toISOString().slice(0, 10)
//       const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
//       const count = events.filter(e => e.created_at?.slice(0, 10) === dateStr).length
//       result.push({ date: dateStr, label, count })
//     }
//     return result
//   }

//   // ── BOOKMARK REMOVE
//   async function removeBookmark(bookmarkId, e) {
//     e.preventDefault(); e.stopPropagation()
//     try {
//       const { error } = await supabase.from('bookmarks').delete().eq('id', bookmarkId)
//       if (error) throw error
//       setSavedProjects(prev => prev.filter(b => b.id !== bookmarkId))
//       toast.success('Bookmark removed')
//     } catch { toast.error('Failed to remove bookmark') }
//   }

//   // ── AVATAR
//   async function handleAvatarClick() { fileInputRef.current?.click() }
//   async function handleAvatarChange(e) {
//     const file = e.target.files?.[0]
//     if (!file) return
//     if (!['image/jpeg','image/png','image/webp'].includes(file.type)) { toast.error('Only JPG, PNG, or WEBP images are allowed'); return }
//     if (file.size > 2 * 1024 * 1024) { toast.error('Image must be smaller than 2MB'); return }
//     setAvatarUploading(true)
//     try {
//       const fileExt = file.name.split('.').pop()
//       const filePath = `${user.id}/avatar.${fileExt}`
//       const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true })
//       if (uploadError) throw uploadError
//       const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath)
//       const { error: updateError } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id)
//       if (updateError) throw updateError
//       setProfile(prev => ({ ...prev, avatar_url: publicUrl }))
//       toast.success('Profile picture updated!')
//     } catch { toast.error('Failed to upload image. Please try again.') }
//     finally { setAvatarUploading(false); e.target.value = '' }
//   }

//   function startEditing() { setIsEditing(true) }
//   function cancelEditing() {
//     setIsEditing(false)
//     setEditName(profile.name); setEditCollege(profile.college)
//     setEditDepartment(profile.department); setEditMajor(profile.major)
//     setEditSkills(skills.map(s => s.skill_name))
//   }
//   function addSkill() {
//     if (newSkill.trim() && !editSkills.includes(newSkill.trim()) && editSkills.length < 10) {
//       setEditSkills([...editSkills, newSkill.trim()]); setNewSkill('')
//     }
//   }
//   function removeSkill(skillToRemove) { setEditSkills(editSkills.filter(s => s !== skillToRemove)) }

//   async function saveProfile() {
//     if (editSkills.length === 0) { toast.error('Please add at least one skill'); return }
//     setEditLoading(true)
//     try {
//       const { error: profileError } = await supabase.from('profiles').update({
//         name: editName.trim(), college: editCollege.trim(),
//         department: editDepartment.trim(), major: editMajor.trim(),
//       }).eq('id', user.id)
//       if (profileError) throw profileError
//       await supabase.from('skills').delete().eq('profile_id', user.id)
//       await supabase.from('skills').insert(editSkills.map(skill => ({ profile_id: user.id, skill_name: skill })))
//       toast.success('Profile updated successfully!')
//       setIsEditing(false); fetchProfileData()
//     } catch { toast.error('Failed to update profile') }
//     finally { setEditLoading(false) }
//   }

//   async function signOut() { await supabase.auth.signOut(); router.push('/auth') }

//   function Avatar({ size = 'lg' }) {
//     const sizeClasses = size === 'lg' ? 'w-24 h-24 text-4xl' : 'w-10 h-10 text-lg'
//     return (
//       <div className="relative group flex-shrink-0">
//         {profile?.avatar_url ? (
//           <img src={profile.avatar_url} alt={profile.name} className={`${sizeClasses} rounded-full object-cover border-4 border-purple-200`}/>
//         ) : (
//           <div className={`${sizeClasses} bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center`}>
//             <span className="font-bold text-white">{profile?.name?.charAt(0).toUpperCase() || 'U'}</span>
//           </div>
//         )}
//         {size === 'lg' && (
//           <button onClick={handleAvatarClick} disabled={avatarUploading}
//             className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
//             {avatarUploading ? (
//               <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
//                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
//                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
//               </svg>
//             ) : (
//               <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
//               </svg>
//             )}
//           </button>
//         )}
//         <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarChange} className="hidden"/>
//       </div>
//     )
//   }

//   // ── MINI BAR CHART COMPONENT
//   function MiniBarChart({ data, color = '#7c3aed', height = 60 }) {
//     if (!data || data.length === 0) return null
//     const max = Math.max(...data.map(d => d.count), 1)
//     return (
//       <div className="flex items-end gap-0.5" style={{ height }}>
//         {data.map((d, i) => (
//           <div key={i} className="flex-1 flex flex-col items-center justify-end group relative">
//             <div
//               className="w-full rounded-t transition-all"
//               style={{
//                 height: `${Math.max((d.count / max) * height, d.count > 0 ? 4 : 2)}px`,
//                 backgroundColor: d.count > 0 ? color : '#e5e7eb',
//               }}
//             />
//             {/* Tooltip on hover */}
//             <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
//               {d.label}: {d.count}
//             </div>
//           </div>
//         ))}
//       </div>
//     )
//   }

//   // ── STAT CARD COMPONENT
//   function StatCard({ emoji, label, value, sub, color = 'purple' }) {
//     const colors = {
//       purple: 'bg-purple-50 border-purple-100',
//       blue: 'bg-blue-50 border-blue-100',
//       green: 'bg-green-50 border-green-100',
//       yellow: 'bg-yellow-50 border-yellow-100',
//       pink: 'bg-pink-50 border-pink-100',
//       gray: 'bg-gray-50 border-gray-100',
//     }
//     const textColors = {
//       purple: 'text-purple-700', blue: 'text-blue-700', green: 'text-green-700',
//       yellow: 'text-yellow-700', pink: 'text-pink-700', gray: 'text-gray-700',
//     }
//     return (
//       <div className={`rounded-2xl border-2 p-5 ${colors[color]}`}>
//         <div className="text-2xl mb-2">{emoji}</div>
//         <div className={`text-3xl font-extrabold ${textColors[color]} mb-1`}>{value ?? '—'}</div>
//         <div className="text-sm font-semibold text-gray-700">{label}</div>
//         {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
//       </div>
//     )
//   }

//   // ── PROGRESS BAR COMPONENT
//   function ProgressBar({ value, max, color = '#7c3aed' }) {
//     const pct = max > 0 ? Math.min(Math.round((value / max) * 100), 100) : 0
//     return (
//       <div className="w-full bg-gray-100 rounded-full h-2">
//         <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }}/>
//       </div>
//     )
//   }

//   const CATEGORY_EMOJIS = {
//     'Web Dev':'🌐','Mobile App':'📱','AI/ML':'🤖','Data Science':'📊',
//     'Design':'🎨','Game Dev':'🎮','Blockchain':'⛓️','IoT':'📡','Other':'💡',
//   }

//   if (loading) return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
//       <div className="text-center">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
//         <p className="text-gray-600 font-medium">Loading profile...</p>
//       </div>
//     </div>
//   )

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
//       <Toaster position="top-center"/>

//       {/* ── NAVBAR ── */}
//       <nav className="bg-white shadow-sm border-b border-gray-200">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between items-center h-16">
//             <Link href="/projects" className="flex items-center gap-2">
//               <span className="text-2xl">✨</span>
//               <h1 className="text-2xl font-bold text-purple-600">Social</h1>
//             </Link>
//             <div className="flex items-center gap-4">
//               <NotificationBell/>
//               <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">Projects</Link>
//               <Link href="/messages" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">Messages</Link>
//               <button onClick={signOut} className="text-gray-700 hover:text-red-600 transition-colors font-medium">Sign Out</button>
//             </div>
//           </div>
//         </div>
//       </nav>

//       <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

//         {/* ── TAB SWITCHER ── */}
//         <div className="flex gap-2 mb-8 bg-white rounded-2xl p-2 shadow-sm border border-gray-100">
//           <button
//             onClick={() => setActiveTab('profile')}
//             className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all ${
//               activeTab === 'profile'
//                 ? 'bg-purple-600 text-white shadow-md'
//                 : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
//             }`}
//           >
//             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
//             </svg>
//             My Profile
//           </button>
//           <button
//             onClick={() => setActiveTab('analytics')}
//             className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all ${
//               activeTab === 'analytics'
//                 ? 'bg-purple-600 text-white shadow-md'
//                 : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
//             }`}
//           >
//             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
//             </svg>
//             Analytics
//           </button>
//         </div>

//         {/* ══════════════════════════════════════════════════════════════════ */}
//         {/* ── PROFILE TAB ── */}
//         {/* ══════════════════════════════════════════════════════════════════ */}
//         {activeTab === 'profile' && (
//           <>
//             {/* ── PROFILE CARD ── */}
//             <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
//               <div className="flex items-start justify-between mb-6">
//                 <div className="flex items-center gap-6">
//                   <Avatar size="lg"/>
//                   <div>
//                     {!isEditing ? (
//                       <>
//                         <h1 className="text-3xl font-bold text-gray-900 mb-1">{profile?.name}</h1>
//                         <p className="text-gray-500 text-sm mb-1">{profile?.email}</p>
//                         <p className="text-sm text-gray-600 mt-1">{profile?.college} • {profile?.department}</p>
//                         <p className="text-sm text-gray-600">{profile?.major}</p>
//                         <p className="text-xs text-gray-400 mt-2">Hover over photo to change it</p>
//                       </>
//                     ) : (
//                       <div className="space-y-3 w-72">
//                         <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)}
//                           className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
//                           placeholder="Full Name"/>
//                         <input type="text" value={editCollege} onChange={(e) => setEditCollege(e.target.value)}
//                           className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
//                           placeholder="College/University"/>
//                         <input type="text" value={editDepartment} onChange={(e) => setEditDepartment(e.target.value)}
//                           className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
//                           placeholder="Department"/>
//                         <input type="text" value={editMajor} onChange={(e) => setEditMajor(e.target.value)}
//                           className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
//                           placeholder="Major"/>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//                 {!isEditing ? (
//                   <button onClick={startEditing} className="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors">Edit Profile</button>
//                 ) : (
//                   <div className="flex gap-2">
//                     <button onClick={cancelEditing} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors">Cancel</button>
//                     <button onClick={saveProfile} disabled={editLoading}
//                       className="px-4 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:opacity-50">
//                       {editLoading ? 'Saving...' : 'Save'}
//                     </button>
//                   </div>
//                 )}
//               </div>

//               <div className="pt-6 border-t border-gray-200">
//                 <h2 className="text-xl font-bold text-gray-900 mb-4">Skills</h2>
//                 {!isEditing ? (
//                   <div className="flex flex-wrap gap-2">
//                     {skills.length > 0 ? skills.map(skill => (
//                       <span key={skill.id} className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium">{skill.skill_name}</span>
//                     )) : <p className="text-gray-500">No skills added yet</p>}
//                   </div>
//                 ) : (
//                   <div>
//                     <div className="flex gap-2 mb-3">
//                       <input type="text" value={newSkill} onChange={(e) => setNewSkill(e.target.value)}
//                         onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
//                         className="flex-1 px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
//                         placeholder="Add a skill..."/>
//                       <button onClick={addSkill} disabled={!newSkill.trim() || editSkills.length >= 10}
//                         className="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:bg-gray-300">+ Add</button>
//                     </div>
//                     <div className="flex flex-wrap gap-2 mb-2">
//                       {editSkills.map((skill, index) => (
//                         <span key={index} className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium flex items-center gap-2">
//                           {skill}
//                           <button onClick={() => removeSkill(skill)} className="text-purple-600 hover:text-purple-800 font-bold text-lg">×</button>
//                         </span>
//                       ))}
//                     </div>
//                     <p className="text-sm text-gray-600 font-medium">{editSkills.length}/10 skills{editSkills.length === 0 && <span className="text-red-600"> (add at least one)</span>}</p>
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* ── MY PROJECTS ── */}
//             <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
//               <div className="flex items-center justify-between mb-6">
//                 <h2 className="text-2xl font-bold text-gray-900">My Projects ({myProjects.length})</h2>
//                 <Link href="/create-project" className="bg-purple-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-purple-700 transition-colors text-sm">+ Create New</Link>
//               </div>
//               {myProjects.length === 0 ? (
//                 <div className="text-center py-8">
//                   <div className="text-6xl mb-4">📝</div>
//                   <p className="text-gray-600 mb-4">You have not created any projects yet.</p>
//                   <Link href="/create-project" className="inline-block bg-purple-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-purple-700 transition-colors">Create Your First Project</Link>
//                 </div>
//               ) : (
//                 <div className="space-y-4">
//                   {myProjects.map(project => (
//                     <Link key={project.id} href={`/project/${project.id}`}
//                       className="block border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all">
//                       <div className="flex items-start justify-between">
//                         <div className="flex-1">
//                           <h3 className="text-lg font-bold text-gray-900 mb-2">{project.title}</h3>
//                           <p className="text-gray-600 text-sm line-clamp-2 mb-3">{project.description}</p>
//                           {project.project_skills?.length > 0 && (
//                             <div className="flex flex-wrap gap-2">
//                               {project.project_skills.slice(0, 3).map((skill, i) => (
//                                 <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">{skill.skill_name}</span>
//                               ))}
//                               {project.project_skills.length > 3 && <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">+{project.project_skills.length - 3} more</span>}
//                             </div>
//                           )}
//                         </div>
//                         <span className={`ml-4 px-4 py-1 rounded-full text-xs font-bold flex-shrink-0 ${project.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
//                           {project.status.toUpperCase()}
//                         </span>
//                       </div>
//                     </Link>
//                   ))}
//                 </div>
//               )}
//             </div>

//             {/* ── SAVED PROJECTS ── */}
//             <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
//               <div className="flex items-center justify-between mb-6">
//                 <h2 className="text-2xl font-bold text-gray-900">🔖 Saved Projects ({savedProjects.length})</h2>
//                 <Link href="/projects" className="text-purple-600 hover:text-purple-700 font-medium text-sm">Browse Projects →</Link>
//               </div>
//               {savedProjects.length === 0 ? (
//                 <div className="text-center py-8">
//                   <div className="text-6xl mb-4">🔖</div>
//                   <p className="text-gray-600 mb-2">No saved projects yet.</p>
//                   <p className="text-gray-400 text-sm mb-4">Click the bookmark icon on any project to save it here.</p>
//                   <Link href="/projects" className="inline-block bg-purple-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-purple-700 transition-colors">Browse Projects</Link>
//                 </div>
//               ) : (
//                 <div className="space-y-4">
//                   {savedProjects.map(bookmark => {
//                     const project = bookmark.projects
//                     if (!project) return null
//                     return (
//                       <div key={bookmark.id} className="relative">
//                         <Link href={`/project/${project.id}`}
//                           className="block border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all pr-16">
//                           <div className="flex items-start gap-4">
//                             {project.cover_image_url ? (
//                               <img src={project.cover_image_url} alt={project.title} className="w-16 h-16 rounded-lg object-cover flex-shrink-0"/>
//                             ) : (
//                               <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center flex-shrink-0">
//                                 <span className="text-2xl">{CATEGORY_EMOJIS[project.category] || '💡'}</span>
//                               </div>
//                             )}
//                             <div className="flex-1 min-w-0">
//                               <h3 className="text-lg font-bold text-gray-900 mb-1">{project.title}</h3>
//                               {project.category && <span className="inline-block text-xs font-medium text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full mb-2">{CATEGORY_EMOJIS[project.category]} {project.category}</span>}
//                               <p className="text-gray-600 text-sm line-clamp-2 mb-2">{project.description}</p>
//                               {project.project_skills?.length > 0 && (
//                                 <div className="flex flex-wrap gap-1">
//                                   {project.project_skills.slice(0, 3).map((skill, i) => (
//                                     <span key={i} className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">{skill.skill_name}</span>
//                                   ))}
//                                   {project.project_skills.length > 3 && <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">+{project.project_skills.length - 3} more</span>}
//                                 </div>
//                               )}
//                             </div>
//                             <span className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold ${project.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{project.status?.toUpperCase()}</span>
//                           </div>
//                         </Link>
//                         <button onClick={(e) => removeBookmark(bookmark.id, e)}
//                           className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-red-50 hover:bg-red-100 text-red-400 hover:text-red-600 transition-colors">
//                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
//                         </button>
//                       </div>
//                     )
//                   })}
//                 </div>
//               )}
//             </div>

//             {/* ── INTERESTED PROJECTS ── */}
//             <div className="bg-white rounded-2xl shadow-xl p-8">
//               <h2 className="text-2xl font-bold text-gray-900 mb-6">Interested Projects ({interestedProjects.length})</h2>
//               {interestedProjects.length === 0 ? (
//                 <div className="text-center py-8">
//                   <div className="text-6xl mb-4">🔍</div>
//                   <p className="text-gray-600 mb-4">You have not expressed interest in any projects yet.</p>
//                   <Link href="/projects" className="inline-block bg-purple-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-purple-700 transition-colors">Browse Projects</Link>
//                 </div>
//               ) : (
//                 <div className="space-y-4">
//                   {interestedProjects.map(interest => (
//                     <Link key={interest.id} href={`/project/${interest.projects.id}`}
//                       className="block border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all">
//                       <div className="flex items-start justify-between">
//                         <div className="flex-1">
//                           <h3 className="text-lg font-bold text-gray-900 mb-2">{interest.projects.title}</h3>
//                           <p className="text-gray-600 text-sm line-clamp-2 mb-3">{interest.projects.description}</p>
//                           {interest.projects.project_skills?.length > 0 && (
//                             <div className="flex flex-wrap gap-2">
//                               {interest.projects.project_skills.slice(0, 3).map((skill, i) => (
//                                 <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">{skill.skill_name}</span>
//                               ))}
//                             </div>
//                           )}
//                         </div>
//                         <span className={`ml-4 px-4 py-1 rounded-full text-xs font-bold flex-shrink-0 ${interest.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : interest.status === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
//                           {interest.status.toUpperCase()}
//                         </span>
//                       </div>
//                     </Link>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </>
//         )}

//         {/* ══════════════════════════════════════════════════════════════════ */}
//         {/* ── ANALYTICS TAB ── */}
//         {/* ══════════════════════════════════════════════════════════════════ */}
//         {activeTab === 'analytics' && (
//           <div>
//             {analyticsLoading ? (
//               <div className="flex items-center justify-center py-24">
//                 <div className="text-center">
//                   <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
//                   <p className="text-gray-500 font-medium">Crunching your numbers...</p>
//                 </div>
//               </div>
//             ) : analytics ? (
//               <>
//                 {/* ── SECTION HEADER ── */}
//                 <div className="flex items-center justify-between mb-6">
//                   <div>
//                     <h2 className="text-2xl font-extrabold text-gray-900">📊 Your Analytics</h2>
//                     <p className="text-sm text-gray-400 mt-0.5">Personal stats + platform overview</p>
//                   </div>
//                   <button onClick={() => { setAnalytics(null); fetchAnalytics() }}
//                     className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:border-purple-300 hover:text-purple-600 transition-all">
//                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
//                     </svg>
//                     Refresh
//                   </button>
//                 </div>

//                 {/* ── PERSONAL STATS GRID ── */}
//                 <div className="mb-3">
//                   <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">👤 My Stats</h3>
//                   <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
//                     <StatCard emoji="🚀" label="Projects Created" value={analytics.projectsCreated} sub={`${analytics.openProjects} open`} color="purple"/>
//                     <StatCard emoji="👥" label="Interests Received" value={analytics.interestsReceived} sub={`${analytics.interestsAccepted} accepted`} color="blue"/>
//                     <StatCard emoji="📨" label="Applications Sent" value={analytics.interestsSent} sub={analytics.acceptanceRate !== null ? `${analytics.acceptanceRate}% accepted` : 'None yet'} color="green"/>
//                     <StatCard emoji="⭐" label="Avg Rating" value={analytics.avgRating ?? 'N/A'} sub={`${analytics.reviewsReceived} reviews`} color="yellow"/>
//                     <StatCard emoji="👥" label="Followers" value={analytics.followersCount} sub={`Following ${analytics.followingCount}`} color="pink"/>
//                     <StatCard emoji="🏅" label="Endorsements" value={analytics.endorsementsCount} sub="Skills endorsed" color="blue"/>
//                     <StatCard emoji="💬" label="Messages Sent" value={analytics.messagesSent} color="purple"/>
//                     <StatCard emoji="🔖" label="Bookmarks" value={analytics.bookmarksCount} color="gray"/>
//                   </div>
//                 </div>

//                 {/* ── ACTIVITY CHART ── */}
//                 <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
//                   <div className="flex items-center justify-between mb-4">
//                     <h3 className="text-base font-bold text-gray-800">📈 Activity — Last 14 Days</h3>
//                     <span className="text-xs text-gray-400">Platform-wide feed events</span>
//                   </div>
//                   <MiniBarChart data={analytics.activityByDay} color="#7c3aed" height={80}/>
//                   <div className="flex justify-between mt-2">
//                     <span className="text-xs text-gray-400">{analytics.activityByDay[0]?.label}</span>
//                     <span className="text-xs text-gray-400">{analytics.activityByDay[analytics.activityByDay.length - 1]?.label}</span>
//                   </div>
//                 </div>

//                 {/* ── INTERESTS BREAKDOWN ── */}
//                 <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
//                   <h3 className="text-base font-bold text-gray-800 mb-4">🎯 Interests Received on My Projects</h3>
//                   {analytics.interestsReceived === 0 ? (
//                     <p className="text-gray-400 text-sm text-center py-4">No interests received yet. Create a project to start getting applications!</p>
//                   ) : (
//                     <div className="space-y-3">
//                       <div className="flex items-center justify-between text-sm">
//                         <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-yellow-400 inline-block"></span>Pending</span>
//                         <span className="font-bold text-gray-800">{analytics.interestsPending}</span>
//                       </div>
//                       <ProgressBar value={analytics.interestsPending} max={analytics.interestsReceived} color="#f59e0b"/>
//                       <div className="flex items-center justify-between text-sm">
//                         <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>Accepted</span>
//                         <span className="font-bold text-gray-800">{analytics.interestsAccepted}</span>
//                       </div>
//                       <ProgressBar value={analytics.interestsAccepted} max={analytics.interestsReceived} color="#10b981"/>
//                       <div className="flex items-center justify-between text-sm">
//                         <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-400 inline-block"></span>Rejected</span>
//                         <span className="font-bold text-gray-800">{analytics.interestsReceived - analytics.interestsPending - analytics.interestsAccepted}</span>
//                       </div>
//                       <ProgressBar value={analytics.interestsReceived - analytics.interestsPending - analytics.interestsAccepted} max={analytics.interestsReceived} color="#f87171"/>
//                     </div>
//                   )}
//                 </div>

//                 {/* ── TOP PROJECTS ── */}
//                 {analytics.topProjects.length > 0 && (
//                   <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
//                     <h3 className="text-base font-bold text-gray-800 mb-4">🏆 My Projects by Interest</h3>
//                     <div className="space-y-3">
//                       {analytics.topProjects.map((p, i) => (
//                         <div key={p.id} className="flex items-center gap-3">
//                           <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold flex-shrink-0 ${i === 0 ? 'bg-yellow-100 text-yellow-700' : i === 1 ? 'bg-gray-100 text-gray-600' : 'bg-orange-50 text-orange-500'}`}>
//                             {i + 1}
//                           </span>
//                           <div className="flex-1 min-w-0">
//                             <p className="text-sm font-semibold text-gray-800 truncate">{p.title}</p>
//                             <div className="flex items-center gap-2 mt-1">
//                               <ProgressBar value={p.interestCount} max={Math.max(...analytics.topProjects.map(x => x.interestCount), 1)} color="#7c3aed"/>
//                             </div>
//                           </div>
//                           <span className="text-sm font-bold text-purple-600 flex-shrink-0">{p.interestCount} 👥</span>
//                           <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${p.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{p.status}</span>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {/* ── PLATFORM OVERVIEW ── */}
//                 <div className="mb-3 mt-8">
//                   <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">🌐 Platform Overview</h3>
//                   <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
//                     <StatCard emoji="👤" label="Total Users" value={analytics.totalUsers} color="purple"/>
//                     <StatCard emoji="🚀" label="Total Projects" value={analytics.totalProjects} sub={`${analytics.openProjectsPlatform} open`} color="blue"/>
//                     <StatCard emoji="🤝" label="Total Applications" value={analytics.totalInterests} color="green"/>
//                     <StatCard emoji="💬" label="Total Messages" value={analytics.totalMessages} color="yellow"/>
//                     <StatCard emoji="⭐" label="Total Reviews" value={analytics.totalReviews} color="pink"/>
//                     <StatCard emoji="👥" label="Total Follows" value={analytics.totalFollows} color="blue"/>
//                     <StatCard emoji="📊" label="Closed Projects" value={analytics.totalProjects - analytics.openProjectsPlatform} color="gray"/>
//                     <StatCard emoji="📈" label="Open Rate" value={analytics.totalProjects > 0 ? `${Math.round((analytics.openProjectsPlatform / analytics.totalProjects) * 100)}%` : '—'} sub="projects open" color="green"/>
//                   </div>
//                 </div>

//                 {/* ── PLATFORM RATIOS ── */}
//                 <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
//                   <h3 className="text-base font-bold text-gray-800 mb-4">📉 Platform Health</h3>
//                   <div className="space-y-4">
//                     <div>
//                       <div className="flex justify-between text-sm mb-1">
//                         <span className="text-gray-600">Applications per Project</span>
//                         <span className="font-bold text-gray-800">{analytics.totalProjects > 0 ? (analytics.totalInterests / analytics.totalProjects).toFixed(1) : '0'} avg</span>
//                       </div>
//                       <ProgressBar value={Math.min(analytics.totalInterests / Math.max(analytics.totalProjects, 1), 10)} max={10} color="#7c3aed"/>
//                     </div>
//                     <div>
//                       <div className="flex justify-between text-sm mb-1">
//                         <span className="text-gray-600">Messages per User</span>
//                         <span className="font-bold text-gray-800">{analytics.totalUsers > 0 ? (analytics.totalMessages / analytics.totalUsers).toFixed(1) : '0'} avg</span>
//                       </div>
//                       <ProgressBar value={Math.min(analytics.totalMessages / Math.max(analytics.totalUsers, 1), 20)} max={20} color="#3b82f6"/>
//                     </div>
//                     <div>
//                       <div className="flex justify-between text-sm mb-1">
//                         <span className="text-gray-600">Reviews per User</span>
//                         <span className="font-bold text-gray-800">{analytics.totalUsers > 0 ? (analytics.totalReviews / analytics.totalUsers).toFixed(1) : '0'} avg</span>
//                       </div>
//                       <ProgressBar value={Math.min(analytics.totalReviews / Math.max(analytics.totalUsers, 1), 5)} max={5} color="#f59e0b"/>
//                     </div>
//                     <div>
//                       <div className="flex justify-between text-sm mb-1">
//                         <span className="text-gray-600">Follows per User</span>
//                         <span className="font-bold text-gray-800">{analytics.totalUsers > 0 ? (analytics.totalFollows / analytics.totalUsers).toFixed(1) : '0'} avg</span>
//                       </div>
//                       <ProgressBar value={Math.min(analytics.totalFollows / Math.max(analytics.totalUsers, 1), 10)} max={10} color="#10b981"/>
//                     </div>
//                   </div>
//                 </div>

//               </>
//             ) : null}
//           </div>
//         )}

//       </div>
//     </div>
//   )
// }

'use client'

import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast, { Toaster } from 'react-hot-toast'
import NotificationBell from '@/app/components/NotificationBell'

export default function ProfilePage() {
  const router = useRouter()
  const fileInputRef = useRef(null)

  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [skills, setSkills] = useState([])
  const [myProjects, setMyProjects] = useState([])
  const [interestedProjects, setInterestedProjects] = useState([])
  const [savedProjects, setSavedProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [avatarUploading, setAvatarUploading] = useState(false)

  // Edit mode states
  const [isEditing, setIsEditing] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [editName, setEditName] = useState('')
  const [editCollege, setEditCollege] = useState('')
  const [editDepartment, setEditDepartment] = useState('')
  const [editMajor, setEditMajor] = useState('')
  const [editSkills, setEditSkills] = useState([])
  const [newSkill, setNewSkill] = useState('')

  // ── TAB STATE
  const [activeTab, setActiveTab] = useState('profile') // 'profile' | 'analytics'

  // ── ANALYTICS STATE
  const [analytics, setAnalytics] = useState(null)
  const [analyticsLoading, setAnalyticsLoading] = useState(false)

  useEffect(() => {
    fetchProfileData()
  }, [])

  // Fetch analytics when tab is switched to analytics
  useEffect(() => {
    if (activeTab === 'analytics' && !analytics && user) {
      fetchAnalytics()
    }
  }, [activeTab, user])

  async function fetchProfileData() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }
      setUser(user)

      const { data: profileData, error: profileError } = await supabase
        .from('profiles').select('*').eq('id', user.id).single()
      if (profileError) throw profileError
      setProfile(profileData)
      setEditName(profileData.name)
      setEditCollege(profileData.college)
      setEditDepartment(profileData.department)
      setEditMajor(profileData.major)

      const { data: skillsData } = await supabase.from('skills').select('*').eq('profile_id', user.id)
      setSkills(skillsData || [])
      setEditSkills(skillsData?.map(s => s.skill_name) || [])

      const { data: projectsData } = await supabase
        .from('projects').select('*, project_skills(skill_name)')
        .eq('creator_id', user.id).order('created_at', { ascending: false })
      setMyProjects(projectsData || [])

      const { data: interestsData } = await supabase
        .from('interests')
        .select(`*, projects (id, title, description, status, project_skills(skill_name))`)
        .eq('user_id', user.id)
      setInterestedProjects(interestsData || [])

      const { data: bookmarksData } = await supabase
        .from('bookmarks')
        .select(`id, created_at, projects (id, title, description, status, category, cover_image_url, project_skills(skill_name))`)
        .eq('user_id', user.id).order('created_at', { ascending: false })
      setSavedProjects(bookmarksData || [])

    } catch (error) {
      console.error('Error fetching profile:', error)
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  // ── FETCH ANALYTICS DATA ──────────────────────────────────────────────────
  async function fetchAnalytics() {
    if (!user) return
    setAnalyticsLoading(true)
    try {
      // ── PERSONAL STATS ──
      // My projects details
      const { data: myProjectsFull } = await supabase
        .from('projects').select('id, title, status, created_at, status_label')
        .eq('creator_id', user.id)

      // Total interests received on my projects
      const myProjectIds = (myProjectsFull || []).map(p => p.id)
      let interestsReceived = []
      if (myProjectIds.length > 0) {
        const { data } = await supabase
          .from('interests').select('id, status, project_id, created_at')
          .in('project_id', myProjectIds)
        interestsReceived = data || []
      }

      // My sent interests
      const { data: myInterestsSent } = await supabase
        .from('interests').select('id, status, created_at').eq('user_id', user.id)

      // Reviews I received
      const { data: reviewsReceived } = await supabase
        .from('reviews').select('id, rating, created_at').eq('reviewee_id', user.id)

      // Reviews I gave
      const { data: reviewsGiven } = await supabase
        .from('reviews').select('id, rating').eq('reviewer_id', user.id)

      // Followers count
      const { count: followersCount } = await supabase
        .from('follows').select('*', { count: 'exact', head: true }).eq('following_id', user.id)

      // Following count
      const { count: followingCount } = await supabase
        .from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', user.id)

      // Endorsements received
      const { count: endorsementsCount } = await supabase
        .from('skill_endorsements').select('*', { count: 'exact', head: true }).eq('endorsed_id', user.id)

      // Messages sent
      const { count: messagesSent } = await supabase
        .from('messages').select('*', { count: 'exact', head: true }).eq('sender_id', user.id)

      // Bookmarks saved
      const { count: bookmarksCount } = await supabase
        .from('bookmarks').select('*', { count: 'exact', head: true }).eq('user_id', user.id)

      // ── PLATFORM STATS ──
      const { count: totalUsers } = await supabase
        .from('profiles').select('*', { count: 'exact', head: true })

      const { count: totalProjects } = await supabase
        .from('projects').select('*', { count: 'exact', head: true })

      const { count: openProjects } = await supabase
        .from('projects').select('*', { count: 'exact', head: true }).eq('status', 'open')

      const { count: totalInterests } = await supabase
        .from('interests').select('*', { count: 'exact', head: true })

      const { count: totalMessages } = await supabase
        .from('messages').select('*', { count: 'exact', head: true })

      const { count: totalReviews } = await supabase
        .from('reviews').select('*', { count: 'exact', head: true })

      const { count: totalFollows } = await supabase
        .from('follows').select('*', { count: 'exact', head: true })

      // Recent activity (last 30 days) for activity chart
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
      const { data: recentActivity } = await supabase
        .from('activity_feed').select('created_at, type')
        .gte('created_at', thirtyDaysAgo).order('created_at', { ascending: true })

      // Top 5 projects by interests received
      const projectInterestMap = {}
      interestsReceived.forEach(i => {
        projectInterestMap[i.project_id] = (projectInterestMap[i.project_id] || 0) + 1
      })
      const topProjects = (myProjectsFull || [])
        .map(p => ({ ...p, interestCount: projectInterestMap[p.id] || 0 }))
        .sort((a, b) => b.interestCount - a.interestCount)
        .slice(0, 5)

      // Avg rating
      const avgRating = (reviewsReceived || []).length > 0
        ? ((reviewsReceived || []).reduce((s, r) => s + r.rating, 0) / (reviewsReceived || []).length).toFixed(1)
        : null

      // Interest acceptance rate
      const totalSent = (myInterestsSent || []).length
      const accepted = (myInterestsSent || []).filter(i => i.status === 'accepted').length
      const acceptanceRate = totalSent > 0 ? Math.round((accepted / totalSent) * 100) : null

      // Build activity by day for the last 14 days
      const activityByDay = buildActivityByDay(recentActivity || [], 14)

      setAnalytics({
        // Personal
        projectsCreated: (myProjectsFull || []).length,
        openProjects: (myProjectsFull || []).filter(p => p.status === 'open').length,
        interestsReceived: interestsReceived.length,
        interestsPending: interestsReceived.filter(i => i.status === 'pending').length,
        interestsAccepted: interestsReceived.filter(i => i.status === 'accepted').length,
        interestsSent: totalSent,
        interestsSentAccepted: accepted,
        acceptanceRate,
        reviewsReceived: (reviewsReceived || []).length,
        reviewsGiven: (reviewsGiven || []).length,
        avgRating,
        followersCount: followersCount || 0,
        followingCount: followingCount || 0,
        endorsementsCount: endorsementsCount || 0,
        messagesSent: messagesSent || 0,
        bookmarksCount: bookmarksCount || 0,
        topProjects,
        // Platform
        totalUsers: totalUsers || 0,
        totalProjects: totalProjects || 0,
        openProjectsPlatform: openProjects || 0,
        totalInterests: totalInterests || 0,
        totalMessages: totalMessages || 0,
        totalReviews: totalReviews || 0,
        totalFollows: totalFollows || 0,
        // Activity chart
        activityByDay,
      })
    } catch (error) {
      console.error('Analytics error:', error)
      toast.error('Failed to load analytics')
    } finally {
      setAnalyticsLoading(false)
    }
  }

  function buildActivityByDay(events, days) {
    const result = []
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().slice(0, 10)
      const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      const count = events.filter(e => e.created_at?.slice(0, 10) === dateStr).length
      result.push({ date: dateStr, label, count })
    }
    return result
  }

  // ── BOOKMARK REMOVE
  async function removeBookmark(bookmarkId, e) {
    e.preventDefault(); e.stopPropagation()
    try {
      const { error } = await supabase.from('bookmarks').delete().eq('id', bookmarkId)
      if (error) throw error
      setSavedProjects(prev => prev.filter(b => b.id !== bookmarkId))
      toast.success('Bookmark removed')
    } catch { toast.error('Failed to remove bookmark') }
  }

  // ── AVATAR
  async function handleAvatarClick() { fileInputRef.current?.click() }
  async function handleAvatarChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) { toast.error('Only JPG, PNG, or WEBP images are allowed'); return }
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be smaller than 2MB'); return }
    setAvatarUploading(true)
    try {
      const fileExt = file.name.split('.').pop()
      const filePath = `${user.id}/avatar.${fileExt}`
      const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true })
      if (uploadError) throw uploadError
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath)
      const { error: updateError } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id)
      if (updateError) throw updateError
      setProfile(prev => ({ ...prev, avatar_url: publicUrl }))
      toast.success('Profile picture updated!')
    } catch { toast.error('Failed to upload image. Please try again.') }
    finally { setAvatarUploading(false); e.target.value = '' }
  }

  function startEditing() { setIsEditing(true) }
  function cancelEditing() {
    setIsEditing(false)
    setEditName(profile.name); setEditCollege(profile.college)
    setEditDepartment(profile.department); setEditMajor(profile.major)
    setEditSkills(skills.map(s => s.skill_name))
  }
  function addSkill() {
    if (newSkill.trim() && !editSkills.includes(newSkill.trim()) && editSkills.length < 10) {
      setEditSkills([...editSkills, newSkill.trim()]); setNewSkill('')
    }
  }
  function removeSkill(skillToRemove) { setEditSkills(editSkills.filter(s => s !== skillToRemove)) }

  async function saveProfile() {
    if (editSkills.length === 0) { toast.error('Please add at least one skill'); return }
    setEditLoading(true)
    try {
      const { error: profileError } = await supabase.from('profiles').update({
        name: editName.trim(), college: editCollege.trim(),
        department: editDepartment.trim(), major: editMajor.trim(),
      }).eq('id', user.id)
      if (profileError) throw profileError
      await supabase.from('skills').delete().eq('profile_id', user.id)
      await supabase.from('skills').insert(editSkills.map(skill => ({ profile_id: user.id, skill_name: skill })))
      toast.success('Profile updated successfully!')
      setIsEditing(false); fetchProfileData()
    } catch { toast.error('Failed to update profile') }
    finally { setEditLoading(false) }
  }

  async function signOut() { await supabase.auth.signOut(); router.push('/auth') }

  function Avatar({ size = 'lg' }) {
    const sizeClasses = size === 'lg' ? 'w-24 h-24 text-4xl' : 'w-10 h-10 text-lg'
    return (
      <div className="relative group flex-shrink-0">
        {profile?.avatar_url ? (
          <img src={profile.avatar_url} alt={profile.name} className={`${sizeClasses} rounded-full object-cover border-4 border-purple-200`}/>
        ) : (
          <div className={`${sizeClasses} bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center`}>
            <span className="font-bold text-white">{profile?.name?.charAt(0).toUpperCase() || 'U'}</span>
          </div>
        )}
        {size === 'lg' && (
          <button onClick={handleAvatarClick} disabled={avatarUploading}
            className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
            {avatarUploading ? (
              <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
            ) : (
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
            )}
          </button>
        )}
        <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarChange} className="hidden"/>
      </div>
    )
  }

  // ── MINI BAR CHART COMPONENT
  function MiniBarChart({ data, color = '#7c3aed', height = 60 }) {
    if (!data || data.length === 0) return null
    const max = Math.max(...data.map(d => d.count), 1)
    return (
      <div className="flex items-end gap-0.5" style={{ height }}>
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center justify-end group relative">
            <div
              className="w-full rounded-t transition-all"
              style={{
                height: `${Math.max((d.count / max) * height, d.count > 0 ? 4 : 2)}px`,
                backgroundColor: d.count > 0 ? color : '#e5e7eb',
              }}
            />
            {/* Tooltip on hover */}
            <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              {d.label}: {d.count}
            </div>
          </div>
        ))}
      </div>
    )
  }

  // ── STAT CARD COMPONENT
  function StatCard({ emoji, label, value, sub, color = 'purple' }) {
    const colors = {
      purple: 'bg-purple-50 border-purple-100',
      blue: 'bg-blue-50 border-blue-100',
      green: 'bg-green-50 border-green-100',
      yellow: 'bg-yellow-50 border-yellow-100',
      pink: 'bg-pink-50 border-pink-100',
      gray: 'bg-gray-50 border-gray-100',
    }
    const textColors = {
      purple: 'text-purple-700', blue: 'text-blue-700', green: 'text-green-700',
      yellow: 'text-yellow-700', pink: 'text-pink-700', gray: 'text-gray-700',
    }
    return (
      <div className={`rounded-2xl border-2 p-5 ${colors[color]}`}>
        <div className="text-2xl mb-2">{emoji}</div>
        <div className={`text-3xl font-extrabold ${textColors[color]} mb-1`}>{value ?? '—'}</div>
        <div className="text-sm font-semibold text-gray-700">{label}</div>
        {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
      </div>
    )
  }

  // ── PROGRESS BAR COMPONENT
  function ProgressBar({ value, max, color = '#7c3aed' }) {
    const pct = max > 0 ? Math.min(Math.round((value / max) * 100), 100) : 0
    return (
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }}/>
      </div>
    )
  }

  const CATEGORY_EMOJIS = {
    'Web Dev':'🌐','Mobile App':'📱','AI/ML':'🤖','Data Science':'📊',
    'Design':'🎨','Game Dev':'🎮','Blockchain':'⛓️','IoT':'📡','Other':'💡',
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600 font-medium">Loading profile...</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <Toaster position="top-center"/>

      {/* ── NAVBAR ── */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/projects" className="flex items-center gap-2">
              <span className="text-2xl">✨</span>
              <h1 className="text-2xl font-bold text-purple-600">Social</h1>
            </Link>
            <div className="flex items-center gap-4">
              <NotificationBell/>
              <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">Projects</Link>
              <Link href="/messages" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">Messages</Link>
              <button onClick={signOut} className="text-gray-700 hover:text-red-600 transition-colors font-medium">Sign Out</button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── TAB SWITCHER ── */}
        <div className="flex gap-2 mb-8 bg-white rounded-2xl p-2 shadow-sm border border-gray-100">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'profile'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
            My Profile
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'analytics'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
            Analytics
          </button>
        </div>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* ── PROFILE TAB ── */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'profile' && (
          <>
            {/* ── PROFILE CARD ── */}
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-6">
                  <Avatar size="lg"/>
                  <div>
                    {!isEditing ? (
                      <>
                        <h1 className="text-3xl font-bold text-gray-900 mb-1">{profile?.name}</h1>
                        <p className="text-gray-500 text-sm mb-1">{profile?.email}</p>
                        <p className="text-sm text-gray-600 mt-1">{profile?.college} • {profile?.department}</p>
                        <p className="text-sm text-gray-600">{profile?.major}</p>
                        <p className="text-xs text-gray-400 mt-2">Hover over photo to change it</p>
                      </>
                    ) : (
                      <div className="space-y-3 w-72">
                        <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
                          placeholder="Full Name"/>
                        <input type="text" value={editCollege} onChange={(e) => setEditCollege(e.target.value)}
                          className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
                          placeholder="College/University"/>
                        <input type="text" value={editDepartment} onChange={(e) => setEditDepartment(e.target.value)}
                          className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
                          placeholder="Department"/>
                        <input type="text" value={editMajor} onChange={(e) => setEditMajor(e.target.value)}
                          className="w-full px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
                          placeholder="Major"/>
                      </div>
                    )}
                  </div>
                </div>
                {!isEditing ? (
                  <button onClick={startEditing} className="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors">Edit Profile</button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={cancelEditing} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors">Cancel</button>
                    <button onClick={saveProfile} disabled={editLoading}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:opacity-50">
                      {editLoading ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-6 border-t border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Skills</h2>
                {!isEditing ? (
                  <div className="flex flex-wrap gap-2">
                    {skills.length > 0 ? skills.map(skill => (
                      <span key={skill.id} className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium">{skill.skill_name}</span>
                    )) : <p className="text-gray-500">No skills added yet</p>}
                  </div>
                ) : (
                  <div>
                    <div className="flex gap-2 mb-3">
                      <input type="text" value={newSkill} onChange={(e) => setNewSkill(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                        className="flex-1 px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400"
                        placeholder="Add a skill..."/>
                      <button onClick={addSkill} disabled={!newSkill.trim() || editSkills.length >= 10}
                        className="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:bg-gray-300">+ Add</button>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {editSkills.map((skill, index) => (
                        <span key={index} className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium flex items-center gap-2">
                          {skill}
                          <button onClick={() => removeSkill(skill)} className="text-purple-600 hover:text-purple-800 font-bold text-lg">×</button>
                        </span>
                      ))}
                    </div>
                    <p className="text-sm text-gray-600 font-medium">{editSkills.length}/10 skills{editSkills.length === 0 && <span className="text-red-600"> (add at least one)</span>}</p>
                  </div>
                )}
              </div>
            </div>

            {/* ── MY PROJECTS ── */}
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">My Projects ({myProjects.length})</h2>
                <Link href="/create-project" className="bg-purple-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-purple-700 transition-colors text-sm">+ Create New</Link>
              </div>
              {myProjects.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">📝</div>
                  <p className="text-gray-600 mb-4">You have not created any projects yet.</p>
                  <Link href="/create-project" className="inline-block bg-purple-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-purple-700 transition-colors">Create Your First Project</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {myProjects.map(project => (
                    <Link key={project.id} href={`/project/${project.id}`}
                      className="block border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-900 mb-2">{project.title}</h3>
                          <p className="text-gray-600 text-sm line-clamp-2 mb-3">{project.description}</p>
                          {project.project_skills?.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {project.project_skills.slice(0, 3).map((skill, i) => (
                                <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">{skill.skill_name}</span>
                              ))}
                              {project.project_skills.length > 3 && <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">+{project.project_skills.length - 3} more</span>}
                            </div>
                          )}
                        </div>
                        <span className={`ml-4 px-4 py-1 rounded-full text-xs font-bold flex-shrink-0 ${project.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                          {project.status.toUpperCase()}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* ── SAVED PROJECTS ── */}
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">🔖 Saved Projects ({savedProjects.length})</h2>
                <Link href="/projects" className="text-purple-600 hover:text-purple-700 font-medium text-sm">Browse Projects →</Link>
              </div>
              {savedProjects.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🔖</div>
                  <p className="text-gray-600 mb-2">No saved projects yet.</p>
                  <p className="text-gray-400 text-sm mb-4">Click the bookmark icon on any project to save it here.</p>
                  <Link href="/projects" className="inline-block bg-purple-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-purple-700 transition-colors">Browse Projects</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedProjects.map(bookmark => {
                    const project = bookmark.projects
                    if (!project) return null
                    return (
                      <div key={bookmark.id} className="relative">
                        <Link href={`/project/${project.id}`}
                          className="block border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all pr-16">
                          <div className="flex items-start gap-4">
                            {project.cover_image_url ? (
                              <img src={project.cover_image_url} alt={project.title} className="w-16 h-16 rounded-lg object-cover flex-shrink-0"/>
                            ) : (
                              <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center flex-shrink-0">
                                <span className="text-2xl">{CATEGORY_EMOJIS[project.category] || '💡'}</span>
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <h3 className="text-lg font-bold text-gray-900 mb-1">{project.title}</h3>
                              {project.category && <span className="inline-block text-xs font-medium text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full mb-2">{CATEGORY_EMOJIS[project.category]} {project.category}</span>}
                              <p className="text-gray-600 text-sm line-clamp-2 mb-2">{project.description}</p>
                              {project.project_skills?.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {project.project_skills.slice(0, 3).map((skill, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">{skill.skill_name}</span>
                                  ))}
                                  {project.project_skills.length > 3 && <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">+{project.project_skills.length - 3} more</span>}
                                </div>
                              )}
                            </div>
                            <span className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold ${project.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{project.status?.toUpperCase()}</span>
                          </div>
                        </Link>
                        <button onClick={(e) => removeBookmark(bookmark.id, e)}
                          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-red-50 hover:bg-red-100 text-red-400 hover:text-red-600 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* ── INTERESTED PROJECTS ── */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Interested Projects ({interestedProjects.length})</h2>
              {interestedProjects.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🔍</div>
                  <p className="text-gray-600 mb-4">You have not expressed interest in any projects yet.</p>
                  <Link href="/projects" className="inline-block bg-purple-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-purple-700 transition-colors">Browse Projects</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {interestedProjects.map(interest => (
                    <Link key={interest.id} href={`/project/${interest.projects.id}`}
                      className="block border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-900 mb-2">{interest.projects.title}</h3>
                          <p className="text-gray-600 text-sm line-clamp-2 mb-3">{interest.projects.description}</p>
                          {interest.projects.project_skills?.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {interest.projects.project_skills.slice(0, 3).map((skill, i) => (
                                <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">{skill.skill_name}</span>
                              ))}
                            </div>
                          )}
                        </div>
                        <span className={`ml-4 px-4 py-1 rounded-full text-xs font-bold flex-shrink-0 ${interest.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : interest.status === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {interest.status.toUpperCase()}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* ── ANALYTICS TAB ── */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'analytics' && (
          <div>
            {analyticsLoading ? (
              <div className="flex items-center justify-center py-24">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p className="text-gray-500 font-medium">Crunching your numbers...</p>
                </div>
              </div>
            ) : analytics ? (
              <>
                {/* ── SECTION HEADER ── */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-gray-900">📊 Your Analytics</h2>
                    <p className="text-sm text-gray-400 mt-0.5">Personal stats + platform overview</p>
                  </div>
                  <button onClick={() => { setAnalytics(null); fetchAnalytics() }}
                    className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:border-purple-300 hover:text-purple-600 transition-all">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                    </svg>
                    Refresh
                  </button>
                </div>

                {/* ── PERSONAL STATS GRID ── */}
                <div className="mb-3">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">👤 My Stats</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                    <StatCard emoji="🚀" label="Projects Created" value={analytics.projectsCreated} sub={`${analytics.openProjects} open`} color="purple"/>
                    <StatCard emoji="👥" label="Interests Received" value={analytics.interestsReceived} sub={`${analytics.interestsAccepted} accepted`} color="blue"/>
                    <StatCard emoji="📨" label="Applications Sent" value={analytics.interestsSent} sub={analytics.acceptanceRate !== null ? `${analytics.acceptanceRate}% accepted` : 'None yet'} color="green"/>
                    <StatCard emoji="⭐" label="Avg Rating" value={analytics.avgRating ?? 'N/A'} sub={`${analytics.reviewsReceived} reviews`} color="yellow"/>
                    <StatCard emoji="👥" label="Followers" value={analytics.followersCount} sub={`Following ${analytics.followingCount}`} color="pink"/>
                    <StatCard emoji="🏅" label="Endorsements" value={analytics.endorsementsCount} sub="Skills endorsed" color="blue"/>
                    <StatCard emoji="💬" label="Messages Sent" value={analytics.messagesSent} color="purple"/>
                    <StatCard emoji="🔖" label="Bookmarks" value={analytics.bookmarksCount} color="gray"/>
                  </div>
                </div>

                {/* ── ACTIVITY CHART ── */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-gray-800">📈 Activity — Last 14 Days</h3>
                    <span className="text-xs text-gray-400">Platform-wide feed events</span>
                  </div>
                  <MiniBarChart data={analytics.activityByDay} color="#7c3aed" height={80}/>
                  <div className="flex justify-between mt-2">
                    <span className="text-xs text-gray-400">{analytics.activityByDay[0]?.label}</span>
                    <span className="text-xs text-gray-400">{analytics.activityByDay[analytics.activityByDay.length - 1]?.label}</span>
                  </div>
                </div>

                {/* ── INTERESTS BREAKDOWN ── */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                  <h3 className="text-base font-bold text-gray-800 mb-4">🎯 Interests Received on My Projects</h3>
                  {analytics.interestsReceived === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-4">No interests received yet. Create a project to start getting applications!</p>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-yellow-400 inline-block"></span>Pending</span>
                        <span className="font-bold text-gray-800">{analytics.interestsPending}</span>
                      </div>
                      <ProgressBar value={analytics.interestsPending} max={analytics.interestsReceived} color="#f59e0b"/>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>Accepted</span>
                        <span className="font-bold text-gray-800">{analytics.interestsAccepted}</span>
                      </div>
                      <ProgressBar value={analytics.interestsAccepted} max={analytics.interestsReceived} color="#10b981"/>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-400 inline-block"></span>Rejected</span>
                        <span className="font-bold text-gray-800">{analytics.interestsReceived - analytics.interestsPending - analytics.interestsAccepted}</span>
                      </div>
                      <ProgressBar value={analytics.interestsReceived - analytics.interestsPending - analytics.interestsAccepted} max={analytics.interestsReceived} color="#f87171"/>
                    </div>
                  )}
                </div>

                {/* ── TOP PROJECTS ── */}
                {analytics.topProjects.length > 0 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h3 className="text-base font-bold text-gray-800 mb-4">🏆 My Projects by Interest</h3>
                    <div className="space-y-3">
                      {analytics.topProjects.map((p, i) => (
                        <div key={p.id} className="flex items-center gap-3">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold flex-shrink-0 ${i === 0 ? 'bg-yellow-100 text-yellow-700' : i === 1 ? 'bg-gray-100 text-gray-600' : 'bg-orange-50 text-orange-500'}`}>
                            {i + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-800 truncate">{p.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <ProgressBar value={p.interestCount} max={Math.max(...analytics.topProjects.map(x => x.interestCount), 1)} color="#7c3aed"/>
                            </div>
                          </div>
                          <span className="text-sm font-bold text-purple-600 flex-shrink-0">{p.interestCount} 👥</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${p.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{p.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>
        )}

      </div>
    </div>
  )
}