// 'use client'

// import { useEffect, useState } from 'react'
// import { supabase } from '@/lib/supabase'
// import { useParams } from 'next/navigation'
// import Link from 'next/link'
// import toast, { Toaster } from 'react-hot-toast'

// export default function PublicProfilePage() {
//   const params = useParams()
//   const profileId = params.id

//   const [profileUser, setProfileUser] = useState(null)
//   const [currentUser, setCurrentUser] = useState(null)
//   const [skills, setSkills] = useState([])
//   const [projects, setProjects] = useState([])
//   const [receivedReviews, setReceivedReviews] = useState([])
//   const [loading, setLoading] = useState(true)

//   const [endorsements, setEndorsements] = useState([])
//   const [endorsingSkill, setEndorsingSkill] = useState(null)

//   const [isFollowing, setIsFollowing] = useState(false)
//   const [followLoading, setFollowLoading] = useState(false)
//   const [followerCount, setFollowerCount] = useState(0)
//   const [followingCount, setFollowingCount] = useState(0)
//   const [showFollowers, setShowFollowers] = useState(false)
//   const [showFollowing, setShowFollowing] = useState(false)
//   const [followersList, setFollowersList] = useState([])
//   const [followingList, setFollowingList] = useState([])
//   const [loadingList, setLoadingList] = useState(false)

//   // ── PDF EXPORT STATE
//   const [exportingPDF, setExportingPDF] = useState(false)

//   useEffect(() => {
//     if (profileId) fetchEverything()
//   }, [profileId])

//   async function fetchEverything() {
//     try {
//       const { data: { user } } = await supabase.auth.getUser()
//       setCurrentUser(user)

//       const { data: profileData, error: profileError } = await supabase
//         .from('profiles').select('*').eq('id', profileId).single()
//       if (profileError) throw profileError
//       setProfileUser(profileData)

//       const { data: skillsData } = await supabase
//         .from('skills').select('*').eq('profile_id', profileId)
//       setSkills(skillsData || [])

//       const { data: projectsData } = await supabase
//         .from('projects')
//         .select('*, project_skills(skill_name)')
//         .eq('creator_id', profileId)
//         .order('created_at', { ascending: false })
//       setProjects(projectsData || [])

//       const { data: reviewsData } = await supabase
//         .from('reviews')
//         .select(`*, reviewer:reviewer_id (id, name, avatar_url), projects:project_id (id, title)`)
//         .eq('reviewee_id', profileId)
//         .order('created_at', { ascending: false })
//       setReceivedReviews(reviewsData || [])

//       const { data: endorsementsData } = await supabase
//         .from('skill_endorsements')
//         .select(`*, endorser:endorser_id (id, name, avatar_url)`)
//         .eq('endorsed_id', profileId)
//       setEndorsements(endorsementsData || [])

//       const { count: fCount } = await supabase
//         .from('follows').select('*', { count: 'exact', head: true }).eq('following_id', profileId)
//       setFollowerCount(fCount || 0)

//       const { count: ingCount } = await supabase
//         .from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', profileId)
//       setFollowingCount(ingCount || 0)

//       if (user) {
//         const { data: followData } = await supabase
//           .from('follows').select('id')
//           .eq('follower_id', user.id).eq('following_id', profileId).single()
//         setIsFollowing(!!followData)
//       }
//     } catch (error) {
//       console.error('Error loading public profile:', error)
//       toast.error('Failed to load profile')
//     } finally {
//       setLoading(false)
//     }
//   }

//   // ── PDF EXPORT ────────────────────────────────────────────────────────────
//   function handleExportPDF() {
//     setExportingPDF(true)

//     const avgRating = getAverageRating()
//     const totalEndorsements = endorsements.length

//     const starsHTML = (rating) => {
//       let s = ''
//       for (let i = 1; i <= 5; i++) {
//         s += `<span style="color:${i <= Math.round(rating) ? '#f59e0b' : '#e5e7eb'}">★</span>`
//       }
//       return s
//     }

//     const skillsHTML = skills.length > 0
//       ? [...skills]
//           .sort((a, b) => getEndorsementCount(b.skill_name) - getEndorsementCount(a.skill_name))
//           .map(skill => {
//             const count = getEndorsementCount(skill.skill_name)
//             return `
//               <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#f9f5ff;border-radius:10px;margin-bottom:8px;border:1px solid #ede9fe;">
//                 <span style="font-weight:600;color:#7c3aed;">${skill.skill_name}</span>
//                 <span style="font-size:12px;color:#6b7280;">${count > 0 ? `${count} endorsement${count !== 1 ? 's' : ''}` : 'No endorsements yet'}</span>
//               </div>`
//           }).join('')
//       : '<p style="color:#9ca3af;font-size:14px;">No skills listed.</p>'

//     const projectsHTML = projects.length > 0
//       ? projects.map(p => `
//           <div style="border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:12px;">
//             <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
//               <span style="font-weight:700;font-size:16px;color:#111827;">${p.title}</span>
//               <span style="font-size:11px;font-weight:600;padding:3px 10px;border-radius:99px;background:${p.status === 'open' ? '#d1fae5' : '#f3f4f6'};color:${p.status === 'open' ? '#065f46' : '#6b7280'};">
//                 ${p.status === 'open' ? '🟢 Open' : '⚫ Closed'}
//               </span>
//             </div>
//             ${p.category ? `<span style="font-size:11px;background:#f5f3ff;color:#7c3aed;padding:2px 8px;border-radius:99px;">${p.category}</span>` : ''}
//             <p style="color:#6b7280;font-size:13px;margin:8px 0 0;">${p.description || ''}</p>
//           </div>`).join('')
//       : '<p style="color:#9ca3af;font-size:14px;">No projects yet.</p>'

//     const reviewsHTML = receivedReviews.length > 0
//       ? receivedReviews.map(r => `
//           <div style="border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:12px;background:#fafafa;">
//             <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
//               <div>
//                 <span style="font-weight:600;font-size:14px;color:#111827;">${r.reviewer?.name || 'Anonymous'}</span>
//                 ${r.projects?.title ? `<span style="font-size:12px;color:#7c3aed;margin-left:8px;">on "${r.projects.title}"</span>` : ''}
//                 <div style="font-size:11px;color:#9ca3af;margin-top:2px;">${new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
//               </div>
//               <div style="font-size:18px;">${starsHTML(r.rating)}</div>
//             </div>
//             ${r.review_text ? `<p style="font-size:13px;color:#4b5563;font-style:italic;background:#fff;border-radius:8px;padding:10px;border:1px solid #e5e7eb;">"${r.review_text}"</p>` : ''}
//           </div>`).join('')
//       : '<p style="color:#9ca3af;font-size:14px;">No reviews yet.</p>'

//     const html = `<!DOCTYPE html>
// <html>
// <head>
//   <meta charset="utf-8" />
//   <title>${profileUser.name} – Profile</title>
//   <style>
//     * { margin: 0; padding: 0; box-sizing: border-box; }
//     body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111827; background: #fff; padding: 40px; max-width: 800px; margin: 0 auto; }
//     @media print {
//       body { padding: 20px; }
//       .no-print { display: none !important; }
//       @page { margin: 15mm; }
//     }
//     .header-banner { background: linear-gradient(135deg, #7c3aed, #3b82f6); border-radius: 16px; padding: 32px; color: white; margin-bottom: 32px; }
//     .section { margin-bottom: 32px; }
//     .section-title { font-size: 18px; font-weight: 700; color: #111827; margin-bottom: 16px; padding-bottom: 8px; border-bottom: 2px solid #f3f4f6; }
//     .stat-row { display: flex; gap: 32px; margin-top: 16px; flex-wrap: wrap; }
//     .stat { text-align: center; }
//     .stat-num { font-size: 24px; font-weight: 800; color: white; }
//     .stat-label { font-size: 11px; color: rgba(255,255,255,0.75); margin-top: 2px; }
//     .print-btn { position: fixed; top: 20px; right: 20px; background: #7c3aed; color: white; border: none; padding: 10px 20px; border-radius: 10px; font-size: 14px; font-weight: 600; cursor: pointer; }
//     .print-btn:hover { background: #6d28d9; }
//   </style>
// </head>
// <body>
//   <button class="no-print print-btn" onclick="window.print()">🖨️ Print / Save PDF</button>

//   <div class="header-banner">
//     <h1 style="font-size:28px;font-weight:800;margin-bottom:4px;">${profileUser.name}</h1>
//     <p style="font-size:15px;opacity:0.9;margin-bottom:2px;">${profileUser.college || ''}</p>
//     <p style="font-size:13px;opacity:0.75;">${profileUser.department || ''} ${profileUser.major ? '• ' + profileUser.major : ''}</p>
//     ${avgRating ? `<div style="margin-top:10px;font-size:18px;">${starsHTML(parseFloat(avgRating))} <span style="font-size:14px;opacity:0.9;">${avgRating} avg rating (${receivedReviews.length} review${receivedReviews.length !== 1 ? 's' : ''})</span></div>` : ''}
//     <div class="stat-row">
//       <div class="stat"><div class="stat-num">${projects.length}</div><div class="stat-label">Projects</div></div>
//       <div class="stat"><div class="stat-num">${skills.length}</div><div class="stat-label">Skills</div></div>
//       <div class="stat"><div class="stat-num">${totalEndorsements}</div><div class="stat-label">Endorsements</div></div>
//       <div class="stat"><div class="stat-num">${followerCount}</div><div class="stat-label">Followers</div></div>
//       <div class="stat"><div class="stat-num">${followingCount}</div><div class="stat-label">Following</div></div>
//     </div>
//   </div>

//   <div class="section">
//     <div class="section-title">🛠️ Skills & Endorsements</div>
//     ${skillsHTML}
//   </div>

//   <div class="section">
//     <div class="section-title">🚀 Projects (${projects.length})</div>
//     ${projectsHTML}
//   </div>

//   <div class="section">
//     <div class="section-title">⭐ Reviews (${receivedReviews.length})</div>
//     ${reviewsHTML}
//   </div>

//   <div style="text-align:center;margin-top:40px;padding-top:20px;border-top:1px solid #e5e7eb;color:#9ca3af;font-size:12px;">
//     Generated from Social • ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
//   </div>
// </body>
// </html>`

//     const blob = new Blob([html], { type: 'text/html' })
//     const url = URL.createObjectURL(blob)
//     const win = window.open(url, '_blank')
//     if (win) {
//       win.onload = () => {
//         setTimeout(() => URL.revokeObjectURL(url), 10000)
//       }
//     }
//     setExportingPDF(false)
//     toast.success('PDF preview opened! Use Ctrl+P / Cmd+P to save.')
//   }

//   // ── FOLLOW / UNFOLLOW
//   async function handleFollow() {
//     if (!currentUser) { toast.error('Please sign in to follow users'); return }
//     if (isOwnProfile) { toast.error("You can't follow yourself"); return }
//     setFollowLoading(true)
//     try {
//       if (isFollowing) {
//         const { error } = await supabase.from('follows').delete()
//           .eq('follower_id', currentUser.id).eq('following_id', profileId)
//         if (error) throw error
//         setIsFollowing(false)
//         setFollowerCount(prev => prev - 1)
//         toast.success(`Unfollowed ${profileUser.name}`)
//       } else {
//         const { error } = await supabase.from('follows')
//           .insert({ follower_id: currentUser.id, following_id: profileId })
//         if (error) { if (error.code === '23505') toast.error('You already follow this person'); else throw error; return }
//         setIsFollowing(true)
//         setFollowerCount(prev => prev + 1)
//         toast.success(`Now following ${profileUser.name}!`)
//         const { data: myProfile } = await supabase.from('profiles').select('name').eq('id', currentUser.id).single()
//         await supabase.from('notifications').insert({
//           user_id: profileId, type: 'new_follower',
//           message: `${myProfile?.name || 'Someone'} started following you`,
//           link: `/profile/${currentUser.id}`,
//         })
//       }
//     } catch (error) {
//       toast.error('Failed to update follow')
//     } finally {
//       setFollowLoading(false)
//     }
//   }

//   async function loadFollowers() {
//     setLoadingList(true); setShowFollowers(true); setShowFollowing(false)
//     try {
//       const { data } = await supabase.from('follows')
//         .select(`follower:follower_id (id, name, avatar_url, college)`).eq('following_id', profileId)
//       setFollowersList(data?.map(d => d.follower).filter(Boolean) || [])
//     } catch { toast.error('Failed to load followers') }
//     finally { setLoadingList(false) }
//   }

//   async function loadFollowing() {
//     setLoadingList(true); setShowFollowing(true); setShowFollowers(false)
//     try {
//       const { data } = await supabase.from('follows')
//         .select(`following:following_id (id, name, avatar_url, college)`).eq('follower_id', profileId)
//       setFollowingList(data?.map(d => d.following).filter(Boolean) || [])
//     } catch { toast.error('Failed to load following') }
//     finally { setLoadingList(false) }
//   }

//   async function handleEndorse(skillName) {
//     if (!currentUser) { toast.error('Please sign in to endorse skills'); return }
//     if (isOwnProfile) { toast.error("You can't endorse your own skills"); return }
//     setEndorsingSkill(skillName)
//     try {
//       const alreadyEndorsed = endorsements.some(e => e.endorser_id === currentUser.id && e.skill_name === skillName)
//       if (alreadyEndorsed) {
//         const { error } = await supabase.from('skill_endorsements').delete()
//           .eq('endorser_id', currentUser.id).eq('endorsed_id', profileId).eq('skill_name', skillName)
//         if (error) throw error
//         setEndorsements(prev => prev.filter(e => !(e.endorser_id === currentUser.id && e.skill_name === skillName)))
//         toast.success(`Removed endorsement for ${skillName}`)
//       } else {
//         const { data, error } = await supabase.from('skill_endorsements')
//           .insert({ endorser_id: currentUser.id, endorsed_id: profileId, skill_name: skillName })
//           .select(`*, endorser:endorser_id (id, name, avatar_url)`).single()
//         if (error) { if (error.code === '23505') toast.error('Already endorsed'); else throw error; return }
//         setEndorsements(prev => [...prev, data])
//         toast.success(`Endorsed ${skillName}!`)
//       }
//     } catch { toast.error('Failed to update endorsement') }
//     finally { setEndorsingSkill(null) }
//   }

//   function getEndorsementCount(skillName) { return endorsements.filter(e => e.skill_name === skillName).length }
//   function iEndorsedThis(skillName) { return endorsements.some(e => e.endorser_id === currentUser?.id && e.skill_name === skillName) }
//   function getEndorsers(skillName) { return endorsements.filter(e => e.skill_name === skillName).map(e => e.endorser).filter(Boolean) }
//   function getAverageRating() {
//     if (receivedReviews.length === 0) return null
//     return (receivedReviews.reduce((sum, r) => sum + r.rating, 0) / receivedReviews.length).toFixed(1)
//   }

//   function StarDisplay({ rating, size = 'w-5 h-5' }) {
//     return (
//       <div className="flex gap-0.5">
//         {[1,2,3,4,5].map(star => (
//           <svg key={star} className={`${size} ${star <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-200'}`}
//             fill="currentColor" viewBox="0 0 20 20">
//             <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
//           </svg>
//         ))}
//       </div>
//     )
//   }

//   function PersonCard({ person }) {
//     return (
//       <Link href={`/profile/${person.id}`}
//         onClick={() => { setShowFollowers(false); setShowFollowing(false) }}
//         className="flex items-center gap-3 p-3 rounded-xl hover:bg-purple-50 transition-colors">
//         {person.avatar_url ? (
//           <img src={person.avatar_url} alt={person.name} className="w-10 h-10 rounded-full object-cover border-2 border-purple-100" />
//         ) : (
//           <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center flex-shrink-0">
//             <span className="text-sm font-bold text-white">{person.name?.charAt(0) || 'U'}</span>
//           </div>
//         )}
//         <div>
//           <p className="font-medium text-gray-900 text-sm">{person.name}</p>
//           {person.college && <p className="text-xs text-gray-500">{person.college}</p>}
//         </div>
//       </Link>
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

//   if (!profileUser) return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
//       <div className="text-center">
//         <div className="text-6xl mb-4">😕</div>
//         <p className="text-xl font-bold text-gray-700 mb-2">Profile not found</p>
//         <Link href="/projects" className="bg-purple-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-purple-700 transition-colors">Back to Projects</Link>
//       </div>
//     </div>
//   )

//   const isOwnProfile = currentUser?.id === profileId
//   const avgRating = getAverageRating()
//   const totalEndorsements = endorsements.length

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
//       <Toaster position="top-center" />

//       {/* ── FOLLOWERS MODAL ── */}
//       {(showFollowers || showFollowing) && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
//             <div className="flex items-center justify-between p-5 border-b border-gray-100">
//               <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
//                 <button onClick={loadFollowers} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${showFollowers ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500'}`}>
//                   Followers ({followerCount})
//                 </button>
//                 <button onClick={loadFollowing} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${showFollowing ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500'}`}>
//                   Following ({followingCount})
//                 </button>
//               </div>
//               <button onClick={() => { setShowFollowers(false); setShowFollowing(false) }}
//                 className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors">
//                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                 </svg>
//               </button>
//             </div>
//             <div className="p-3 max-h-80 overflow-y-auto">
//               {loadingList ? (
//                 <div className="flex items-center justify-center py-8">
//                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
//                 </div>
//               ) : (
//                 <>
//                   {showFollowers && (followersList.length === 0
//                     ? <p className="text-center text-gray-400 text-sm py-6">No followers yet</p>
//                     : followersList.map(p => <PersonCard key={p.id} person={p} />))}
//                   {showFollowing && (followingList.length === 0
//                     ? <p className="text-center text-gray-400 text-sm py-6">Not following anyone yet</p>
//                     : followingList.map(p => <PersonCard key={p.id} person={p} />))}
//                 </>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ── NAVBAR ── */}
//       <nav className="bg-white shadow-sm border-b border-gray-200">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between items-center h-16">
//             <Link href="/projects" className="flex items-center gap-2">
//               <span className="text-2xl">✨</span>
//               <h1 className="text-2xl font-bold text-purple-600">Social</h1>
//             </Link>
//             <div className="flex items-center gap-3">
//               {/* ── EXPORT PDF BUTTON ── */}
//               <button
//                 onClick={handleExportPDF}
//                 disabled={exportingPDF}
//                 className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-purple-200 text-purple-600 rounded-lg font-medium hover:bg-purple-50 hover:border-purple-400 transition-all text-sm disabled:opacity-50"
//               >
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
//                     d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
//                 </svg>
//                 Export PDF
//               </button>
//               {isOwnProfile ? (
//                 <Link href="/profile" className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors text-sm">
//                   Edit My Profile
//                 </Link>
//               ) : (
//                 <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">← Back to Projects</Link>
//               )}
//             </div>
//           </div>
//         </div>
//       </nav>

//       <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

//         {/* ── PROFILE HEADER CARD ── */}
//         <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
//           <div className="h-32 bg-gradient-to-r from-purple-500 via-purple-600 to-blue-500" />
//           <div className="px-8 pb-8">
//             <div className="flex items-end justify-between -mt-12 mb-5">
//               {profileUser.avatar_url ? (
//                 <img src={profileUser.avatar_url} alt={profileUser.name}
//                   className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg" />
//               ) : (
//                 <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 border-4 border-white shadow-lg flex items-center justify-center">
//                   <span className="text-3xl font-bold text-white">{profileUser.name?.charAt(0).toUpperCase() || 'U'}</span>
//                 </div>
//               )}
//               <div className="flex gap-3 mb-1">
//                 {currentUser && !isOwnProfile && (
//                   <>
//                     <button onClick={handleFollow} disabled={followLoading}
//                       className={`px-5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-sm disabled:opacity-50 ${
//                         isFollowing ? 'bg-white border-2 border-purple-300 text-purple-600 hover:border-red-300 hover:text-red-500'
//                                     : 'bg-purple-600 text-white hover:bg-purple-700'}`}>
//                       {followLoading ? (
//                         <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
//                           <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                           <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
//                         </svg>
//                       ) : isFollowing ? (
//                         <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>Following</>
//                       ) : (
//                         <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Follow</>
//                       )}
//                     </button>
//                     <Link href="/messages" className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors flex items-center gap-2">
//                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
//                       </svg>
//                       Message
//                     </Link>
//                   </>
//                 )}
//                 {isOwnProfile && (
//                   <span className="px-4 py-2 bg-purple-50 text-purple-600 rounded-xl text-sm font-medium border border-purple-200">👤 Your Profile</span>
//                 )}
//               </div>
//             </div>

//             <div className="mb-5">
//               <div className="flex items-center gap-3 flex-wrap mb-1">
//                 <h1 className="text-3xl font-bold text-gray-900">{profileUser.name}</h1>
//                 {avgRating && (
//                   <div className="flex items-center gap-1.5 bg-yellow-50 border border-yellow-200 px-3 py-1 rounded-full">
//                     <StarDisplay rating={parseFloat(avgRating)} size="w-4 h-4" />
//                     <span className="text-sm font-bold text-yellow-700">{avgRating}</span>
//                     <span className="text-xs text-yellow-600">({receivedReviews.length} review{receivedReviews.length !== 1 ? 's' : ''})</span>
//                   </div>
//                 )}
//               </div>
//               <p className="text-gray-600 font-medium">{profileUser.college}</p>
//               <p className="text-sm text-gray-500">{profileUser.department} • {profileUser.major}</p>
//             </div>

//             <div className="flex gap-6 py-4 border-t border-b border-gray-100 mb-6 flex-wrap">
//               <div className="text-center"><p className="text-2xl font-bold text-gray-900">{projects.length}</p><p className="text-xs text-gray-500 font-medium mt-0.5">Projects</p></div>
//               <div className="text-center"><p className="text-2xl font-bold text-gray-900">{skills.length}</p><p className="text-xs text-gray-500 font-medium mt-0.5">Skills</p></div>
//               <div className="text-center"><p className="text-2xl font-bold text-blue-600">{totalEndorsements}</p><p className="text-xs text-gray-500 font-medium mt-0.5">Endorsements</p></div>
//               <button onClick={loadFollowers} className="text-center hover:opacity-70 transition-opacity">
//                 <p className="text-2xl font-bold text-gray-900">{followerCount}</p><p className="text-xs text-gray-500 font-medium mt-0.5">Followers</p>
//               </button>
//               <button onClick={loadFollowing} className="text-center hover:opacity-70 transition-opacity">
//                 <p className="text-2xl font-bold text-gray-900">{followingCount}</p><p className="text-xs text-gray-500 font-medium mt-0.5">Following</p>
//               </button>
//               {avgRating && (
//                 <div className="text-center"><p className="text-2xl font-bold text-yellow-500">{avgRating} ⭐</p><p className="text-xs text-gray-500 font-medium mt-0.5">Avg Rating</p></div>
//               )}
//             </div>

//             {/* Skills */}
//             <div>
//               <div className="flex items-center justify-between mb-4">
//                 <h2 className="text-lg font-bold text-gray-900">Skills</h2>
//                 {currentUser && !isOwnProfile && <p className="text-xs text-gray-400">👆 Click Endorse to vouch for a skill</p>}
//               </div>
//               {skills.length > 0 ? (
//                 <div className="space-y-3">
//                   {[...skills].sort((a,b) => getEndorsementCount(b.skill_name) - getEndorsementCount(a.skill_name)).map(skill => {
//                     const count = getEndorsementCount(skill.skill_name)
//                     const endorsed = iEndorsedThis(skill.skill_name)
//                     const endorsers = getEndorsers(skill.skill_name)
//                     const isLoading = endorsingSkill === skill.skill_name
//                     return (
//                       <div key={skill.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-purple-200 transition-colors">
//                         <div className="flex items-center gap-3 flex-1 min-w-0">
//                           <span className={`px-3 py-1.5 rounded-full text-sm font-medium flex-shrink-0 ${count > 0 ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>{skill.skill_name}</span>
//                           {endorsers.length > 0 && (
//                             <div className="flex -space-x-1.5">
//                               {endorsers.slice(0,4).map(e => e?.avatar_url ? (
//                                 <img key={e.id} src={e.avatar_url} alt={e.name} title={e.name} className="w-6 h-6 rounded-full object-cover border-2 border-white" />
//                               ) : (
//                                 <div key={e.id} title={e.name} className="w-6 h-6 rounded-full bg-purple-300 border-2 border-white flex items-center justify-center">
//                                   <span className="text-xs font-bold text-white">{e?.name?.charAt(0) || 'U'}</span>
//                                 </div>
//                               ))}
//                               {endorsers.length > 4 && <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center"><span className="text-xs font-bold text-gray-500">+{endorsers.length-4}</span></div>}
//                             </div>
//                           )}
//                           {count > 0 && <span className="text-xs font-medium text-gray-500">{count} endorsement{count !== 1 ? 's' : ''}</span>}
//                         </div>
//                         {currentUser && !isOwnProfile && (
//                           <button onClick={() => handleEndorse(skill.skill_name)} disabled={isLoading}
//                             className={`flex-shrink-0 ml-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all ${
//                               endorsed ? 'bg-blue-500 border-blue-500 text-white hover:bg-blue-600' : 'bg-white border-gray-200 text-gray-500 hover:border-blue-400 hover:text-blue-500'
//                             } disabled:opacity-50`}>
//                             {isLoading ? <svg className="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
//                               : endorsed ? <><svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>Endorsed</>
//                               : <><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4"/></svg>Endorse</>}
//                           </button>
//                         )}
//                         {isOwnProfile && count === 0 && <span className="text-xs text-gray-300 ml-3">No endorsements yet</span>}
//                       </div>
//                     )
//                   })}
//                 </div>
//               ) : <p className="text-gray-400 text-sm">No skills listed yet.</p>}
//             </div>
//           </div>
//         </div>

//         {/* ── PROJECTS ── */}
//         <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
//           <h2 className="text-2xl font-bold text-gray-900 mb-6">🚀 Projects ({projects.length})</h2>
//           {projects.length === 0 ? (
//             <div className="text-center py-8"><div className="text-5xl mb-3">📝</div><p className="text-gray-500">No projects created yet.</p></div>
//           ) : (
//             <div className="space-y-4">
//               {projects.map(project => (
//                 <Link key={project.id} href={`/project/${project.id}`}
//                   className="block border-2 border-gray-100 rounded-xl p-5 hover:border-purple-300 hover:shadow-md transition-all">
//                   <div className="flex items-start gap-4">
//                     {project.cover_image_url ? (
//                       <img src={project.cover_image_url} alt={project.title} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
//                     ) : (
//                       <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center flex-shrink-0">
//                         <span className="text-2xl">{CATEGORY_EMOJIS[project.category] || '💡'}</span>
//                       </div>
//                     )}
//                     <div className="flex-1 min-w-0">
//                       <div className="flex items-start justify-between gap-2 mb-1">
//                         <h3 className="text-lg font-bold text-gray-900">{project.title}</h3>
//                         <span className={`flex-shrink-0 px-3 py-0.5 rounded-full text-xs font-bold ${project.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
//                           {project.status === 'open' ? '🟢 Open' : '⚫ Closed'}
//                         </span>
//                       </div>
//                       {project.category && <span className="inline-block text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full mb-2">{CATEGORY_EMOJIS[project.category]} {project.category}</span>}
//                       <p className="text-gray-500 text-sm line-clamp-2 mb-2">{project.description}</p>
//                       {project.project_skills?.length > 0 && (
//                         <div className="flex flex-wrap gap-1">
//                           {project.project_skills.slice(0,4).map((skill,i) => (
//                             <span key={i} className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">{skill.skill_name}</span>
//                           ))}
//                           {project.project_skills.length > 4 && <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full text-xs">+{project.project_skills.length - 4} more</span>}
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </Link>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* ── REVIEWS ── */}
//         <div className="bg-white rounded-2xl shadow-xl p-8">
//           <div className="flex items-center gap-4 mb-6">
//             <h2 className="text-2xl font-bold text-gray-900">⭐ Reviews ({receivedReviews.length})</h2>
//             {avgRating && (
//               <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 px-4 py-2 rounded-xl">
//                 <StarDisplay rating={parseFloat(avgRating)} size="w-5 h-5" />
//                 <span className="text-lg font-bold text-yellow-700">{avgRating}</span>
//               </div>
//             )}
//           </div>
//           {receivedReviews.length === 0 ? (
//             <div className="text-center py-8"><div className="text-5xl mb-3">💬</div><p className="text-gray-500">No reviews yet.</p></div>
//           ) : (
//             <div className="space-y-5">
//               {receivedReviews.map(review => (
//                 <div key={review.id} className="border border-gray-100 rounded-xl p-5 bg-gray-50">
//                   <div className="flex items-start justify-between mb-3">
//                     <div className="flex items-center gap-3">
//                       {review.reviewer?.avatar_url ? (
//                         <img src={review.reviewer.avatar_url} alt={review.reviewer.name} className="w-10 h-10 rounded-full object-cover border-2 border-gray-200" />
//                       ) : (
//                         <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
//                           <span className="text-lg font-bold text-purple-600">{review.reviewer?.name?.charAt(0) || 'U'}</span>
//                         </div>
//                       )}
//                       <div>
//                         <p className="font-medium text-gray-900 text-sm">{review.reviewer?.name}</p>
//                         {review.projects?.title && (
//                           <Link href={`/project/${review.projects.id}`} className="text-xs text-purple-500 hover:text-purple-700 hover:underline">
//                             on "{review.projects.title}"
//                           </Link>
//                         )}
//                         <p className="text-xs text-gray-400 mt-0.5">{new Date(review.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</p>
//                       </div>
//                     </div>
//                     <StarDisplay rating={review.rating} size="w-5 h-5" />
//                   </div>
//                   {review.review_text && (
//                     <p className="text-gray-600 text-sm leading-relaxed bg-white rounded-lg p-3 border border-gray-100">"{review.review_text}"</p>
//                   )}
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

'use client'

import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import toast, { Toaster } from 'react-hot-toast'

export default function PublicProfilePage() {
  const params = useParams()
  const profileId = params.id

  const [profileUser, setProfileUser] = useState(null)
  const [currentUser, setCurrentUser] = useState(null)
  const [skills, setSkills] = useState([])
  const [projects, setProjects] = useState([])
  const [receivedReviews, setReceivedReviews] = useState([])
  const [loading, setLoading] = useState(true)

  const [endorsements, setEndorsements] = useState([])
  const [endorsingSkill, setEndorsingSkill] = useState(null)

  const [isFollowing, setIsFollowing] = useState(false)
  const [followLoading, setFollowLoading] = useState(false)
  const [followerCount, setFollowerCount] = useState(0)
  const [followingCount, setFollowingCount] = useState(0)
  const [showFollowers, setShowFollowers] = useState(false)
  const [showFollowing, setShowFollowing] = useState(false)
  const [followersList, setFollowersList] = useState([])
  const [followingList, setFollowingList] = useState([])
  const [loadingList, setLoadingList] = useState(false)

  // ── PDF EXPORT STATE
  const [exportingPDF, setExportingPDF] = useState(false)


  // ── SHARE STATES
  const [showShareModal, setShowShareModal] = useState(false)
  const [shareLinkCopied, setShareLinkCopied] = useState(false)
  const shareCardRef = useRef(null)

  useEffect(() => {
    if (profileId) fetchEverything()
  }, [profileId])

  async function fetchEverything() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUser(user)

      const { data: profileData, error: profileError } = await supabase
        .from('profiles').select('*').eq('id', profileId).single()
      if (profileError) throw profileError
      setProfileUser(profileData)

      const { data: skillsData } = await supabase
        .from('skills').select('*').eq('profile_id', profileId)
      setSkills(skillsData || [])

      const { data: projectsData } = await supabase
        .from('projects')
        .select('*, project_skills(skill_name)')
        .eq('creator_id', profileId)
        .order('created_at', { ascending: false })
      setProjects(projectsData || [])

      const { data: reviewsData } = await supabase
        .from('reviews')
        .select(`*, reviewer:reviewer_id (id, name, avatar_url), projects:project_id (id, title)`)
        .eq('reviewee_id', profileId)
        .order('created_at', { ascending: false })
      setReceivedReviews(reviewsData || [])

      const { data: endorsementsData } = await supabase
        .from('skill_endorsements')
        .select(`*, endorser:endorser_id (id, name, avatar_url)`)
        .eq('endorsed_id', profileId)
      setEndorsements(endorsementsData || [])

      const { count: fCount } = await supabase
        .from('follows').select('*', { count: 'exact', head: true }).eq('following_id', profileId)
      setFollowerCount(fCount || 0)

      const { count: ingCount } = await supabase
        .from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', profileId)
      setFollowingCount(ingCount || 0)

      if (user) {
        const { data: followData } = await supabase
          .from('follows').select('id')
          .eq('follower_id', user.id).eq('following_id', profileId).single()
        setIsFollowing(!!followData)
      }
    } catch (error) {
      console.error('Error loading public profile:', error)
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  // ── SHARE FUNCTIONS ───────────────────────────────────────────────────────
  async function copyShareLink() {
    const url = `${window.location.origin}/profile/${profileId}`
    try {
      await navigator.clipboard.writeText(url)
      setShareLinkCopied(true)
      setTimeout(() => setShareLinkCopied(false), 2500)
      toast.success('Link copied to clipboard!')
    } catch { toast.error('Failed to copy link') }
  }

  function downloadShareCard() {
    const avgR = getAverageRating()
    const starsStr = avgR ? '★'.repeat(Math.round(parseFloat(avgR))) + '☆'.repeat(5 - Math.round(parseFloat(avgR))) : ''
    const topSkills = [...skills]
      .sort((a, b) => getEndorsementCount(b.skill_name) - getEndorsementCount(a.skill_name))
      .slice(0, 5).map(s => s.skill_name).join(' · ')

    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="0 0 600 340">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#7c3aed"/>
      <stop offset="100%" style="stop-color:#2563eb"/>
    </linearGradient>
  </defs>
  <rect width="600" height="340" fill="url(#bg)"/>
  <circle cx="520" cy="50" r="90" fill="white" fill-opacity="0.05"/>
  <circle cx="60" cy="300" r="70" fill="white" fill-opacity="0.05"/>

  <!-- Card -->
  <rect x="24" y="24" width="552" height="292" rx="20" fill="white" filter="drop-shadow(0 8px 24px rgba(0,0,0,0.2))"/>
  <rect x="24" y="24" width="552" height="6" rx="0" fill="url(#bg)"/>

  <!-- Avatar circle -->
  <circle cx="72" cy="100" r="32" fill="#ede9fe"/>
  <text x="72" y="108" font-family="system-ui,sans-serif" font-size="24" font-weight="800" fill="#7c3aed" text-anchor="middle">${(profileUser?.name || 'U').charAt(0).toUpperCase()}</text>

  <!-- Name and info -->
  <text x="118" y="88" font-family="system-ui,sans-serif" font-size="22" font-weight="800" fill="#111827">${(profileUser?.name || '').slice(0, 28)}</text>
  <text x="118" y="110" font-family="system-ui,sans-serif" font-size="13" fill="#7c3aed" font-weight="600">${(profileUser?.college || '').slice(0, 40)}</text>
  <text x="118" y="128" font-family="system-ui,sans-serif" font-size="12" fill="#9ca3af">${(profileUser?.department || '').slice(0, 35)}${profileUser?.major ? ' · ' + (profileUser?.major || '').slice(0, 20) : ''}</text>

  ${avgR ? `<text x="44" y="168" font-family="system-ui,sans-serif" font-size="20" fill="#f59e0b">${starsStr}</text>
  <text x="${44 + Math.round(parseFloat(avgR)) * 22 + (5 - Math.round(parseFloat(avgR))) * 22 + 8}" y="168" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#92400e">${avgR}/5 avg</text>` : ''}

  <!-- Skills -->
  ${topSkills ? `<text x="44" y="200" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#7c3aed">🛠 ${topSkills}</text>` : ''}

  <!-- Divider -->
  <line x1="44" y1="218" x2="556" y2="218" stroke="#e5e7eb" stroke-width="1"/>

  <!-- Stats -->
  <text x="44" y="248" font-family="system-ui,sans-serif" font-size="24" font-weight="800" fill="#111827">${projects.length}</text>
  <text x="44" y="266" font-family="system-ui,sans-serif" font-size="10" fill="#9ca3af">Projects</text>

  <text x="150" y="248" font-family="system-ui,sans-serif" font-size="24" font-weight="800" fill="#111827">${skills.length}</text>
  <text x="150" y="266" font-family="system-ui,sans-serif" font-size="10" fill="#9ca3af">Skills</text>

  <text x="256" y="248" font-family="system-ui,sans-serif" font-size="24" font-weight="800" fill="#2563eb">${endorsements.length}</text>
  <text x="256" y="266" font-family="system-ui,sans-serif" font-size="10" fill="#9ca3af">Endorsements</text>

  <text x="362" y="248" font-family="system-ui,sans-serif" font-size="24" font-weight="800" fill="#111827">${followerCount}</text>
  <text x="362" y="266" font-family="system-ui,sans-serif" font-size="10" fill="#9ca3af">Followers</text>

  <text x="468" y="248" font-family="system-ui,sans-serif" font-size="24" font-weight="800" fill="#111827">${receivedReviews.length}</text>
  <text x="468" y="266" font-family="system-ui,sans-serif" font-size="10" fill="#9ca3af">Reviews</text>

  <!-- Branding -->
  <text x="556" y="300" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#c4b5fd" text-anchor="end">✨ Social</text>
</svg>`

    const blob = new Blob([svgContent], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(profileUser?.name || 'profile').replace(/\s+/g, '-').toLowerCase()}-share-card.svg`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Share card downloaded!')
  }

  // ── PDF EXPORT ────────────────────────────────────────────────────────────
  function handleExportPDF() {
    setExportingPDF(true)

    const avgRating = getAverageRating()
    const totalEndorsements = endorsements.length

    const starsHTML = (rating) => {
      let s = ''
      for (let i = 1; i <= 5; i++) {
        s += `<span style="color:${i <= Math.round(rating) ? '#f59e0b' : '#e5e7eb'}">★</span>`
      }
      return s
    }

    const skillsHTML = skills.length > 0
      ? [...skills]
          .sort((a, b) => getEndorsementCount(b.skill_name) - getEndorsementCount(a.skill_name))
          .map(skill => {
            const count = getEndorsementCount(skill.skill_name)
            return `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#f9f5ff;border-radius:10px;margin-bottom:8px;border:1px solid #ede9fe;">
                <span style="font-weight:600;color:#7c3aed;">${skill.skill_name}</span>
                <span style="font-size:12px;color:#6b7280;">${count > 0 ? `${count} endorsement${count !== 1 ? 's' : ''}` : 'No endorsements yet'}</span>
              </div>`
          }).join('')
      : '<p style="color:#9ca3af;font-size:14px;">No skills listed.</p>'

    const projectsHTML = projects.length > 0
      ? projects.map(p => `
          <div style="border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:12px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
              <span style="font-weight:700;font-size:16px;color:#111827;">${p.title}</span>
              <span style="font-size:11px;font-weight:600;padding:3px 10px;border-radius:99px;background:${p.status === 'open' ? '#d1fae5' : '#f3f4f6'};color:${p.status === 'open' ? '#065f46' : '#6b7280'};">
                ${p.status === 'open' ? '🟢 Open' : '⚫ Closed'}
              </span>
            </div>
            ${p.category ? `<span style="font-size:11px;background:#f5f3ff;color:#7c3aed;padding:2px 8px;border-radius:99px;">${p.category}</span>` : ''}
            <p style="color:#6b7280;font-size:13px;margin:8px 0 0;">${p.description || ''}</p>
          </div>`).join('')
      : '<p style="color:#9ca3af;font-size:14px;">No projects yet.</p>'

    const reviewsHTML = receivedReviews.length > 0
      ? receivedReviews.map(r => `
          <div style="border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:12px;background:#fafafa;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <div>
                <span style="font-weight:600;font-size:14px;color:#111827;">${r.reviewer?.name || 'Anonymous'}</span>
                ${r.projects?.title ? `<span style="font-size:12px;color:#7c3aed;margin-left:8px;">on "${r.projects.title}"</span>` : ''}
                <div style="font-size:11px;color:#9ca3af;margin-top:2px;">${new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
              </div>
              <div style="font-size:18px;">${starsHTML(r.rating)}</div>
            </div>
            ${r.review_text ? `<p style="font-size:13px;color:#4b5563;font-style:italic;background:#fff;border-radius:8px;padding:10px;border:1px solid #e5e7eb;">"${r.review_text}"</p>` : ''}
          </div>`).join('')
      : '<p style="color:#9ca3af;font-size:14px;">No reviews yet.</p>'

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${profileUser.name} – Profile</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111827; background: #fff; padding: 40px; max-width: 800px; margin: 0 auto; }
    @media print {
      body { padding: 20px; }
      .no-print { display: none !important; }
      @page { margin: 15mm; }
    }
    .header-banner { background: linear-gradient(135deg, #7c3aed, #3b82f6); border-radius: 16px; padding: 32px; color: white; margin-bottom: 32px; }
    .section { margin-bottom: 32px; }
    .section-title { font-size: 18px; font-weight: 700; color: #111827; margin-bottom: 16px; padding-bottom: 8px; border-bottom: 2px solid #f3f4f6; }
    .stat-row { display: flex; gap: 32px; margin-top: 16px; flex-wrap: wrap; }
    .stat { text-align: center; }
    .stat-num { font-size: 24px; font-weight: 800; color: white; }
    .stat-label { font-size: 11px; color: rgba(255,255,255,0.75); margin-top: 2px; }
    .print-btn { position: fixed; top: 20px; right: 20px; background: #7c3aed; color: white; border: none; padding: 10px 20px; border-radius: 10px; font-size: 14px; font-weight: 600; cursor: pointer; }
    .print-btn:hover { background: #6d28d9; }
  </style>
</head>
<body>
  <button class="no-print print-btn" onclick="window.print()">🖨️ Print / Save PDF</button>

  <div class="header-banner">
    <h1 style="font-size:28px;font-weight:800;margin-bottom:4px;">${profileUser.name}</h1>
    <p style="font-size:15px;opacity:0.9;margin-bottom:2px;">${profileUser.college || ''}</p>
    <p style="font-size:13px;opacity:0.75;">${profileUser.department || ''} ${profileUser.major ? '• ' + profileUser.major : ''}</p>
    ${avgRating ? `<div style="margin-top:10px;font-size:18px;">${starsHTML(parseFloat(avgRating))} <span style="font-size:14px;opacity:0.9;">${avgRating} avg rating (${receivedReviews.length} review${receivedReviews.length !== 1 ? 's' : ''})</span></div>` : ''}
    <div class="stat-row">
      <div class="stat"><div class="stat-num">${projects.length}</div><div class="stat-label">Projects</div></div>
      <div class="stat"><div class="stat-num">${skills.length}</div><div class="stat-label">Skills</div></div>
      <div class="stat"><div class="stat-num">${totalEndorsements}</div><div class="stat-label">Endorsements</div></div>
      <div class="stat"><div class="stat-num">${followerCount}</div><div class="stat-label">Followers</div></div>
      <div class="stat"><div class="stat-num">${followingCount}</div><div class="stat-label">Following</div></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">🛠️ Skills & Endorsements</div>
    ${skillsHTML}
  </div>

  <div class="section">
    <div class="section-title">🚀 Projects (${projects.length})</div>
    ${projectsHTML}
  </div>

  <div class="section">
    <div class="section-title">⭐ Reviews (${receivedReviews.length})</div>
    ${reviewsHTML}
  </div>

  <div style="text-align:center;margin-top:40px;padding-top:20px;border-top:1px solid #e5e7eb;color:#9ca3af;font-size:12px;">
    Generated from Social • ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
  </div>
</body>
</html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const win = window.open(url, '_blank')
    if (win) {
      win.onload = () => {
        setTimeout(() => URL.revokeObjectURL(url), 10000)
      }
    }
    setExportingPDF(false)
    toast.success('PDF preview opened! Use Ctrl+P / Cmd+P to save.')
  }

  // ── FOLLOW / UNFOLLOW
  async function handleFollow() {
    if (!currentUser) { toast.error('Please sign in to follow users'); return }
    if (isOwnProfile) { toast.error("You can't follow yourself"); return }
    setFollowLoading(true)
    try {
      if (isFollowing) {
        const { error } = await supabase.from('follows').delete()
          .eq('follower_id', currentUser.id).eq('following_id', profileId)
        if (error) throw error
        setIsFollowing(false)
        setFollowerCount(prev => prev - 1)
        toast.success(`Unfollowed ${profileUser.name}`)
      } else {
        const { error } = await supabase.from('follows')
          .insert({ follower_id: currentUser.id, following_id: profileId })
        if (error) { if (error.code === '23505') toast.error('You already follow this person'); else throw error; return }
        setIsFollowing(true)
        setFollowerCount(prev => prev + 1)
        toast.success(`Now following ${profileUser.name}!`)
        const { data: myProfile } = await supabase.from('profiles').select('name').eq('id', currentUser.id).single()
        await supabase.from('notifications').insert({
          user_id: profileId, type: 'new_follower',
          message: `${myProfile?.name || 'Someone'} started following you`,
          link: `/profile/${currentUser.id}`,
        })
      }
    } catch (error) {
      toast.error('Failed to update follow')
    } finally {
      setFollowLoading(false)
    }
  }

  async function loadFollowers() {
    setLoadingList(true); setShowFollowers(true); setShowFollowing(false)
    try {
      const { data } = await supabase.from('follows')
        .select(`follower:follower_id (id, name, avatar_url, college)`).eq('following_id', profileId)
      setFollowersList(data?.map(d => d.follower).filter(Boolean) || [])
    } catch { toast.error('Failed to load followers') }
    finally { setLoadingList(false) }
  }

  async function loadFollowing() {
    setLoadingList(true); setShowFollowing(true); setShowFollowers(false)
    try {
      const { data } = await supabase.from('follows')
        .select(`following:following_id (id, name, avatar_url, college)`).eq('follower_id', profileId)
      setFollowingList(data?.map(d => d.following).filter(Boolean) || [])
    } catch { toast.error('Failed to load following') }
    finally { setLoadingList(false) }
  }

  async function handleEndorse(skillName) {
    if (!currentUser) { toast.error('Please sign in to endorse skills'); return }
    if (isOwnProfile) { toast.error("You can't endorse your own skills"); return }
    setEndorsingSkill(skillName)
    try {
      const alreadyEndorsed = endorsements.some(e => e.endorser_id === currentUser.id && e.skill_name === skillName)
      if (alreadyEndorsed) {
        const { error } = await supabase.from('skill_endorsements').delete()
          .eq('endorser_id', currentUser.id).eq('endorsed_id', profileId).eq('skill_name', skillName)
        if (error) throw error
        setEndorsements(prev => prev.filter(e => !(e.endorser_id === currentUser.id && e.skill_name === skillName)))
        toast.success(`Removed endorsement for ${skillName}`)
      } else {
        const { data, error } = await supabase.from('skill_endorsements')
          .insert({ endorser_id: currentUser.id, endorsed_id: profileId, skill_name: skillName })
          .select(`*, endorser:endorser_id (id, name, avatar_url)`).single()
        if (error) { if (error.code === '23505') toast.error('Already endorsed'); else throw error; return }
        setEndorsements(prev => [...prev, data])
        toast.success(`Endorsed ${skillName}!`)
      }
    } catch { toast.error('Failed to update endorsement') }
    finally { setEndorsingSkill(null) }
  }

  function getEndorsementCount(skillName) { return endorsements.filter(e => e.skill_name === skillName).length }
  function iEndorsedThis(skillName) { return endorsements.some(e => e.endorser_id === currentUser?.id && e.skill_name === skillName) }
  function getEndorsers(skillName) { return endorsements.filter(e => e.skill_name === skillName).map(e => e.endorser).filter(Boolean) }
  function getAverageRating() {
    if (receivedReviews.length === 0) return null
    return (receivedReviews.reduce((sum, r) => sum + r.rating, 0) / receivedReviews.length).toFixed(1)
  }

  function StarDisplay({ rating, size = 'w-5 h-5' }) {
    return (
      <div className="flex gap-0.5">
        {[1,2,3,4,5].map(star => (
          <svg key={star} className={`${size} ${star <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-200'}`}
            fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    )
  }

  function PersonCard({ person }) {
    return (
      <Link href={`/profile/${person.id}`}
        onClick={() => { setShowFollowers(false); setShowFollowing(false) }}
        className="flex items-center gap-3 p-3 rounded-xl hover:bg-purple-50 transition-colors">
        {person.avatar_url ? (
          <img src={person.avatar_url} alt={person.name} className="w-10 h-10 rounded-full object-cover border-2 border-purple-100" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-white">{person.name?.charAt(0) || 'U'}</span>
          </div>
        )}
        <div>
          <p className="font-medium text-gray-900 text-sm">{person.name}</p>
          {person.college && <p className="text-xs text-gray-500">{person.college}</p>}
        </div>
      </Link>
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

  if (!profileUser) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="text-center">
        <div className="text-6xl mb-4">😕</div>
        <p className="text-xl font-bold text-gray-700 mb-2">Profile not found</p>
        <Link href="/projects" className="bg-purple-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-purple-700 transition-colors">Back to Projects</Link>
      </div>
    </div>
  )

  const isOwnProfile = currentUser?.id === profileId
  const avgRating = getAverageRating()
  const totalEndorsements = endorsements.length

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <Toaster position="top-center" />

      {/* ── SHARE MODAL ── */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Share this Profile</h3>
              <button onClick={() => setShowShareModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>

            {/* Preview card */}
            <div className="p-6">
              <p className="text-xs text-gray-400 font-medium mb-3 uppercase tracking-wide">Preview Card</p>
              <div ref={shareCardRef} className="rounded-2xl overflow-hidden shadow-lg border border-purple-100">
                <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-5">
                  <div className="flex items-center gap-4 mb-3">
                    {profileUser.avatar_url ? (
                      <img src={profileUser.avatar_url} alt={profileUser.name} className="w-14 h-14 rounded-full object-cover border-3 border-white/50 shadow"/>
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center border-2 border-white/30">
                        <span className="text-2xl font-bold text-white">{profileUser.name?.charAt(0).toUpperCase()}</span>
                      </div>
                    )}
                    <div>
                      <h2 className="text-xl font-extrabold text-white">{profileUser.name}</h2>
                      <p className="text-purple-200 text-sm">{profileUser.college}</p>
                      <p className="text-purple-300 text-xs">{profileUser.department}{profileUser.major ? ' · ' + profileUser.major : ''}</p>
                    </div>
                  </div>
                  {avgRating && (
                    <div className="flex items-center gap-2">
                      <StarDisplay rating={parseFloat(avgRating)} size="w-4 h-4"/>
                      <span className="text-white text-sm font-bold">{avgRating}/5</span>
                      <span className="text-purple-200 text-xs">({receivedReviews.length} reviews)</span>
                    </div>
                  )}
                </div>
                <div className="bg-white p-5">
                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {[...skills].sort((a,b) => getEndorsementCount(b.skill_name) - getEndorsementCount(a.skill_name)).slice(0, 5).map((s, i) => (
                        <span key={i} className="px-2.5 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">{s.skill_name}</span>
                      ))}
                      {skills.length > 5 && <span className="px-2.5 py-1 bg-gray-100 text-gray-500 rounded-full text-xs">+{skills.length - 5}</span>}
                    </div>
                  )}
                  <div className="flex gap-5 pt-3 border-t border-gray-100">
                    <div className="text-center"><p className="text-lg font-extrabold text-gray-900">{projects.length}</p><p className="text-xs text-gray-400">Projects</p></div>
                    <div className="text-center"><p className="text-lg font-extrabold text-gray-900">{skills.length}</p><p className="text-xs text-gray-400">Skills</p></div>
                    <div className="text-center"><p className="text-lg font-extrabold text-blue-600">{totalEndorsements}</p><p className="text-xs text-gray-400">Endorsements</p></div>
                    <div className="text-center"><p className="text-lg font-extrabold text-gray-900">{followerCount}</p><p className="text-xs text-gray-400">Followers</p></div>
                    <div className="ml-auto flex items-end"><span className="text-xs font-bold text-purple-400">✨ Social</span></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Link copy */}
            <div className="px-6 pb-4">
              <p className="text-xs text-gray-400 font-medium mb-2 uppercase tracking-wide">Share Link</p>
              <div className="flex gap-2">
                <div className="flex-1 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-600 truncate font-mono">
                  {typeof window !== 'undefined' ? `${window.location.origin}/profile/${profileId}` : `/profile/${profileId}`}
                </div>
                <button onClick={copyShareLink}
                  className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${shareLinkCopied ? 'bg-green-500 text-white' : 'bg-purple-600 text-white hover:bg-purple-700'}`}>
                  {shareLinkCopied ? (
                    <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>Copied!</>
                  ) : (
                    <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>Copy</>
                  )}
                </button>
              </div>
            </div>

            {/* Download */}
            <div className="px-6 pb-6">
              <button onClick={downloadShareCard}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold hover:from-purple-700 hover:to-blue-700 transition-all flex items-center justify-center gap-2 shadow-md">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                </svg>
                Download Share Card (SVG)
              </button>
              <p className="text-xs text-gray-400 text-center mt-2">Share on WhatsApp, LinkedIn, Instagram stories & more</p>
            </div>
          </div>
        </div>
      )}

      {/* ── FOLLOWERS MODAL ── */}
      {(showFollowers || showFollowing) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                <button onClick={loadFollowers} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${showFollowers ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500'}`}>
                  Followers ({followerCount})
                </button>
                <button onClick={loadFollowing} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${showFollowing ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500'}`}>
                  Following ({followingCount})
                </button>
              </div>
              <button onClick={() => { setShowFollowers(false); setShowFollowing(false) }}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-3 max-h-80 overflow-y-auto">
              {loadingList ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                </div>
              ) : (
                <>
                  {showFollowers && (followersList.length === 0
                    ? <p className="text-center text-gray-400 text-sm py-6">No followers yet</p>
                    : followersList.map(p => <PersonCard key={p.id} person={p} />))}
                  {showFollowing && (followingList.length === 0
                    ? <p className="text-center text-gray-400 text-sm py-6">Not following anyone yet</p>
                    : followingList.map(p => <PersonCard key={p.id} person={p} />))}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── NAVBAR ── */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/projects" className="flex items-center gap-2">
              <span className="text-2xl">✨</span>
              <h1 className="text-2xl font-bold text-purple-600">Social</h1>
            </Link>
            <div className="flex items-center gap-3">
              {/* ── SHARE BUTTON ── */}
              <button onClick={() => setShowShareModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 transition-all text-sm shadow-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
                </svg>
                Share
              </button>
              {/* ── EXPORT PDF BUTTON ── */}
              <button
                onClick={handleExportPDF}
                disabled={exportingPDF}
                className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-purple-200 text-purple-600 rounded-lg font-medium hover:bg-purple-50 hover:border-purple-400 transition-all text-sm disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export PDF
              </button>
              {isOwnProfile ? (
                <Link href="/profile" className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors text-sm">
                  Edit My Profile
                </Link>
              ) : (
                <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">← Back to Projects</Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── PROFILE HEADER CARD ── */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
          <div className="h-32 bg-gradient-to-r from-purple-500 via-purple-600 to-blue-500" />
          <div className="px-8 pb-8">
            <div className="flex items-end justify-between -mt-12 mb-5">
              {profileUser.avatar_url ? (
                <img src={profileUser.avatar_url} alt={profileUser.name}
                  className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg" />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 border-4 border-white shadow-lg flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">{profileUser.name?.charAt(0).toUpperCase() || 'U'}</span>
                </div>
              )}
              <div className="flex gap-3 mb-1">
                {currentUser && !isOwnProfile && (
                  <>
                    <button onClick={handleFollow} disabled={followLoading}
                      className={`px-5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-sm disabled:opacity-50 ${
                        isFollowing ? 'bg-white border-2 border-purple-300 text-purple-600 hover:border-red-300 hover:text-red-500'
                                    : 'bg-purple-600 text-white hover:bg-purple-700'}`}>
                      {followLoading ? (
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      ) : isFollowing ? (
                        <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>Following</>
                      ) : (
                        <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Follow</>
                      )}
                    </button>
                    <Link href="/messages" className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      Message
                    </Link>
                  </>
                )}
                {isOwnProfile && (
                  <span className="px-4 py-2 bg-purple-50 text-purple-600 rounded-xl text-sm font-medium border border-purple-200">👤 Your Profile</span>
                )}
              </div>
            </div>

            <div className="mb-5">
              <div className="flex items-center gap-3 flex-wrap mb-1">
                <h1 className="text-3xl font-bold text-gray-900">{profileUser.name}</h1>
                {avgRating && (
                  <div className="flex items-center gap-1.5 bg-yellow-50 border border-yellow-200 px-3 py-1 rounded-full">
                    <StarDisplay rating={parseFloat(avgRating)} size="w-4 h-4" />
                    <span className="text-sm font-bold text-yellow-700">{avgRating}</span>
                    <span className="text-xs text-yellow-600">({receivedReviews.length} review{receivedReviews.length !== 1 ? 's' : ''})</span>
                  </div>
                )}
              </div>
              <p className="text-gray-600 font-medium">{profileUser.college}</p>
              <p className="text-sm text-gray-500">{profileUser.department} • {profileUser.major}</p>
            </div>

            <div className="flex gap-6 py-4 border-t border-b border-gray-100 mb-6 flex-wrap">
              <div className="text-center"><p className="text-2xl font-bold text-gray-900">{projects.length}</p><p className="text-xs text-gray-500 font-medium mt-0.5">Projects</p></div>
              <div className="text-center"><p className="text-2xl font-bold text-gray-900">{skills.length}</p><p className="text-xs text-gray-500 font-medium mt-0.5">Skills</p></div>
              <div className="text-center"><p className="text-2xl font-bold text-blue-600">{totalEndorsements}</p><p className="text-xs text-gray-500 font-medium mt-0.5">Endorsements</p></div>
              <button onClick={loadFollowers} className="text-center hover:opacity-70 transition-opacity">
                <p className="text-2xl font-bold text-gray-900">{followerCount}</p><p className="text-xs text-gray-500 font-medium mt-0.5">Followers</p>
              </button>
              <button onClick={loadFollowing} className="text-center hover:opacity-70 transition-opacity">
                <p className="text-2xl font-bold text-gray-900">{followingCount}</p><p className="text-xs text-gray-500 font-medium mt-0.5">Following</p>
              </button>
              {avgRating && (
                <div className="text-center"><p className="text-2xl font-bold text-yellow-500">{avgRating} ⭐</p><p className="text-xs text-gray-500 font-medium mt-0.5">Avg Rating</p></div>
              )}
            </div>

            {/* Skills */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Skills</h2>
                {currentUser && !isOwnProfile && <p className="text-xs text-gray-400">👆 Click Endorse to vouch for a skill</p>}
              </div>
              {skills.length > 0 ? (
                <div className="space-y-3">
                  {[...skills].sort((a,b) => getEndorsementCount(b.skill_name) - getEndorsementCount(a.skill_name)).map(skill => {
                    const count = getEndorsementCount(skill.skill_name)
                    const endorsed = iEndorsedThis(skill.skill_name)
                    const endorsers = getEndorsers(skill.skill_name)
                    const isLoading = endorsingSkill === skill.skill_name
                    return (
                      <div key={skill.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-purple-200 transition-colors">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className={`px-3 py-1.5 rounded-full text-sm font-medium flex-shrink-0 ${count > 0 ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>{skill.skill_name}</span>
                          {endorsers.length > 0 && (
                            <div className="flex -space-x-1.5">
                              {endorsers.slice(0,4).map(e => e?.avatar_url ? (
                                <img key={e.id} src={e.avatar_url} alt={e.name} title={e.name} className="w-6 h-6 rounded-full object-cover border-2 border-white" />
                              ) : (
                                <div key={e.id} title={e.name} className="w-6 h-6 rounded-full bg-purple-300 border-2 border-white flex items-center justify-center">
                                  <span className="text-xs font-bold text-white">{e?.name?.charAt(0) || 'U'}</span>
                                </div>
                              ))}
                              {endorsers.length > 4 && <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center"><span className="text-xs font-bold text-gray-500">+{endorsers.length-4}</span></div>}
                            </div>
                          )}
                          {count > 0 && <span className="text-xs font-medium text-gray-500">{count} endorsement{count !== 1 ? 's' : ''}</span>}
                        </div>
                        {currentUser && !isOwnProfile && (
                          <button onClick={() => handleEndorse(skill.skill_name)} disabled={isLoading}
                            className={`flex-shrink-0 ml-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all ${
                              endorsed ? 'bg-blue-500 border-blue-500 text-white hover:bg-blue-600' : 'bg-white border-gray-200 text-gray-500 hover:border-blue-400 hover:text-blue-500'
                            } disabled:opacity-50`}>
                            {isLoading ? <svg className="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                              : endorsed ? <><svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>Endorsed</>
                              : <><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4"/></svg>Endorse</>}
                          </button>
                        )}
                        {isOwnProfile && count === 0 && <span className="text-xs text-gray-300 ml-3">No endorsements yet</span>}
                      </div>
                    )
                  })}
                </div>
              ) : <p className="text-gray-400 text-sm">No skills listed yet.</p>}
            </div>
          </div>
        </div>

        {/* ── PROJECTS ── */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">🚀 Projects ({projects.length})</h2>
          {projects.length === 0 ? (
            <div className="text-center py-8"><div className="text-5xl mb-3">📝</div><p className="text-gray-500">No projects created yet.</p></div>
          ) : (
            <div className="space-y-4">
              {projects.map(project => (
                <Link key={project.id} href={`/project/${project.id}`}
                  className="block border-2 border-gray-100 rounded-xl p-5 hover:border-purple-300 hover:shadow-md transition-all">
                  <div className="flex items-start gap-4">
                    {project.cover_image_url ? (
                      <img src={project.cover_image_url} alt={project.title} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center flex-shrink-0">
                        <span className="text-2xl">{CATEGORY_EMOJIS[project.category] || '💡'}</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-lg font-bold text-gray-900">{project.title}</h3>
                        <span className={`flex-shrink-0 px-3 py-0.5 rounded-full text-xs font-bold ${project.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                          {project.status === 'open' ? '🟢 Open' : '⚫ Closed'}
                        </span>
                      </div>
                      {project.category && <span className="inline-block text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full mb-2">{CATEGORY_EMOJIS[project.category]} {project.category}</span>}
                      <p className="text-gray-500 text-sm line-clamp-2 mb-2">{project.description}</p>
                      {project.project_skills?.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {project.project_skills.slice(0,4).map((skill,i) => (
                            <span key={i} className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">{skill.skill_name}</span>
                          ))}
                          {project.project_skills.length > 4 && <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full text-xs">+{project.project_skills.length - 4} more</span>}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* ── REVIEWS ── */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">⭐ Reviews ({receivedReviews.length})</h2>
            {avgRating && (
              <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 px-4 py-2 rounded-xl">
                <StarDisplay rating={parseFloat(avgRating)} size="w-5 h-5" />
                <span className="text-lg font-bold text-yellow-700">{avgRating}</span>
              </div>
            )}
          </div>
          {receivedReviews.length === 0 ? (
            <div className="text-center py-8"><div className="text-5xl mb-3">💬</div><p className="text-gray-500">No reviews yet.</p></div>
          ) : (
            <div className="space-y-5">
              {receivedReviews.map(review => (
                <div key={review.id} className="border border-gray-100 rounded-xl p-5 bg-gray-50">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {review.reviewer?.avatar_url ? (
                        <img src={review.reviewer.avatar_url} alt={review.reviewer.name} className="w-10 h-10 rounded-full object-cover border-2 border-gray-200" />
                      ) : (
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <span className="text-lg font-bold text-purple-600">{review.reviewer?.name?.charAt(0) || 'U'}</span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{review.reviewer?.name}</p>
                        {review.projects?.title && (
                          <Link href={`/project/${review.projects.id}`} className="text-xs text-purple-500 hover:text-purple-700 hover:underline">
                            on "{review.projects.title}"
                          </Link>
                        )}
                        <p className="text-xs text-gray-400 mt-0.5">{new Date(review.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</p>
                      </div>
                    </div>
                    <StarDisplay rating={review.rating} size="w-5 h-5" />
                  </div>
                  {review.review_text && (
                    <p className="text-gray-600 text-sm leading-relaxed bg-white rounded-lg p-3 border border-gray-100">"{review.review_text}"</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}