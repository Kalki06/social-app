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
//   const [creatorAvatar, setCreatorAvatar] = useState(null)
//   const [skills, setSkills] = useState([])
//   const [interests, setInterests] = useState([])
//   const [hasExpressedInterest, setHasExpressedInterest] = useState(false)
//   const [loading, setLoading] = useState(true)
//   const [actionLoading, setActionLoading] = useState(false)

//   // ── REVIEW STATES
//   const [reviews, setReviews] = useState([])
//   const [acceptedCollaborators, setAcceptedCollaborators] = useState([])
//   const [showReviewModal, setShowReviewModal] = useState(null)
//   const [myReviews, setMyReviews] = useState([])
//   const [hoverStar, setHoverStar] = useState(0)
//   const [selectedRating, setSelectedRating] = useState(0)
//   const [reviewText, setReviewText] = useState('')
//   const [reviewLoading, setReviewLoading] = useState(false)

//   // ── PROJECT STATUS UPDATE STATES
//   const [projectUpdates, setProjectUpdates] = useState([])
//   const [newUpdateText, setNewUpdateText] = useState('')
//   const [updateLoading, setUpdateLoading] = useState(false)
//   const [statusLabelLoading, setStatusLabelLoading] = useState(false)

//   // ── PDF EXPORT STATE
//   const [exportingPDF, setExportingPDF] = useState(false)

//   // ── APPLICATION QUESTIONS STATES
//   const [showInterestModal, setShowInterestModal] = useState(false)
//   const [answers, setAnswers] = useState([])
//   const [interestSubmitLoading, setInterestSubmitLoading] = useState(false)
//   // Creator: question builder
//   const [showQBuilder, setShowQBuilder] = useState(false)
//   const [questions, setQuestions] = useState([])
//   const [newQuestion, setNewQuestion] = useState('')
//   const [savingQuestions, setSavingQuestions] = useState(false)
//   // Creator: view answers for a specific applicant
//   const [viewAnswersFor, setViewAnswersFor] = useState(null)

//   const STATUS_LABELS = [
//     { value: 'Planning',    color: 'bg-blue-100 text-blue-700',    emoji: '📋' },
//     { value: 'In Progress', color: 'bg-yellow-100 text-yellow-700', emoji: '⚡' },
//     { value: 'Completed',   color: 'bg-green-100 text-green-700',   emoji: '✅' },
//     { value: 'On Hold',     color: 'bg-gray-100 text-gray-600',     emoji: '⏸️' },
//   ]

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
//       const { data: projectData, error: projectError } = await supabase
//         .from('projects').select('*').eq('id', projectId).single()
//       if (projectError) throw projectError
//       setProject(projectData)

//       // Load saved questions from project
//       const savedQuestions = projectData.application_questions || []
//       setQuestions(savedQuestions)

//       const { data: creatorData, error: creatorError } = await supabase
//         .from('profiles').select('*').eq('id', projectData.creator_id).single()
//       if (creatorError) throw creatorError
//       setCreator(creatorData)
//       setCreatorAvatar(creatorData.avatar_url || null)

//       const { data: skillsData, error: skillsError } = await supabase
//         .from('project_skills').select('*').eq('project_id', projectId)
//       if (skillsError) throw skillsError
//       setSkills(skillsData || [])

//       const { data: { user } } = await supabase.auth.getUser()

//       if (user && projectData.creator_id === user.id) {
//         const { data: interestsData, error: interestsError } = await supabase
//           .from('interests')
//           .select(`*, profiles:user_id (id, name, email, college, department, major, avatar_url)`)
//           .eq('project_id', projectId)
//         if (!interestsError) setInterests(interestsData || [])
//       }

//       if (user) {
//         const { data: userInterest } = await supabase
//           .from('interests').select('*')
//           .eq('project_id', projectId).eq('user_id', user.id).single()
//         setHasExpressedInterest(!!userInterest)
//       }

//       const { data: acceptedData } = await supabase
//         .from('interests')
//         .select(`*, profiles:user_id (id, name, email, college, department, avatar_url)`)
//         .eq('project_id', projectId).eq('status', 'accepted')
//       setAcceptedCollaborators(acceptedData || [])

//       const { data: reviewsData } = await supabase
//         .from('reviews')
//         .select(`*, reviewer:reviewer_id (id, name, avatar_url), reviewee:reviewee_id (id, name, avatar_url)`)
//         .eq('project_id', projectId).order('created_at', { ascending: false })
//       setReviews(reviewsData || [])

//       if (user) {
//         const { data: myReviewsData } = await supabase
//           .from('reviews').select('*')
//           .eq('project_id', projectId).eq('reviewer_id', user.id)
//         setMyReviews(myReviewsData || [])
//       }

//       const { data: updatesData } = await supabase
//         .from('project_updates')
//         .select(`*, author:author_id (id, name, avatar_url)`)
//         .eq('project_id', projectId)
//         .order('created_at', { ascending: false })
//       setProjectUpdates(updatesData || [])

//     } catch (error) {
//       console.error('Error fetching project:', error)
//       toast.error('Failed to load project details')
//     } finally {
//       setLoading(false)
//     }
//   }

//   // ── SEND NOTIFICATION HELPER
//   async function sendNotification(userId, type, message, link) {
//     try {
//       await supabase.from('notifications').insert({ user_id: userId, type, message, link })
//     } catch (error) {
//       console.error('Failed to send notification:', error)
//     }
//   }

//   // ── ADD TO ACTIVITY FEED HELPER
//   async function addToFeed(userId, type, message, link) {
//     try {
//       await supabase.from('activity_feed').insert({ user_id: userId, type, message, link })
//     } catch (error) {
//       console.error('Failed to add to activity feed:', error)
//     }
//   }

//   // ── PDF EXPORT ────────────────────────────────────────────────────────────
//   function handleExportProjectPDF() {
//     setExportingPDF(true)

//     const starsHTML = (rating) => {
//       let s = ''
//       for (let i = 1; i <= 5; i++) {
//         s += `<span style="color:${i <= Math.round(rating) ? '#f59e0b' : '#e5e7eb'}">★</span>`
//       }
//       return s
//     }

//     const skillsHTML = skills.map(s =>
//       `<span style="display:inline-block;padding:4px 12px;background:#f5f3ff;color:#7c3aed;border-radius:99px;font-size:13px;font-weight:600;margin:3px;">${s.skill_name}</span>`
//     ).join('')

//     const teamHTML = acceptedCollaborators.length > 0
//       ? acceptedCollaborators.map(c => `
//           <div style="display:flex;align-items:center;gap:12px;padding:12px;background:#f0fdf4;border-radius:10px;margin-bottom:8px;border:1px solid #bbf7d0;">
//             <div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#4ade80,#22c55e);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
//               <span style="color:white;font-weight:700;font-size:16px;">${c.profiles?.name?.charAt(0) || 'U'}</span>
//             </div>
//             <div>
//               <p style="font-weight:600;color:#111827;font-size:14px;margin:0 0 2px;">${c.profiles?.name || 'Unknown'}</p>
//               <p style="color:#6b7280;font-size:12px;margin:0;">${c.profiles?.college || ''}</p>
//             </div>
//           </div>`).join('')
//       : '<p style="color:#9ca3af;font-size:14px;">No team members yet.</p>'

//     const updatesHTML = projectUpdates.length > 0
//       ? projectUpdates.map(u => `
//           <div style="border-left:3px solid #7c3aed;padding:12px 16px;margin-bottom:12px;background:#fafafa;border-radius:0 10px 10px 0;">
//             <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
//               <span style="font-weight:600;font-size:13px;color:#7c3aed;">${u.author?.name || 'Unknown'}</span>
//               <span style="font-size:11px;color:#9ca3af;">${new Date(u.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</span>
//             </div>
//             <p style="color:#374151;font-size:13px;margin:0;line-height:1.5;">${u.content}</p>
//           </div>`).join('')
//       : '<p style="color:#9ca3af;font-size:14px;">No updates posted yet.</p>'

//     const reviewsHTML = reviews.length > 0
//       ? reviews.map(r => `
//           <div style="border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:12px;background:#fafafa;">
//             <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
//               <div>
//                 <span style="font-weight:600;font-size:13px;color:#7c3aed;">${r.reviewer?.name || 'Anonymous'}</span>
//                 <span style="color:#9ca3af;font-size:12px;margin:0 4px;">→</span>
//                 <span style="font-weight:600;font-size:13px;color:#111827;">${r.reviewee?.name || ''}</span>
//                 <div style="font-size:11px;color:#9ca3af;margin-top:2px;">${new Date(r.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</div>
//               </div>
//               <div style="font-size:18px;">${starsHTML(r.rating)}</div>
//             </div>
//             ${r.review_text ? `<p style="font-size:13px;color:#4b5563;font-style:italic;background:#fff;border-radius:8px;padding:10px;border:1px solid #e5e7eb;">"${r.review_text}"</p>` : ''}
//           </div>`).join('')
//       : '<p style="color:#9ca3af;font-size:14px;">No reviews yet.</p>'

//     const statusColor = {
//       'Planning': '#3b82f6', 'In Progress': '#f59e0b',
//       'Completed': '#10b981', 'On Hold': '#6b7280'
//     }[project.status_label || 'Planning'] || '#7c3aed'

//     const html = `<!DOCTYPE html>
// <html>
// <head>
//   <meta charset="utf-8" />
//   <title>${project.title} – Project Report</title>
//   <style>
//     * { margin:0; padding:0; box-sizing:border-box; }
//     body { font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; color:#111827; background:#fff; padding:40px; max-width:800px; margin:0 auto; }
//     @media print {
//       body { padding:20px; }
//       .no-print { display:none !important; }
//       @page { margin:15mm; }
//     }
//     .header { background:linear-gradient(135deg,#7c3aed,#3b82f6); border-radius:16px; padding:32px; color:white; margin-bottom:32px; }
//     .section { margin-bottom:28px; }
//     .section-title { font-size:17px; font-weight:700; color:#111827; margin-bottom:14px; padding-bottom:8px; border-bottom:2px solid #f3f4f6; }
//     .badge { display:inline-block; padding:4px 12px; border-radius:99px; font-size:12px; font-weight:600; }
//     .print-btn { position:fixed; top:20px; right:20px; background:#7c3aed; color:white; border:none; padding:10px 20px; border-radius:10px; font-size:14px; font-weight:600; cursor:pointer; }
//     .print-btn:hover { background:#6d28d9; }
//   </style>
// </head>
// <body>
//   <button class="no-print print-btn" onclick="window.print()">🖨️ Print / Save PDF</button>

//   <div class="header">
//     <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap;">
//       <span style="background:${project.status === 'open' ? 'rgba(16,185,129,0.3)' : 'rgba(107,114,128,0.3)'};color:white;padding:4px 14px;border-radius:99px;font-size:12px;font-weight:700;">
//         ${project.status === 'open' ? '🟢 Open' : '⚫ Closed'}
//       </span>
//       <span style="background:rgba(255,255,255,0.2);color:white;padding:4px 14px;border-radius:99px;font-size:12px;font-weight:700;">
//         ${project.status_label || 'Planning'}
//       </span>
//       ${project.category ? `<span style="background:rgba(255,255,255,0.15);color:white;padding:4px 14px;border-radius:99px;font-size:12px;font-weight:700;">${project.category}</span>` : ''}
//     </div>
//     <h1 style="font-size:28px;font-weight:800;margin-bottom:8px;">${project.title}</h1>
//     <p style="font-size:14px;opacity:0.9;">Created by ${creator?.name || 'Unknown'} • ${creator?.college || ''}</p>
//   </div>

//   <div class="section">
//     <div class="section-title">📋 About this Project</div>
//     <p style="color:#374151;line-height:1.7;font-size:14px;white-space:pre-line;">${project.description || ''}</p>
//   </div>

//   <div class="section">
//     <div class="section-title">🛠️ Required Skills</div>
//     <div>${skillsHTML || '<p style="color:#9ca3af;font-size:14px;">No skills listed.</p>'}</div>
//   </div>

//   <div class="section">
//     <div class="section-title">👥 Team (${acceptedCollaborators.length} member${acceptedCollaborators.length !== 1 ? 's' : ''})</div>
//     ${teamHTML}
//   </div>

//   ${projectUpdates.length > 0 ? `
//   <div class="section">
//     <div class="section-title">📢 Project Updates (${projectUpdates.length})</div>
//     ${updatesHTML}
//   </div>` : ''}

//   ${reviews.length > 0 ? `
//   <div class="section">
//     <div class="section-title">⭐ Reviews (${reviews.length})</div>
//     ${reviewsHTML}
//   </div>` : ''}

//   <div style="text-align:center;margin-top:40px;padding-top:20px;border-top:1px solid #e5e7eb;color:#9ca3af;font-size:12px;">
//     Generated from Social • ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
//   </div>
// </body>
// </html>`

//     const blob = new Blob([html], { type: 'text/html' })
//     const url = URL.createObjectURL(blob)
//     const win = window.open(url, '_blank')
//     if (win) win.onload = () => setTimeout(() => URL.revokeObjectURL(url), 10000)
//     setExportingPDF(false)
//     toast.success('PDF preview opened! Use Ctrl+P / Cmd+P to save.')
//   }

//   // ── OPEN INTEREST MODAL (with questions if any)
//   function openInterestModal() {
//     if (!user) { toast.error('Please sign in to express interest'); return }
//     const qs = project?.application_questions || []
//     if (qs.length > 0) {
//       // Pre-fill answers array with empty strings
//       setAnswers(qs.map(() => ''))
//       setShowInterestModal(true)
//     } else {
//       // No questions — submit directly
//       handleExpressInterest([])
//     }
//   }

//   // ── EXPRESS INTEREST (now accepts answers array)
//   async function handleExpressInterest(answersArray) {
//     if (!user) { toast.error('Please sign in to express interest'); return }
//     setInterestSubmitLoading(true)
//     setActionLoading(true)
//     try {
//       const qs = project?.application_questions || []

//       // Build answers payload: [{question, answer}, ...]
//       const answersPayload = qs.map((q, i) => ({
//         question: q,
//         answer: (answersArray[i] || '').trim(),
//       }))

//       const { error } = await supabase
//         .from('interests').insert({
//           project_id: projectId,
//           user_id: user.id,
//           status: 'pending',
//           answers: answersPayload,
//         })
//       if (error) throw error

//       const { data: myProfile } = await supabase
//         .from('profiles').select('name').eq('id', user.id).single()
//       const myName = myProfile?.name || 'Someone'

//       await sendNotification(
//         project.creator_id, 'new_interest',
//         `${myName} expressed interest in "${project.title}"`,
//         `/project/${projectId}`
//       )

//       await addToFeed(
//         user.id,
//         'expressed_interest',
//         `${myName} expressed interest in "${project.title}"`,
//         `/project/${projectId}`
//       )

//       toast.success('Interest expressed successfully!')
//       setHasExpressedInterest(true)
//       setShowInterestModal(false)
//       fetchProjectDetails()
//     } catch (error) {
//       toast.error(error.message || 'Failed to express interest')
//     } finally {
//       setInterestSubmitLoading(false)
//       setActionLoading(false)
//     }
//   }

//   // ── SAVE APPLICATION QUESTIONS (creator)
//   async function handleSaveQuestions() {
//     const filtered = questions.filter(q => q.trim())
//     if (filtered.length === 0 && questions.length > 0) {
//       toast.error('Questions cannot be empty')
//       return
//     }
//     setSavingQuestions(true)
//     try {
//       const { error } = await supabase
//         .from('projects')
//         .update({ application_questions: filtered })
//         .eq('id', projectId)
//       if (error) throw error
//       setProject(prev => ({ ...prev, application_questions: filtered }))
//       setQuestions(filtered)
//       setShowQBuilder(false)
//       toast.success('Questions saved!')
//     } catch (error) {
//       toast.error('Failed to save questions')
//     } finally {
//       setSavingQuestions(false)
//     }
//   }

//   function addQuestion() {
//     if (!newQuestion.trim()) return
//     if (questions.length >= 5) { toast.error('Maximum 5 questions allowed'); return }
//     setQuestions(prev => [...prev, newQuestion.trim()])
//     setNewQuestion('')
//   }

//   function removeQuestion(index) {
//     setQuestions(prev => prev.filter((_, i) => i !== index))
//   }

//   // ── ACCEPT / REJECT INTEREST
//   async function handleUpdateInterest(interestId, newStatus, interestedUserId) {
//     setActionLoading(true)
//     try {
//       const { error } = await supabase
//         .from('interests').update({ status: newStatus }).eq('id', interestId)
//       if (error) throw error

//       if (newStatus === 'accepted') {
//         await sendNotification(
//           interestedUserId, 'interest_accepted',
//           `Your interest in "${project.title}" was accepted! You can now message the creator.`,
//           `/project/${projectId}`
//         )

//         const { data: acceptedProfile } = await supabase
//           .from('profiles').select('name').eq('id', interestedUserId).single()
//         const acceptedName = acceptedProfile?.name || 'Someone'

//         await addToFeed(
//           interestedUserId,
//           'joined_project',
//           `${acceptedName} joined the project "${project.title}"`,
//           `/project/${projectId}`
//         )

//         await addToFeed(
//           project.creator_id,
//           'accepted_collaborator',
//           `Accepted ${acceptedName} into "${project.title}"`,
//           `/project/${projectId}`
//         )
//       } else if (newStatus === 'rejected') {
//         await sendNotification(
//           interestedUserId, 'interest_rejected',
//           `Your interest in "${project.title}" was not accepted this time.`,
//           `/projects`
//         )
//       }

//       toast.success(`Interest ${newStatus}!`)
//       fetchProjectDetails()
//     } catch (error) {
//       toast.error('Failed to update interest')
//     } finally {
//       setActionLoading(false)
//     }
//   }

//   // ── CLOSE PROJECT
//   async function handleCloseProject() {
//     if (!confirm('Are you sure you want to close this project?')) return
//     setActionLoading(true)
//     try {
//       const { error } = await supabase
//         .from('projects').update({ status: 'closed' }).eq('id', projectId)
//       if (error) throw error
//       toast.success('Project closed successfully!')
//       setProject({ ...project, status: 'closed' })
//     } catch (error) {
//       toast.error('Failed to close project')
//     } finally {
//       setActionLoading(false)
//     }
//   }

//   // ── CHANGE STATUS LABEL
//   async function handleStatusLabelChange(newLabel) {
//     if (newLabel === project.status_label) return
//     setStatusLabelLoading(true)
//     try {
//       const { error } = await supabase
//         .from('projects').update({ status_label: newLabel }).eq('id', projectId)
//       if (error) throw error
//       setProject(prev => ({ ...prev, status_label: newLabel }))
//       toast.success(`Status updated to "${newLabel}"`)
//     } catch (error) {
//       toast.error('Failed to update status')
//     } finally {
//       setStatusLabelLoading(false)
//     }
//   }

//   // ── POST A PROJECT UPDATE
//   async function handlePostUpdate() {
//     if (!newUpdateText.trim()) { toast.error('Please write something before posting'); return }
//     setUpdateLoading(true)
//     try {
//       const { error } = await supabase.from('project_updates').insert({
//         project_id: projectId,
//         author_id: user.id,
//         content: newUpdateText.trim(),
//       })
//       if (error) throw error

//       const { data: myProfile } = await supabase
//         .from('profiles').select('name').eq('id', user.id).single()
//       const notifMsg = `${myProfile?.name || 'Someone'} posted an update on "${project.title}"`

//       for (const collab of acceptedCollaborators) {
//         if (collab.profiles?.id !== user.id) {
//           await sendNotification(collab.profiles.id, 'project_update', notifMsg, `/project/${projectId}`)
//         }
//       }
//       if (!isCreator) {
//         await sendNotification(project.creator_id, 'project_update', notifMsg, `/project/${projectId}`)
//       }

//       toast.success('Update posted!')
//       setNewUpdateText('')
//       fetchProjectDetails()
//     } catch (error) {
//       toast.error('Failed to post update')
//     } finally {
//       setUpdateLoading(false)
//     }
//   }

//   // ── DELETE A PROJECT UPDATE
//   async function handleDeleteUpdate(updateId) {
//     if (!confirm('Delete this update?')) return
//     try {
//       const { error } = await supabase.from('project_updates').delete().eq('id', updateId)
//       if (error) throw error
//       setProjectUpdates(prev => prev.filter(u => u.id !== updateId))
//       toast.success('Update deleted')
//     } catch (error) {
//       toast.error('Failed to delete update')
//     }
//   }

//   // ── REVIEW HELPERS
//   function openReviewModal(targetUser) {
//     setSelectedRating(0); setHoverStar(0); setReviewText('')
//     setShowReviewModal(targetUser)
//   }

//   async function submitReview() {
//     if (selectedRating === 0) { toast.error('Please select a star rating'); return }
//     setReviewLoading(true)
//     try {
//       const { error } = await supabase.from('reviews').insert({
//         reviewer_id: user.id, reviewee_id: showReviewModal.id,
//         project_id: projectId, rating: selectedRating,
//         review_text: reviewText.trim() || null,
//       })
//       if (error) {
//         if (error.code === '23505') toast.error('You already reviewed this person for this project')
//         else throw error
//         return
//       }
//       const { data: myProfile } = await supabase
//         .from('profiles').select('name').eq('id', user.id).single()
//       await sendNotification(showReviewModal.id, 'new_review',
//         `${myProfile?.name || 'Someone'} gave you ${selectedRating} ⭐ on "${project.title}"`,
//         `/project/${projectId}`)
//       toast.success('Review submitted!')
//       setShowReviewModal(null)
//       fetchProjectDetails()
//     } catch (error) {
//       toast.error('Failed to submit review')
//     } finally {
//       setReviewLoading(false)
//     }
//   }

//   function getAverageRating(userId) {
//     const userReviews = reviews.filter(r => r.reviewee?.id === userId)
//     if (userReviews.length === 0) return null
//     return (userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length).toFixed(1)
//   }

//   function alreadyReviewed(targetUserId) {
//     return myReviews.some(r => r.reviewee_id === targetUserId)
//   }

//   // ── STAR DISPLAY
//   function StarDisplay({ rating, size = 'w-5 h-5' }) {
//     return (
//       <div className="flex gap-0.5">
//         {[1, 2, 3, 4, 5].map((star) => (
//           <svg key={star}
//             className={`${size} ${star <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-200'}`}
//             fill="currentColor" viewBox="0 0 20 20">
//             <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
//           </svg>
//         ))}
//       </div>
//     )
//   }

//   // ── TIME AGO
//   function timeAgo(dateStr) {
//     const seconds = Math.floor((new Date() - new Date(dateStr)) / 1000)
//     if (seconds < 60) return 'just now'
//     if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
//     if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
//     if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`
//     return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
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
//           <Link href="/projects" className="text-purple-600 hover:underline mt-4 inline-block">Back to Projects</Link>
//         </div>
//       </div>
//     )
//   }

//   const isCreator = user && project.creator_id === user.id
//   const myAcceptedEntry = acceptedCollaborators.find(c => c.profiles?.id === user?.id)
//   const canLeaveReviews = user && (isCreator || !!myAcceptedEntry)
//   const canPostUpdates = user && (isCreator || !!myAcceptedEntry)
//   const currentStatusLabel = STATUS_LABELS.find(s => s.value === (project.status_label || 'Planning')) || STATUS_LABELS[0]
//   const projectQuestions = project?.application_questions || []

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
//       <Toaster position="top-center" />

//       {/* ── EXPRESS INTEREST MODAL (with application questions) ── */}
//       {showInterestModal && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
//             <div className="mb-6">
//               <h3 className="text-xl font-bold text-gray-900 mb-1">Apply for "{project.title}"</h3>
//               <p className="text-sm text-gray-500">Answer the creator's questions to express your interest.</p>
//             </div>

//             <div className="space-y-5 mb-6">
//               {projectQuestions.map((question, index) => (
//                 <div key={index}>
//                   <label className="block text-sm font-semibold text-gray-800 mb-2">
//                     {index + 1}. {question}
//                   </label>
//                   <textarea
//                     value={answers[index] || ''}
//                     onChange={(e) => {
//                       const updated = [...answers]
//                       updated[index] = e.target.value
//                       setAnswers(updated)
//                     }}
//                     rows={3}
//                     maxLength={500}
//                     placeholder="Your answer..."
//                     className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 resize-none text-sm"
//                   />
//                   <p className="text-xs text-gray-400 text-right mt-1">{(answers[index] || '').length}/500</p>
//                 </div>
//               ))}
//             </div>

//             <div className="flex gap-3">
//               <button
//                 onClick={() => setShowInterestModal(false)}
//                 className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={() => handleExpressInterest(answers)}
//                 disabled={interestSubmitLoading}
//                 className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors disabled:opacity-50"
//               >
//                 {interestSubmitLoading ? 'Submitting...' : '🚀 Submit Application'}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ── VIEW ANSWERS MODAL (creator sees applicant's answers) ── */}
//       {viewAnswersFor && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
//             <div className="flex items-center gap-3 mb-6">
//               {viewAnswersFor.profiles?.avatar_url ? (
//                 <img src={viewAnswersFor.profiles.avatar_url} alt={viewAnswersFor.profiles.name}
//                   className="w-12 h-12 rounded-full object-cover border-2 border-purple-200" />
//               ) : (
//                 <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
//                   <span className="text-xl font-bold text-purple-600">{viewAnswersFor.profiles?.name?.charAt(0) || 'U'}</span>
//                 </div>
//               )}
//               <div>
//                 <h3 className="text-xl font-bold text-gray-900">{viewAnswersFor.profiles?.name}'s Application</h3>
//                 <p className="text-sm text-gray-500">{viewAnswersFor.profiles?.college}</p>
//               </div>
//             </div>

//             {viewAnswersFor.answers && viewAnswersFor.answers.length > 0 ? (
//               <div className="space-y-5 mb-6">
//                 {viewAnswersFor.answers.map((item, index) => (
//                   <div key={index} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
//                     <p className="text-sm font-semibold text-purple-700 mb-2">Q{index + 1}: {item.question}</p>
//                     <p className="text-gray-700 text-sm leading-relaxed">
//                       {item.answer || <span className="text-gray-400 italic">No answer provided</span>}
//                     </p>
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               <div className="text-center py-6 mb-6">
//                 <p className="text-gray-400">This applicant did not answer any questions.</p>
//               </div>
//             )}

//             <button
//               onClick={() => setViewAnswersFor(null)}
//               className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
//             >
//               Close
//             </button>
//           </div>
//         </div>
//       )}

//       {/* ── REVIEW MODAL ── */}
//       {showReviewModal && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
//             <div className="flex items-center gap-3 mb-6">
//               {showReviewModal.avatar_url ? (
//                 <img src={showReviewModal.avatar_url} alt={showReviewModal.name}
//                   className="w-12 h-12 rounded-full object-cover border-2 border-purple-200" />
//               ) : (
//                 <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
//                   <span className="text-xl font-bold text-purple-600">{showReviewModal.name?.charAt(0) || 'U'}</span>
//                 </div>
//               )}
//               <div>
//                 <h3 className="text-xl font-bold text-gray-900">Rate {showReviewModal.name}</h3>
//                 <p className="text-sm text-gray-500">for their work on this project</p>
//               </div>
//             </div>

//             <div className="mb-6">
//               <p className="text-sm font-medium text-gray-700 mb-3">Star Rating <span className="text-red-500">*</span></p>
//               <div className="flex gap-2">
//                 {[1, 2, 3, 4, 5].map((star) => (
//                   <button key={star}
//                     onMouseEnter={() => setHoverStar(star)} onMouseLeave={() => setHoverStar(0)}
//                     onClick={() => setSelectedRating(star)}
//                     className="focus:outline-none transition-transform hover:scale-110">
//                     <svg className={`w-10 h-10 transition-colors ${star <= (hoverStar || selectedRating) ? 'text-yellow-400' : 'text-gray-200'}`}
//                       fill="currentColor" viewBox="0 0 20 20">
//                       <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
//                     </svg>
//                   </button>
//                 ))}
//               </div>
//               {selectedRating > 0 && (
//                 <p className="text-sm text-purple-600 font-medium mt-2">
//                   {['', '⭐ Poor', '⭐⭐ Fair', '⭐⭐⭐ Good', '⭐⭐⭐⭐ Great', '⭐⭐⭐⭐⭐ Excellent'][selectedRating]}
//                 </p>
//               )}
//             </div>

//             <div className="mb-6">
//               <p className="text-sm font-medium text-gray-700 mb-2">Review (optional)</p>
//               <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)}
//                 rows={3} maxLength={500}
//                 placeholder="Share your experience working with this person..."
//                 className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 resize-none" />
//               <p className="text-xs text-gray-400 text-right mt-1">{reviewText.length}/500</p>
//             </div>

//             <div className="flex gap-3">
//               <button onClick={() => setShowReviewModal(null)}
//                 className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors">Cancel</button>
//               <button onClick={submitReview} disabled={reviewLoading || selectedRating === 0}
//                 className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:opacity-50">
//                 {reviewLoading ? 'Submitting...' : 'Submit Review'}
//               </button>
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
//                 onClick={handleExportProjectPDF}
//                 disabled={exportingPDF}
//                 className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-purple-200 text-purple-600 rounded-lg font-medium hover:bg-purple-50 hover:border-purple-400 transition-all text-sm disabled:opacity-50"
//               >
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
//                     d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
//                 </svg>
//                 Export PDF
//               </button>
//               <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors">← Back to Projects</Link>
//             </div>
//           </div>
//         </div>
//       </nav>

//       <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

//         {/* ── PROJECT DETAILS CARD ── */}
//         <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
//           {project.cover_image_url ? (
//             <img src={project.cover_image_url} alt={project.title} className="w-full h-64 object-cover" />
//           ) : (
//             <div className="w-full h-32 bg-gradient-to-r from-purple-500 to-blue-500" />
//           )}

//           <div className="p-8">
//             <div className="flex items-center justify-between mb-4">
//               <div className="flex items-center gap-3 flex-wrap">
//                 <span className={`px-4 py-2 rounded-full text-sm font-medium ${
//                   project.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
//                 }`}>
//                   {project.status === 'open' ? '🟢 Open' : '⚫ Closed'}
//                 </span>
//                 <span className={`px-4 py-2 rounded-full text-sm font-medium ${currentStatusLabel.color}`}>
//                   {currentStatusLabel.emoji} {project.status_label || 'Planning'}
//                 </span>
//                 {projectQuestions.length > 0 && (
//                   <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
//                     📝 {projectQuestions.length} Application Question{projectQuestions.length > 1 ? 's' : ''}
//                   </span>
//                 )}
//               </div>
//               {isCreator && project.status === 'open' && (
//                 <button onClick={handleCloseProject} disabled={actionLoading}
//                   className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50">
//                   Close Project
//                 </button>
//               )}
//             </div>

//             {/* Status label picker — creator only */}
//             {isCreator && (
//               <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
//                 <p className="text-sm font-medium text-gray-600 mb-3">📊 Update project phase:</p>
//                 <div className="flex flex-wrap gap-2">
//                   {STATUS_LABELS.map((label) => (
//                     <button key={label.value}
//                       onClick={() => handleStatusLabelChange(label.value)}
//                       disabled={statusLabelLoading}
//                       className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-all ${
//                         (project.status_label || 'Planning') === label.value
//                           ? `${label.color} border-current scale-105 shadow-sm`
//                           : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'
//                       }`}>
//                       {label.emoji} {label.value}
//                     </button>
//                   ))}
//                 </div>
//                 {statusLabelLoading && <p className="text-xs text-gray-400 mt-2">Saving...</p>}
//               </div>
//             )}

//             {/* ── APPLICATION QUESTIONS BUILDER — creator only ── */}
//             {isCreator && (
//               <div className="mb-6">
//                 <button
//                   onClick={() => setShowQBuilder(prev => !prev)}
//                   className="flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-800 transition-colors"
//                 >
//                   <span>📝</span>
//                   <span>{showQBuilder ? 'Hide' : 'Manage'} Application Questions</span>
//                   <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full">
//                     {projectQuestions.length}/5
//                   </span>
//                   <svg className={`w-4 h-4 transition-transform ${showQBuilder ? 'rotate-180' : ''}`}
//                     fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//                   </svg>
//                 </button>

//                 {showQBuilder && (
//                   <div className="mt-3 p-5 bg-purple-50 rounded-xl border border-purple-100">
//                     <p className="text-sm text-gray-600 mb-4">
//                       Add up to 5 questions that applicants must answer when expressing interest. Leave empty to accept anyone without questions.
//                     </p>

//                     {/* Existing questions */}
//                     {questions.length > 0 && (
//                       <div className="space-y-2 mb-4">
//                         {questions.map((q, index) => (
//                           <div key={index} className="flex items-start gap-3 bg-white rounded-lg p-3 border border-purple-100">
//                             <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
//                               {index + 1}
//                             </span>
//                             <p className="flex-1 text-sm text-gray-800">{q}</p>
//                             <button
//                               onClick={() => removeQuestion(index)}
//                               className="flex-shrink-0 text-gray-300 hover:text-red-400 transition-colors"
//                             >
//                               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                               </svg>
//                             </button>
//                           </div>
//                         ))}
//                       </div>
//                     )}

//                     {/* Add new question */}
//                     {questions.length < 5 && (
//                       <div className="flex gap-2 mb-4">
//                         <input
//                           type="text"
//                           value={newQuestion}
//                           onChange={(e) => setNewQuestion(e.target.value)}
//                           onKeyDown={(e) => e.key === 'Enter' && addQuestion()}
//                           placeholder="e.g. What's your experience with React?"
//                           maxLength={200}
//                           className="flex-1 px-4 py-2.5 bg-white border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 text-sm"
//                         />
//                         <button
//                           onClick={addQuestion}
//                           disabled={!newQuestion.trim()}
//                           className="px-4 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-40 text-sm"
//                         >
//                           + Add
//                         </button>
//                       </div>
//                     )}

//                     <div className="flex gap-2">
//                       <button
//                         onClick={() => { setShowQBuilder(false); setQuestions(project?.application_questions || []) }}
//                         className="px-4 py-2 bg-white text-gray-600 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
//                       >
//                         Cancel
//                       </button>
//                       <button
//                         onClick={handleSaveQuestions}
//                         disabled={savingQuestions}
//                         className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-bold hover:bg-purple-700 transition-colors disabled:opacity-50"
//                       >
//                         {savingQuestions ? 'Saving...' : '💾 Save Questions'}
//                       </button>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}

//             <h1 className="text-4xl font-bold text-gray-900 mb-4">{project.title}</h1>

//             {/* Creator row */}
//             <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
//               {creatorAvatar ? (
//                 <img src={creatorAvatar} alt={creator?.name}
//                   className="w-12 h-12 rounded-full object-cover border-2 border-purple-200" />
//               ) : (
//                 <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
//                   <span className="text-xl font-bold text-purple-600">{creator?.name?.charAt(0) || 'U'}</span>
//                 </div>
//               )}
//               <div className="flex-1">
//                 <div className="flex items-center gap-3">
//                   <Link href={`/profile/${creator?.id}`}
//                     className="font-medium text-gray-900 hover:text-purple-600 hover:underline">
//                     {creator?.name}
//                   </Link>
//                   {getAverageRating(creator?.id) && (
//                     <div className="flex items-center gap-1">
//                       <StarDisplay rating={parseFloat(getAverageRating(creator?.id))} size="w-4 h-4" />
//                       <span className="text-sm text-gray-500 font-medium">{getAverageRating(creator?.id)}</span>
//                     </div>
//                   )}
//                 </div>
//                 <p className="text-sm text-gray-600">{creator?.college}</p>
//                 <p className="text-xs text-gray-500">{creator?.department} • {creator?.major}</p>
//               </div>
//               {canLeaveReviews && !isCreator && !alreadyReviewed(creator?.id) && (
//                 <button onClick={() => openReviewModal(creator)}
//                   className="px-4 py-2 bg-yellow-50 border-2 border-yellow-300 text-yellow-700 rounded-lg font-medium hover:bg-yellow-100 transition-colors flex items-center gap-2">
//                   <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
//                     <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
//                   </svg>
//                   Rate Creator
//                 </button>
//               )}
//               {canLeaveReviews && !isCreator && alreadyReviewed(creator?.id) && (
//                 <span className="px-3 py-1 bg-green-50 text-green-600 text-sm font-medium rounded-full border border-green-200">✓ Reviewed</span>
//               )}
//             </div>

//             <div className="mb-6">
//               <h2 className="text-xl font-bold text-gray-900 mb-3">About this project</h2>
//               <p className="text-gray-700 whitespace-pre-line leading-relaxed">{project.description}</p>
//             </div>

//             <div className="mb-8">
//               <h2 className="text-xl font-bold text-gray-900 mb-3">Required Skills</h2>
//               <div className="flex flex-wrap gap-2">
//                 {skills.map((skill, index) => (
//                   <span key={index} className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium">
//                     {skill.skill_name}
//                   </span>
//                 ))}
//               </div>
//             </div>

//             {/* ── Show application questions preview to non-creators ── */}
//             {!isCreator && projectQuestions.length > 0 && (
//               <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
//                 <p className="text-sm font-semibold text-blue-700 mb-3">
//                   📝 This project requires you to answer {projectQuestions.length} question{projectQuestions.length > 1 ? 's' : ''} to apply:
//                 </p>
//                 <ol className="space-y-1">
//                   {projectQuestions.map((q, i) => (
//                     <li key={i} className="text-sm text-gray-700 flex gap-2">
//                       <span className="font-semibold text-blue-600">{i + 1}.</span>
//                       <span>{q}</span>
//                     </li>
//                   ))}
//                 </ol>
//               </div>
//             )}

//             {!isCreator && project.status === 'open' && (
//               <button
//                 onClick={openInterestModal}
//                 disabled={hasExpressedInterest || actionLoading}
//                 className="w-full bg-purple-600 text-white py-4 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
//               >
//                 {actionLoading ? 'Processing...' : hasExpressedInterest ? '✓ Interest Expressed' : projectQuestions.length > 0 ? '📝 Apply & Express Interest' : 'Express Interest'}
//               </button>
//             )}
//             {!isCreator && project.status === 'closed' && (
//               <div className="w-full bg-gray-100 text-gray-500 py-4 rounded-lg text-center font-medium">
//                 This project is closed and no longer accepting collaborators
//               </div>
//             )}
//           </div>
//         </div>

//         {/* ── PROJECT UPDATES / TIMELINE ── */}
//         <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
//           <h2 className="text-2xl font-bold text-gray-900 mb-6">
//             📢 Project Updates ({projectUpdates.length})
//           </h2>

//           {canPostUpdates && (
//             <div className="mb-6 p-4 bg-purple-50 rounded-xl border border-purple-100">
//               <p className="text-sm font-medium text-purple-700 mb-3">Post an update for the team</p>
//               <textarea value={newUpdateText} onChange={(e) => setNewUpdateText(e.target.value)}
//                 rows={3} maxLength={1000}
//                 placeholder="Share progress, a milestone, a blocker, or anything the team should know..."
//                 className="w-full px-4 py-3 bg-white border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 resize-none" />
//               <div className="flex items-center justify-between mt-2">
//                 <p className="text-xs text-gray-400">{newUpdateText.length}/1000</p>
//                 <button onClick={handlePostUpdate} disabled={updateLoading || !newUpdateText.trim()}
//                   className="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:opacity-50">
//                   {updateLoading ? 'Posting...' : 'Post Update'}
//                 </button>
//               </div>
//             </div>
//           )}

//           {projectUpdates.length === 0 ? (
//             <div className="text-center py-8">
//               <div className="text-5xl mb-3">📋</div>
//               <p className="text-gray-500">No updates posted yet.</p>
//               {canPostUpdates && <p className="text-gray-400 text-sm mt-1">Be the first to post a progress update!</p>}
//             </div>
//           ) : (
//             <div className="relative">
//               <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200" />
//               <div className="space-y-6">
//                 {projectUpdates.map((update) => (
//                   <div key={update.id} className="relative flex gap-4 pl-14">
//                     <div className="absolute left-3.5 top-3 w-3 h-3 rounded-full bg-purple-400 border-2 border-white shadow" />
//                     <div className="flex-1 bg-gray-50 rounded-xl p-4 border border-gray-100">
//                       <div className="flex items-start justify-between mb-2">
//                         <div className="flex items-center gap-2">
//                           {update.author?.avatar_url ? (
//                             <img src={update.author.avatar_url} alt={update.author.name}
//                               className="w-8 h-8 rounded-full object-cover border border-purple-200" />
//                           ) : (
//                             <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
//                               <span className="text-sm font-bold text-purple-600">{update.author?.name?.charAt(0) || 'U'}</span>
//                             </div>
//                           )}
//                           <div>
//                             <p className="text-sm font-medium text-gray-900">{update.author?.name}</p>
//                             <p className="text-xs text-gray-400">{timeAgo(update.created_at)}</p>
//                           </div>
//                         </div>
//                         {user?.id === update.author?.id && (
//                           <button onClick={() => handleDeleteUpdate(update.id)}
//                             className="text-gray-300 hover:text-red-400 transition-colors ml-2" title="Delete update">
//                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
//                                 d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
//                             </svg>
//                           </button>
//                         )}
//                       </div>
//                       <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{update.content}</p>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
//         </div>

//         {/* ── TEAM ── */}
//         {acceptedCollaborators.length > 0 && (
//           <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
//             <h2 className="text-2xl font-bold text-gray-900 mb-6">👥 Team ({acceptedCollaborators.length})</h2>
//             <div className="space-y-4">
//               {acceptedCollaborators.map((collab) => {
//                 const collabUser = collab.profiles
//                 const avgRating = getAverageRating(collabUser?.id)
//                 const hasReviewed = alreadyReviewed(collabUser?.id)
//                 const canRateThisPerson = canLeaveReviews && user?.id !== collabUser?.id && !hasReviewed
//                 return (
//                   <div key={collab.id} className="flex items-center justify-between border border-gray-100 rounded-xl p-4 bg-gray-50">
//                     <div className="flex items-center gap-4">
//                       {collabUser?.avatar_url ? (
//                         <img src={collabUser.avatar_url} alt={collabUser.name}
//                           className="w-12 h-12 rounded-full object-cover border-2 border-green-200" />
//                       ) : (
//                         <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
//                           <span className="text-xl font-bold text-green-600">{collabUser?.name?.charAt(0) || 'U'}</span>
//                         </div>
//                       )}
//                       <div>
//                         <Link href={`/profile/${collabUser?.id}`}
//                           className="font-medium text-gray-900 hover:text-purple-600 hover:underline">
//                           {collabUser?.name}
//                         </Link>
//                         <p className="text-sm text-gray-500">{collabUser?.college}</p>
//                         {avgRating && (
//                           <div className="flex items-center gap-1 mt-1">
//                             <StarDisplay rating={parseFloat(avgRating)} size="w-3.5 h-3.5" />
//                             <span className="text-xs text-gray-500">{avgRating}</span>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                     {canRateThisPerson ? (
//                       <button onClick={() => openReviewModal(collabUser)}
//                         className="px-4 py-2 bg-yellow-50 border-2 border-yellow-300 text-yellow-700 rounded-lg font-medium hover:bg-yellow-100 transition-colors flex items-center gap-2">
//                         <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
//                           <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
//                         </svg>
//                         Rate
//                       </button>
//                     ) : hasReviewed ? (
//                       <span className="px-3 py-1 bg-green-50 text-green-600 text-sm font-medium rounded-full border border-green-200">✓ Reviewed</span>
//                     ) : null}
//                   </div>
//                 )
//               })}
//             </div>
//           </div>
//         )}

//         {/* ── REVIEWS ── */}
//         {reviews.length > 0 && (
//           <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
//             <h2 className="text-2xl font-bold text-gray-900 mb-6">⭐ Reviews ({reviews.length})</h2>
//             <div className="space-y-5">
//               {reviews.map((review) => (
//                 <div key={review.id} className="border border-gray-100 rounded-xl p-5">
//                   <div className="flex items-start justify-between mb-3">
//                     <div className="flex items-center gap-3">
//                       {review.reviewer?.avatar_url ? (
//                         <img src={review.reviewer.avatar_url} alt={review.reviewer.name}
//                           className="w-10 h-10 rounded-full object-cover border-2 border-gray-200" />
//                       ) : (
//                         <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
//                           <span className="text-lg font-bold text-purple-600">{review.reviewer?.name?.charAt(0) || 'U'}</span>
//                         </div>
//                       )}
//                       <div>
//                         <p className="font-medium text-gray-900 text-sm">
//                           <span className="text-purple-600">{review.reviewer?.name}</span>
//                           <span className="text-gray-400 mx-1">→</span>
//                           <span className="text-gray-700">{review.reviewee?.name}</span>
//                         </p>
//                         <p className="text-xs text-gray-400">
//                           {new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
//                         </p>
//                       </div>
//                     </div>
//                     <StarDisplay rating={review.rating} size="w-5 h-5" />
//                   </div>
//                   {review.review_text && (
//                     <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 rounded-lg p-3">"{review.review_text}"</p>
//                   )}
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}

//         {/* ── INTERESTED USERS — creator only ── */}
//         {isCreator && interests.length > 0 && (
//           <div className="bg-white rounded-2xl shadow-xl p-8">
//             <h2 className="text-2xl font-bold text-gray-900 mb-6">Interested Users ({interests.length})</h2>
//             <div className="space-y-4">
//               {interests.map((interest) => (
//                 <div key={interest.id} className="border border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-4">
//                       {interest.profiles?.avatar_url ? (
//                         <img src={interest.profiles.avatar_url} alt={interest.profiles.name}
//                           className="w-12 h-12 rounded-full object-cover border-2 border-blue-200" />
//                       ) : (
//                         <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
//                           <span className="text-xl font-bold text-blue-600">{interest.profiles?.name?.charAt(0) || 'U'}</span>
//                         </div>
//                       )}
//                       <div>
//                         <p className="font-medium text-gray-900">{interest.profiles?.name}</p>
//                         <p className="text-sm text-gray-600">{interest.profiles?.email}</p>
//                         <p className="text-xs text-gray-500">{interest.profiles?.college} • {interest.profiles?.department}</p>
//                         <span className={`inline-block mt-1 px-2 py-1 rounded text-xs font-medium ${
//                           interest.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
//                           interest.status === 'accepted' ? 'bg-green-100 text-green-700' :
//                           'bg-red-100 text-red-700'
//                         }`}>{interest.status}</span>
//                       </div>
//                     </div>

//                     <div className="flex gap-2 items-center">
//                       {/* View Answers button — shows if applicant answered questions */}
//                       {interest.answers && interest.answers.length > 0 && (
//                         <button
//                           onClick={() => setViewAnswersFor(interest)}
//                           className="px-3 py-2 bg-blue-50 border border-blue-200 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors flex items-center gap-1"
//                         >
//                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
//                           </svg>
//                           Answers
//                         </button>
//                       )}

//                       {interest.status === 'pending' && (
//                         <>
//                           <button onClick={() => handleUpdateInterest(interest.id, 'accepted', interest.profiles?.id)}
//                             disabled={actionLoading}
//                             className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50">Accept</button>
//                           <button onClick={() => handleUpdateInterest(interest.id, 'rejected', interest.profiles?.id)}
//                             disabled={actionLoading}
//                             className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50">Reject</button>
//                         </>
//                       )}
//                       {interest.status === 'accepted' && (
//                         <Link href="/messages"
//                           className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2">
//                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
//                               d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
//                           </svg>
//                           Message
//                         </Link>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}

//         {isCreator && interests.length === 0 && (
//           <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
//             <div className="text-6xl mb-4">👥</div>
//             <h3 className="text-xl font-bold text-gray-900 mb-2">No interested users yet</h3>
//             <p className="text-gray-600">When people express interest in your project, they will appear here.</p>
//           </div>
//         )}

//       </div>
//     </div>
//   )
// }

'use client'

import { useEffect, useState, useRef } from 'react'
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
  const [creatorAvatar, setCreatorAvatar] = useState(null)
  const [skills, setSkills] = useState([])
  const [interests, setInterests] = useState([])
  const [hasExpressedInterest, setHasExpressedInterest] = useState(false)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  const [reviews, setReviews] = useState([])
  const [acceptedCollaborators, setAcceptedCollaborators] = useState([])
  const [showReviewModal, setShowReviewModal] = useState(null)
  const [myReviews, setMyReviews] = useState([])
  const [hoverStar, setHoverStar] = useState(0)
  const [selectedRating, setSelectedRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)

  const [projectUpdates, setProjectUpdates] = useState([])
  const [newUpdateText, setNewUpdateText] = useState('')
  const [updateLoading, setUpdateLoading] = useState(false)
  const [statusLabelLoading, setStatusLabelLoading] = useState(false)

  const [exportingPDF, setExportingPDF] = useState(false)

  const [showInterestModal, setShowInterestModal] = useState(false)
  const [answers, setAnswers] = useState([])
  const [interestSubmitLoading, setInterestSubmitLoading] = useState(false)
  const [showQBuilder, setShowQBuilder] = useState(false)
  const [questions, setQuestions] = useState([])
  const [newQuestion, setNewQuestion] = useState('')
  const [savingQuestions, setSavingQuestions] = useState(false)
  const [viewAnswersFor, setViewAnswersFor] = useState(null)

  // ── SHARE STATES
  const [showShareModal, setShowShareModal] = useState(false)
  const [shareLinkCopied, setShareLinkCopied] = useState(false)
  const shareCardRef = useRef(null)

  const STATUS_LABELS = [
    { value: 'Planning',    color: 'bg-blue-100 text-blue-700',    emoji: '📋' },
    { value: 'In Progress', color: 'bg-yellow-100 text-yellow-700', emoji: '⚡' },
    { value: 'Completed',   color: 'bg-green-100 text-green-700',   emoji: '✅' },
    { value: 'On Hold',     color: 'bg-gray-100 text-gray-600',     emoji: '⏸️' },
  ]

  useEffect(() => {
    if (projectId) { getUser(); fetchProjectDetails() }
  }, [projectId])

  async function getUser() {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  async function fetchProjectDetails() {
    try {
      const { data: projectData, error: projectError } = await supabase
        .from('projects').select('*').eq('id', projectId).single()
      if (projectError) throw projectError
      setProject(projectData)
      setQuestions(projectData.application_questions || [])

      const { data: creatorData, error: creatorError } = await supabase
        .from('profiles').select('*').eq('id', projectData.creator_id).single()
      if (creatorError) throw creatorError
      setCreator(creatorData)
      setCreatorAvatar(creatorData.avatar_url || null)

      const { data: skillsData } = await supabase
        .from('project_skills').select('*').eq('project_id', projectId)
      setSkills(skillsData || [])

      const { data: { user } } = await supabase.auth.getUser()

      if (user && projectData.creator_id === user.id) {
        const { data: interestsData } = await supabase
          .from('interests')
          .select(`*, profiles:user_id (id, name, email, college, department, major, avatar_url)`)
          .eq('project_id', projectId)
        setInterests(interestsData || [])
      }

      if (user) {
        const { data: userInterest } = await supabase
          .from('interests').select('*')
          .eq('project_id', projectId).eq('user_id', user.id).single()
        setHasExpressedInterest(!!userInterest)
      }

      const { data: acceptedData } = await supabase
        .from('interests')
        .select(`*, profiles:user_id (id, name, email, college, department, avatar_url)`)
        .eq('project_id', projectId).eq('status', 'accepted')
      setAcceptedCollaborators(acceptedData || [])

      const { data: reviewsData } = await supabase
        .from('reviews')
        .select(`*, reviewer:reviewer_id (id, name, avatar_url), reviewee:reviewee_id (id, name, avatar_url)`)
        .eq('project_id', projectId).order('created_at', { ascending: false })
      setReviews(reviewsData || [])

      if (user) {
        const { data: myReviewsData } = await supabase
          .from('reviews').select('*')
          .eq('project_id', projectId).eq('reviewer_id', user.id)
        setMyReviews(myReviewsData || [])
      }

      const { data: updatesData } = await supabase
        .from('project_updates')
        .select(`*, author:author_id (id, name, avatar_url)`)
        .eq('project_id', projectId).order('created_at', { ascending: false })
      setProjectUpdates(updatesData || [])

    } catch (error) {
      console.error('Error fetching project:', error)
      toast.error('Failed to load project details')
    } finally {
      setLoading(false)
    }
  }

  async function sendNotification(userId, type, message, link) {
    try { await supabase.from('notifications').insert({ user_id: userId, type, message, link }) }
    catch (error) { console.error('Failed to send notification:', error) }
  }

  async function addToFeed(userId, type, message, link) {
    try { await supabase.from('activity_feed').insert({ user_id: userId, type, message, link }) }
    catch (error) { console.error('Failed to add to activity feed:', error) }
  }

  // ── SHARE FUNCTIONS ───────────────────────────────────────────────────────
  async function copyShareLink() {
    const url = `${window.location.origin}/project/${projectId}`
    try {
      await navigator.clipboard.writeText(url)
      setShareLinkCopied(true)
      setTimeout(() => setShareLinkCopied(false), 2500)
      toast.success('Link copied to clipboard!')
    } catch {
      toast.error('Failed to copy link')
    }
  }

  function downloadShareCard() {
    const skillsList = skills.slice(0, 4).map(s => s.skill_name).join(' · ')
    const teamCount = acceptedCollaborators.length
    const avgR = getAverageRatingNum()
    const starsStr = avgR ? '★'.repeat(Math.round(avgR)) + '☆'.repeat(5 - Math.round(avgR)) : ''
    const desc = (project.description || '').slice(0, 120) + ((project.description || '').length > 120 ? '…' : '')
    const statusEmoji = { Planning: '📋', 'In Progress': '⚡', Completed: '✅', 'On Hold': '⏸️' }[project.status_label || 'Planning'] || '📋'
    const isOpen = project.status === 'open'

    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="0 0 600 340">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#7c3aed"/>
      <stop offset="50%" style="stop-color:#6d28d9"/>
      <stop offset="100%" style="stop-color:#2563eb"/>
    </linearGradient>
    <linearGradient id="card" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#ffffff;stop-opacity:1"/>
      <stop offset="100%" style="stop-color:#f5f3ff;stop-opacity:1"/>
    </linearGradient>
    <clipPath id="cardClip">
      <rect x="24" y="24" width="552" height="292" rx="20"/>
    </clipPath>
  </defs>

  <!-- Background -->
  <rect width="600" height="340" fill="url(#bg)"/>

  <!-- Decorative circles -->
  <circle cx="520" cy="40" r="80" fill="white" fill-opacity="0.05"/>
  <circle cx="80" cy="300" r="60" fill="white" fill-opacity="0.05"/>
  <circle cx="560" cy="280" r="40" fill="white" fill-opacity="0.05"/>

  <!-- Card -->
  <rect x="24" y="24" width="552" height="292" rx="20" fill="url(#card)" filter="drop-shadow(0 8px 24px rgba(0,0,0,0.2))"/>

  <!-- Top accent bar -->
  <rect x="24" y="24" width="552" height="6" rx="0" fill="url(#bg)" clip-path="url(#cardClip)"/>

  <!-- Status badges -->
  <rect x="44" y="50" width="${isOpen ? 72 : 76}" height="24" rx="12" fill="${isOpen ? '#d1fae5' : '#f3f4f6'}"/>
  <text x="${isOpen ? 80 : 82}" y="66" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="${isOpen ? '#065f46' : '#6b7280'}" text-anchor="middle">${isOpen ? '🟢 Open' : '⚫ Closed'}</text>

  <rect x="${isOpen ? 124 : 128}" y="50" width="90" height="24" rx="12" fill="#ede9fe"/>
  <text x="${isOpen ? 169 : 173}" y="66" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#7c3aed" text-anchor="middle">${statusEmoji} ${project.status_label || 'Planning'}</text>

  ${project.category ? `<rect x="${isOpen ? 222 : 226}" y="50" width="90" height="24" rx="12" fill="#f0fdf4"/>
  <text x="${isOpen ? 267 : 271}" y="66" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#166534" text-anchor="middle">${project.category}</text>` : ''}

  <!-- Project title -->
  <text x="44" y="108" font-family="system-ui,sans-serif" font-size="22" font-weight="800" fill="#111827">${(project.title || '').slice(0, 42)}</text>
  ${(project.title || '').length > 42 ? `<text x="44" y="132" font-family="system-ui,sans-serif" font-size="22" font-weight="800" fill="#111827">${(project.title || '').slice(42, 80)}</text>` : ''}

  <!-- Creator -->
  <circle cx="52" cy="${(project.title || '').length > 42 ? 158 : 142}" r="14" fill="#ede9fe"/>
  <text x="52" y="${(project.title || '').length > 42 ? 163 : 147}" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#7c3aed" text-anchor="middle">${(creator?.name || 'U').charAt(0).toUpperCase()}</text>
  <text x="72" y="${(project.title || '').length > 42 ? 154 : 138}" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#7c3aed">${(creator?.name || '').slice(0, 30)}</text>
  <text x="72" y="${(project.title || '').length > 42 ? 169 : 153}" font-family="system-ui,sans-serif" font-size="11" fill="#9ca3af">${(creator?.college || '').slice(0, 40)}</text>

  <!-- Description -->
  <text x="44" y="${(project.title || '').length > 42 ? 200 : 184}" font-family="system-ui,sans-serif" font-size="12" fill="#6b7280">${desc.slice(0, 70)}</text>
  ${desc.length > 70 ? `<text x="44" y="${(project.title || '').length > 42 ? 216 : 200}" font-family="system-ui,sans-serif" font-size="12" fill="#6b7280">${desc.slice(70, 140)}</text>` : ''}

  <!-- Skills -->
  ${skillsList ? `<text x="44" y="240" font-family="system-ui,sans-serif" font-size="11" font-weight="600" fill="#7c3aed">${skillsList}</text>` : ''}

  <!-- Divider -->
  <line x1="44" y1="258" x2="556" y2="258" stroke="#e5e7eb" stroke-width="1"/>

  <!-- Stats row -->
  <text x="44" y="282" font-family="system-ui,sans-serif" font-size="20" font-weight="800" fill="#111827">${acceptedCollaborators.length}</text>
  <text x="44" y="298" font-family="system-ui,sans-serif" font-size="10" fill="#9ca3af">Team Members</text>

  <text x="160" y="282" font-family="system-ui,sans-serif" font-size="20" font-weight="800" fill="#111827">${skills.length}</text>
  <text x="160" y="298" font-family="system-ui,sans-serif" font-size="10" fill="#9ca3af">Skills Required</text>

  <text x="276" y="282" font-family="system-ui,sans-serif" font-size="20" font-weight="800" fill="#111827">${reviews.length}</text>
  <text x="276" y="298" font-family="system-ui,sans-serif" font-size="10" fill="#9ca3af">Reviews</text>

  ${avgR ? `<text x="392" y="282" font-family="system-ui,sans-serif" font-size="14" font-weight="800" fill="#f59e0b">${starsStr}</text>
  <text x="392" y="298" font-family="system-ui,sans-serif" font-size="10" fill="#9ca3af">${avgR}/5 Rating</text>` : ''}

  <!-- Social branding -->
  <text x="556" y="298" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#c4b5fd" text-anchor="end">✨ Social</text>
</svg>`

    const blob = new Blob([svgContent], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(project.title || 'project').replace(/\s+/g, '-').toLowerCase()}-share-card.svg`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Share card downloaded!')
  }

  function getAverageRatingNum() {
    const all = reviews
    if (all.length === 0) return null
    return (all.reduce((s, r) => s + r.rating, 0) / all.length).toFixed(1)
  }

  // ── APPLICATION QUESTIONS
  function openInterestModal() {
    if (!user) { toast.error('Please sign in to express interest'); return }
    const qs = project?.application_questions || []
    if (qs.length > 0) { setAnswers(qs.map(() => '')); setShowInterestModal(true) }
    else handleExpressInterest([])
  }

  async function handleExpressInterest(answersArray) {
    if (!user) { toast.error('Please sign in to express interest'); return }
    setInterestSubmitLoading(true); setActionLoading(true)
    try {
      const qs = project?.application_questions || []
      const answersPayload = qs.map((q, i) => ({ question: q, answer: (answersArray[i] || '').trim() }))
      const { error } = await supabase.from('interests').insert({
        project_id: projectId, user_id: user.id, status: 'pending', answers: answersPayload,
      })
      if (error) throw error
      const { data: myProfile } = await supabase.from('profiles').select('name').eq('id', user.id).single()
      const myName = myProfile?.name || 'Someone'
      await sendNotification(project.creator_id, 'new_interest', `${myName} expressed interest in "${project.title}"`, `/project/${projectId}`)
      await addToFeed(user.id, 'expressed_interest', `${myName} expressed interest in "${project.title}"`, `/project/${projectId}`)
      toast.success('Interest expressed successfully!')
      setHasExpressedInterest(true); setShowInterestModal(false); fetchProjectDetails()
    } catch (error) { toast.error(error.message || 'Failed to express interest') }
    finally { setInterestSubmitLoading(false); setActionLoading(false) }
  }

  async function handleSaveQuestions() {
    const filtered = questions.filter(q => q.trim())
    setSavingQuestions(true)
    try {
      const { error } = await supabase.from('projects').update({ application_questions: filtered }).eq('id', projectId)
      if (error) throw error
      setProject(prev => ({ ...prev, application_questions: filtered }))
      setQuestions(filtered); setShowQBuilder(false)
      toast.success('Questions saved!')
    } catch { toast.error('Failed to save questions') }
    finally { setSavingQuestions(false) }
  }

  function addQuestion() {
    if (!newQuestion.trim()) return
    if (questions.length >= 5) { toast.error('Maximum 5 questions allowed'); return }
    setQuestions(prev => [...prev, newQuestion.trim()]); setNewQuestion('')
  }

  function removeQuestion(index) { setQuestions(prev => prev.filter((_, i) => i !== index)) }

  async function handleUpdateInterest(interestId, newStatus, interestedUserId) {
    setActionLoading(true)
    try {
      const { error } = await supabase.from('interests').update({ status: newStatus }).eq('id', interestId)
      if (error) throw error
      if (newStatus === 'accepted') {
        await sendNotification(interestedUserId, 'interest_accepted', `Your interest in "${project.title}" was accepted!`, `/project/${projectId}`)
        const { data: acceptedProfile } = await supabase.from('profiles').select('name').eq('id', interestedUserId).single()
        const acceptedName = acceptedProfile?.name || 'Someone'
        await addToFeed(interestedUserId, 'joined_project', `${acceptedName} joined the project "${project.title}"`, `/project/${projectId}`)
        await addToFeed(project.creator_id, 'accepted_collaborator', `Accepted ${acceptedName} into "${project.title}"`, `/project/${projectId}`)
      } else if (newStatus === 'rejected') {
        await sendNotification(interestedUserId, 'interest_rejected', `Your interest in "${project.title}" was not accepted this time.`, `/projects`)
      }
      toast.success(`Interest ${newStatus}!`); fetchProjectDetails()
    } catch { toast.error('Failed to update interest') }
    finally { setActionLoading(false) }
  }

  async function handleCloseProject() {
    if (!confirm('Are you sure you want to close this project?')) return
    setActionLoading(true)
    try {
      const { error } = await supabase.from('projects').update({ status: 'closed' }).eq('id', projectId)
      if (error) throw error
      toast.success('Project closed successfully!'); setProject({ ...project, status: 'closed' })
    } catch { toast.error('Failed to close project') }
    finally { setActionLoading(false) }
  }

  async function handleStatusLabelChange(newLabel) {
    if (newLabel === project.status_label) return
    setStatusLabelLoading(true)
    try {
      const { error } = await supabase.from('projects').update({ status_label: newLabel }).eq('id', projectId)
      if (error) throw error
      setProject(prev => ({ ...prev, status_label: newLabel })); toast.success(`Status updated to "${newLabel}"`)
    } catch { toast.error('Failed to update status') }
    finally { setStatusLabelLoading(false) }
  }

  async function handlePostUpdate() {
    if (!newUpdateText.trim()) { toast.error('Please write something before posting'); return }
    setUpdateLoading(true)
    try {
      const { error } = await supabase.from('project_updates').insert({ project_id: projectId, author_id: user.id, content: newUpdateText.trim() })
      if (error) throw error
      const { data: myProfile } = await supabase.from('profiles').select('name').eq('id', user.id).single()
      const notifMsg = `${myProfile?.name || 'Someone'} posted an update on "${project.title}"`
      for (const collab of acceptedCollaborators) {
        if (collab.profiles?.id !== user.id) await sendNotification(collab.profiles.id, 'project_update', notifMsg, `/project/${projectId}`)
      }
      if (!isCreator) await sendNotification(project.creator_id, 'project_update', notifMsg, `/project/${projectId}`)
      toast.success('Update posted!'); setNewUpdateText(''); fetchProjectDetails()
    } catch { toast.error('Failed to post update') }
    finally { setUpdateLoading(false) }
  }

  async function handleDeleteUpdate(updateId) {
    if (!confirm('Delete this update?')) return
    try {
      const { error } = await supabase.from('project_updates').delete().eq('id', updateId)
      if (error) throw error
      setProjectUpdates(prev => prev.filter(u => u.id !== updateId)); toast.success('Update deleted')
    } catch { toast.error('Failed to delete update') }
  }

  function openReviewModal(targetUser) {
    setSelectedRating(0); setHoverStar(0); setReviewText(''); setShowReviewModal(targetUser)
  }

  async function submitReview() {
    if (selectedRating === 0) { toast.error('Please select a star rating'); return }
    setReviewLoading(true)
    try {
      const { error } = await supabase.from('reviews').insert({
        reviewer_id: user.id, reviewee_id: showReviewModal.id,
        project_id: projectId, rating: selectedRating, review_text: reviewText.trim() || null,
      })
      if (error) { if (error.code === '23505') toast.error('You already reviewed this person'); else throw error; return }
      const { data: myProfile } = await supabase.from('profiles').select('name').eq('id', user.id).single()
      await sendNotification(showReviewModal.id, 'new_review', `${myProfile?.name || 'Someone'} gave you ${selectedRating} ⭐ on "${project.title}"`, `/project/${projectId}`)
      toast.success('Review submitted!'); setShowReviewModal(null); fetchProjectDetails()
    } catch { toast.error('Failed to submit review') }
    finally { setReviewLoading(false) }
  }

  function getAverageRating(userId) {
    const userReviews = reviews.filter(r => r.reviewee?.id === userId)
    if (userReviews.length === 0) return null
    return (userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length).toFixed(1)
  }

  function alreadyReviewed(targetUserId) { return myReviews.some(r => r.reviewee_id === targetUserId) }

  function handleExportProjectPDF() {
    setExportingPDF(true)
    const starsHTML = (rating) => { let s = ''; for (let i = 1; i <= 5; i++) s += `<span style="color:${i <= Math.round(rating) ? '#f59e0b' : '#e5e7eb'}">★</span>`; return s }
    const skillsHTML = skills.map(s => `<span style="display:inline-block;padding:4px 12px;background:#f5f3ff;color:#7c3aed;border-radius:99px;font-size:13px;font-weight:600;margin:3px;">${s.skill_name}</span>`).join('')
    const teamHTML = acceptedCollaborators.length > 0 ? acceptedCollaborators.map(c => `<div style="display:flex;align-items:center;gap:12px;padding:12px;background:#f0fdf4;border-radius:10px;margin-bottom:8px;border:1px solid #bbf7d0;"><div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#4ade80,#22c55e);display:flex;align-items:center;justify-content:center;flex-shrink:0;"><span style="color:white;font-weight:700;font-size:16px;">${c.profiles?.name?.charAt(0) || 'U'}</span></div><div><p style="font-weight:600;color:#111827;font-size:14px;margin:0 0 2px;">${c.profiles?.name || 'Unknown'}</p><p style="color:#6b7280;font-size:12px;margin:0;">${c.profiles?.college || ''}</p></div></div>`).join('') : '<p style="color:#9ca3af;font-size:14px;">No team members yet.</p>'
    const updatesHTML = projectUpdates.length > 0 ? projectUpdates.map(u => `<div style="border-left:3px solid #7c3aed;padding:12px 16px;margin-bottom:12px;background:#fafafa;border-radius:0 10px 10px 0;"><div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="font-weight:600;font-size:13px;color:#7c3aed;">${u.author?.name || 'Unknown'}</span><span style="font-size:11px;color:#9ca3af;">${new Date(u.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</span></div><p style="color:#374151;font-size:13px;margin:0;line-height:1.5;">${u.content}</p></div>`).join('') : '<p style="color:#9ca3af;font-size:14px;">No updates posted yet.</p>'
    const reviewsHTML = reviews.length > 0 ? reviews.map(r => `<div style="border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:12px;background:#fafafa;"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;"><div><span style="font-weight:600;font-size:13px;color:#7c3aed;">${r.reviewer?.name || 'Anonymous'}</span><span style="color:#9ca3af;font-size:12px;margin:0 4px;">→</span><span style="font-weight:600;font-size:13px;color:#111827;">${r.reviewee?.name || ''}</span><div style="font-size:11px;color:#9ca3af;margin-top:2px;">${new Date(r.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</div></div><div style="font-size:18px;">${starsHTML(r.rating)}</div></div>${r.review_text ? `<p style="font-size:13px;color:#4b5563;font-style:italic;background:#fff;border-radius:8px;padding:10px;border:1px solid #e5e7eb;">"${r.review_text}"</p>` : ''}</div>`).join('') : '<p style="color:#9ca3af;font-size:14px;">No reviews yet.</p>'
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${project.title} – Project Report</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#111827;background:#fff;padding:40px;max-width:800px;margin:0 auto}@media print{body{padding:20px}.no-print{display:none!important}@page{margin:15mm}}.header{background:linear-gradient(135deg,#7c3aed,#3b82f6);border-radius:16px;padding:32px;color:white;margin-bottom:32px}.section{margin-bottom:28px}.section-title{font-size:17px;font-weight:700;color:#111827;margin-bottom:14px;padding-bottom:8px;border-bottom:2px solid #f3f4f6}.print-btn{position:fixed;top:20px;right:20px;background:#7c3aed;color:white;border:none;padding:10px 20px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer}</style></head><body><button class="no-print print-btn" onclick="window.print()">🖨️ Print / Save PDF</button><div class="header"><div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap;"><span style="background:${project.status === 'open' ? 'rgba(16,185,129,0.3)' : 'rgba(107,114,128,0.3)'};color:white;padding:4px 14px;border-radius:99px;font-size:12px;font-weight:700;">${project.status === 'open' ? '🟢 Open' : '⚫ Closed'}</span><span style="background:rgba(255,255,255,0.2);color:white;padding:4px 14px;border-radius:99px;font-size:12px;font-weight:700;">${project.status_label || 'Planning'}</span>${project.category ? `<span style="background:rgba(255,255,255,0.15);color:white;padding:4px 14px;border-radius:99px;font-size:12px;font-weight:700;">${project.category}</span>` : ''}</div><h1 style="font-size:28px;font-weight:800;margin-bottom:8px;">${project.title}</h1><p style="font-size:14px;opacity:0.9;">Created by ${creator?.name || 'Unknown'} • ${creator?.college || ''}</p></div><div class="section"><div class="section-title">📋 About this Project</div><p style="color:#374151;line-height:1.7;font-size:14px;white-space:pre-line;">${project.description || ''}</p></div><div class="section"><div class="section-title">🛠️ Required Skills</div><div>${skillsHTML || '<p style="color:#9ca3af;font-size:14px;">No skills listed.</p>'}</div></div><div class="section"><div class="section-title">👥 Team (${acceptedCollaborators.length})</div>${teamHTML}</div>${projectUpdates.length > 0 ? `<div class="section"><div class="section-title">📢 Project Updates</div>${updatesHTML}</div>` : ''}${reviews.length > 0 ? `<div class="section"><div class="section-title">⭐ Reviews</div>${reviewsHTML}</div>` : ''}<div style="text-align:center;margin-top:40px;padding-top:20px;border-top:1px solid #e5e7eb;color:#9ca3af;font-size:12px;">Generated from Social • ${new Date().toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</div></body></html>`
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const win = window.open(url, '_blank')
    if (win) win.onload = () => setTimeout(() => URL.revokeObjectURL(url), 10000)
    setExportingPDF(false)
    toast.success('PDF preview opened! Use Ctrl+P / Cmd+P to save.')
  }

  function StarDisplay({ rating, size = 'w-5 h-5' }) {
    return (
      <div className="flex gap-0.5">
        {[1,2,3,4,5].map(star => (
          <svg key={star} className={`${size} ${star <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        ))}
      </div>
    )
  }

  function timeAgo(dateStr) {
    const seconds = Math.floor((new Date() - new Date(dateStr)) / 1000)
    if (seconds < 60) return 'just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`
    return new Date(dateStr).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading project...</p>
      </div>
    </div>
  )

  if (!project) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-xl text-gray-600">Project not found</p>
        <Link href="/projects" className="text-purple-600 hover:underline mt-4 inline-block">Back to Projects</Link>
      </div>
    </div>
  )

  const isCreator = user && project.creator_id === user.id
  const myAcceptedEntry = acceptedCollaborators.find(c => c.profiles?.id === user?.id)
  const canLeaveReviews = user && (isCreator || !!myAcceptedEntry)
  const canPostUpdates = user && (isCreator || !!myAcceptedEntry)
  const currentStatusLabel = STATUS_LABELS.find(s => s.value === (project.status_label || 'Planning')) || STATUS_LABELS[0]
  const projectQuestions = project?.application_questions || []
  const avgRatingNum = getAverageRatingNum()

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <Toaster position="top-center" />

      {/* ── SHARE MODAL ── */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Share this Project</h3>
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
                {/* Card gradient header */}
                <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-blue-600 p-5">
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${project.status === 'open' ? 'bg-green-400/30 text-white' : 'bg-gray-400/30 text-white'}`}>
                      {project.status === 'open' ? '🟢 Open' : '⚫ Closed'}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/20 text-white">
                      {currentStatusLabel.emoji} {project.status_label || 'Planning'}
                    </span>
                    {project.category && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/15 text-white">{project.category}</span>
                    )}
                  </div>
                  <h2 className="text-xl font-extrabold text-white mb-1 leading-tight">{project.title}</h2>
                  <p className="text-purple-200 text-sm">by {creator?.name} · {creator?.college}</p>
                </div>

                {/* Card body */}
                <div className="bg-white p-5">
                  <p className="text-gray-600 text-sm line-clamp-2 mb-4">{project.description}</p>

                  {/* Skills */}
                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {skills.slice(0, 5).map((s, i) => (
                        <span key={i} className="px-2.5 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">{s.skill_name}</span>
                      ))}
                      {skills.length > 5 && <span className="px-2.5 py-1 bg-gray-100 text-gray-500 rounded-full text-xs">+{skills.length - 5}</span>}
                    </div>
                  )}

                  {/* Stats */}
                  <div className="flex gap-5 pt-3 border-t border-gray-100">
                    <div className="text-center">
                      <p className="text-lg font-extrabold text-gray-900">{acceptedCollaborators.length}</p>
                      <p className="text-xs text-gray-400">Team</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-extrabold text-gray-900">{skills.length}</p>
                      <p className="text-xs text-gray-400">Skills</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-extrabold text-gray-900">{reviews.length}</p>
                      <p className="text-xs text-gray-400">Reviews</p>
                    </div>
                    {avgRatingNum && (
                      <div className="text-center">
                        <p className="text-lg font-extrabold text-yellow-500">{avgRatingNum} ⭐</p>
                        <p className="text-xs text-gray-400">Rating</p>
                      </div>
                    )}
                    <div className="ml-auto flex items-end">
                      <span className="text-xs font-bold text-purple-400">✨ Social</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Link copy row */}
            <div className="px-6 pb-4">
              <p className="text-xs text-gray-400 font-medium mb-2 uppercase tracking-wide">Share Link</p>
              <div className="flex gap-2">
                <div className="flex-1 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-600 truncate font-mono">
                  {typeof window !== 'undefined' ? `${window.location.origin}/project/${projectId}` : `/project/${projectId}`}
                </div>
                <button onClick={copyShareLink}
                  className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                    shareLinkCopied ? 'bg-green-500 text-white' : 'bg-purple-600 text-white hover:bg-purple-700'
                  }`}>
                  {shareLinkCopied ? (
                    <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>Copied!</>
                  ) : (
                    <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>Copy</>
                  )}
                </button>
              </div>
            </div>

            {/* Download card button */}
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

      {/* ── EXPRESS INTEREST MODAL ── */}
      {showInterestModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-1">Apply for "{project.title}"</h3>
              <p className="text-sm text-gray-500">Answer the creator's questions to express your interest.</p>
            </div>
            <div className="space-y-5 mb-6">
              {projectQuestions.map((question, index) => (
                <div key={index}>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">{index + 1}. {question}</label>
                  <textarea value={answers[index] || ''} onChange={(e) => { const updated = [...answers]; updated[index] = e.target.value; setAnswers(updated) }}
                    rows={3} maxLength={500} placeholder="Your answer..."
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 resize-none text-sm"/>
                  <p className="text-xs text-gray-400 text-right mt-1">{(answers[index] || '').length}/500</p>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowInterestModal(false)} className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors">Cancel</button>
              <button onClick={() => handleExpressInterest(answers)} disabled={interestSubmitLoading}
                className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors disabled:opacity-50">
                {interestSubmitLoading ? 'Submitting...' : '🚀 Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── VIEW ANSWERS MODAL ── */}
      {viewAnswersFor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-xl font-bold text-purple-600">{viewAnswersFor.profiles?.name?.charAt(0) || 'U'}</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{viewAnswersFor.profiles?.name}'s Application</h3>
                <p className="text-sm text-gray-500">{viewAnswersFor.profiles?.college}</p>
              </div>
            </div>
            {viewAnswersFor.answers?.length > 0 ? (
              <div className="space-y-5 mb-6">
                {viewAnswersFor.answers.map((item, index) => (
                  <div key={index} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <p className="text-sm font-semibold text-purple-700 mb-2">Q{index + 1}: {item.question}</p>
                    <p className="text-gray-700 text-sm leading-relaxed">{item.answer || <span className="text-gray-400 italic">No answer provided</span>}</p>
                  </div>
                ))}
              </div>
            ) : <p className="text-gray-400 text-center py-6 mb-6">No answers provided.</p>}
            <button onClick={() => setViewAnswersFor(null)} className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors">Close</button>
          </div>
        </div>
      )}

      {/* ── REVIEW MODAL ── */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-xl font-bold text-purple-600">{showReviewModal.name?.charAt(0) || 'U'}</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Rate {showReviewModal.name}</h3>
                <p className="text-sm text-gray-500">for their work on this project</p>
              </div>
            </div>
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-700 mb-3">Star Rating <span className="text-red-500">*</span></p>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(star => (
                  <button key={star} onMouseEnter={() => setHoverStar(star)} onMouseLeave={() => setHoverStar(0)} onClick={() => setSelectedRating(star)} className="focus:outline-none transition-transform hover:scale-110">
                    <svg className={`w-10 h-10 transition-colors ${star <= (hoverStar || selectedRating) ? 'text-yellow-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                  </button>
                ))}
              </div>
              {selectedRating > 0 && <p className="text-sm text-purple-600 font-medium mt-2">{['','⭐ Poor','⭐⭐ Fair','⭐⭐⭐ Good','⭐⭐⭐⭐ Great','⭐⭐⭐⭐⭐ Excellent'][selectedRating]}</p>}
            </div>
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-700 mb-2">Review (optional)</p>
              <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} rows={3} maxLength={500}
                placeholder="Share your experience working with this person..."
                className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 resize-none"/>
              <p className="text-xs text-gray-400 text-right mt-1">{reviewText.length}/500</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowReviewModal(null)} className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors">Cancel</button>
              <button onClick={submitReview} disabled={reviewLoading || selectedRating === 0}
                className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:opacity-50">
                {reviewLoading ? 'Submitting...' : 'Submit Review'}
              </button>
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
            <div className="flex items-center gap-2">
              {/* Share button */}
              <button onClick={() => setShowShareModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 transition-all text-sm shadow-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
                </svg>
                Share
              </button>
              {/* Export PDF button */}
              <button onClick={handleExportProjectPDF} disabled={exportingPDF}
                className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-purple-200 text-purple-600 rounded-lg font-medium hover:bg-purple-50 hover:border-purple-400 transition-all text-sm disabled:opacity-50">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
                Export PDF
              </button>
              <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors text-sm">← Back</Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── PROJECT DETAILS CARD ── */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
          {project.cover_image_url ? (
            <img src={project.cover_image_url} alt={project.title} className="w-full h-64 object-cover"/>
          ) : (
            <div className="w-full h-32 bg-gradient-to-r from-purple-500 to-blue-500"/>
          )}
          <div className="p-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`px-4 py-2 rounded-full text-sm font-medium ${project.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                  {project.status === 'open' ? '🟢 Open' : '⚫ Closed'}
                </span>
                <span className={`px-4 py-2 rounded-full text-sm font-medium ${currentStatusLabel.color}`}>
                  {currentStatusLabel.emoji} {project.status_label || 'Planning'}
                </span>
                {projectQuestions.length > 0 && (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    📝 {projectQuestions.length} Application Question{projectQuestions.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              {isCreator && project.status === 'open' && (
                <button onClick={handleCloseProject} disabled={actionLoading}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50">
                  Close Project
                </button>
              )}
            </div>

            {isCreator && (
              <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <p className="text-sm font-medium text-gray-600 mb-3">📊 Update project phase:</p>
                <div className="flex flex-wrap gap-2">
                  {STATUS_LABELS.map(label => (
                    <button key={label.value} onClick={() => handleStatusLabelChange(label.value)} disabled={statusLabelLoading}
                      className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-all ${(project.status_label || 'Planning') === label.value ? `${label.color} border-current scale-105 shadow-sm` : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}>
                      {label.emoji} {label.value}
                    </button>
                  ))}
                </div>
                {statusLabelLoading && <p className="text-xs text-gray-400 mt-2">Saving...</p>}
              </div>
            )}

            {isCreator && (
              <div className="mb-6">
                <button onClick={() => setShowQBuilder(prev => !prev)}
                  className="flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-800 transition-colors">
                  <span>📝</span>
                  <span>{showQBuilder ? 'Hide' : 'Manage'} Application Questions</span>
                  <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full">{projectQuestions.length}/5</span>
                  <svg className={`w-4 h-4 transition-transform ${showQBuilder ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
                  </svg>
                </button>
                {showQBuilder && (
                  <div className="mt-3 p-5 bg-purple-50 rounded-xl border border-purple-100">
                    <p className="text-sm text-gray-600 mb-4">Add up to 5 questions that applicants must answer when expressing interest.</p>
                    {questions.length > 0 && (
                      <div className="space-y-2 mb-4">
                        {questions.map((q, index) => (
                          <div key={index} className="flex items-start gap-3 bg-white rounded-lg p-3 border border-purple-100">
                            <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold mt-0.5">{index + 1}</span>
                            <p className="flex-1 text-sm text-gray-800">{q}</p>
                            <button onClick={() => removeQuestion(index)} className="flex-shrink-0 text-gray-300 hover:text-red-400 transition-colors">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    {questions.length < 5 && (
                      <div className="flex gap-2 mb-4">
                        <input type="text" value={newQuestion} onChange={(e) => setNewQuestion(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addQuestion()}
                          placeholder="e.g. What's your experience with React?" maxLength={200}
                          className="flex-1 px-4 py-2.5 bg-white border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 text-sm"/>
                        <button onClick={addQuestion} disabled={!newQuestion.trim()}
                          className="px-4 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-40 text-sm">+ Add</button>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <button onClick={() => { setShowQBuilder(false); setQuestions(project?.application_questions || []) }}
                        className="px-4 py-2 bg-white text-gray-600 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">Cancel</button>
                      <button onClick={handleSaveQuestions} disabled={savingQuestions}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-bold hover:bg-purple-700 transition-colors disabled:opacity-50">
                        {savingQuestions ? 'Saving...' : '💾 Save Questions'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <h1 className="text-4xl font-bold text-gray-900 mb-4">{project.title}</h1>

            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
              {creatorAvatar ? (
                <img src={creatorAvatar} alt={creator?.name} className="w-12 h-12 rounded-full object-cover border-2 border-purple-200"/>
              ) : (
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-purple-600">{creator?.name?.charAt(0) || 'U'}</span>
                </div>
              )}
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <Link href={`/profile/${creator?.id}`} className="font-medium text-gray-900 hover:text-purple-600 hover:underline">{creator?.name}</Link>
                  {getAverageRating(creator?.id) && (
                    <div className="flex items-center gap-1">
                      <StarDisplay rating={parseFloat(getAverageRating(creator?.id))} size="w-4 h-4"/>
                      <span className="text-sm text-gray-500 font-medium">{getAverageRating(creator?.id)}</span>
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-600">{creator?.college}</p>
                <p className="text-xs text-gray-500">{creator?.department} • {creator?.major}</p>
              </div>
              {canLeaveReviews && !isCreator && !alreadyReviewed(creator?.id) && (
                <button onClick={() => openReviewModal(creator)}
                  className="px-4 py-2 bg-yellow-50 border-2 border-yellow-300 text-yellow-700 rounded-lg font-medium hover:bg-yellow-100 transition-colors flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                  Rate Creator
                </button>
              )}
              {canLeaveReviews && !isCreator && alreadyReviewed(creator?.id) && (
                <span className="px-3 py-1 bg-green-50 text-green-600 text-sm font-medium rounded-full border border-green-200">✓ Reviewed</span>
              )}
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-3">About this project</h2>
              <p className="text-gray-700 whitespace-pre-line leading-relaxed">{project.description}</p>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-3">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <span key={index} className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-medium">{skill.skill_name}</span>
                ))}
              </div>
            </div>

            {!isCreator && projectQuestions.length > 0 && (
              <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-sm font-semibold text-blue-700 mb-3">📝 This project requires you to answer {projectQuestions.length} question{projectQuestions.length > 1 ? 's' : ''} to apply:</p>
                <ol className="space-y-1">
                  {projectQuestions.map((q, i) => (
                    <li key={i} className="text-sm text-gray-700 flex gap-2">
                      <span className="font-semibold text-blue-600">{i + 1}.</span><span>{q}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {!isCreator && project.status === 'open' && (
              <button onClick={openInterestModal} disabled={hasExpressedInterest || actionLoading}
                className="w-full bg-purple-600 text-white py-4 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg">
                {actionLoading ? 'Processing...' : hasExpressedInterest ? '✓ Interest Expressed' : projectQuestions.length > 0 ? '📝 Apply & Express Interest' : 'Express Interest'}
              </button>
            )}
            {!isCreator && project.status === 'closed' && (
              <div className="w-full bg-gray-100 text-gray-500 py-4 rounded-lg text-center font-medium">This project is closed and no longer accepting collaborators</div>
            )}
          </div>
        </div>

        {/* ── PROJECT UPDATES ── */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">📢 Project Updates ({projectUpdates.length})</h2>
          {canPostUpdates && (
            <div className="mb-6 p-4 bg-purple-50 rounded-xl border border-purple-100">
              <p className="text-sm font-medium text-purple-700 mb-3">Post an update for the team</p>
              <textarea value={newUpdateText} onChange={(e) => setNewUpdateText(e.target.value)} rows={3} maxLength={1000}
                placeholder="Share progress, a milestone, a blocker..."
                className="w-full px-4 py-3 bg-white border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 resize-none"/>
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-gray-400">{newUpdateText.length}/1000</p>
                <button onClick={handlePostUpdate} disabled={updateLoading || !newUpdateText.trim()}
                  className="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:opacity-50">
                  {updateLoading ? 'Posting...' : 'Post Update'}
                </button>
              </div>
            </div>
          )}
          {projectUpdates.length === 0 ? (
            <div className="text-center py-8"><div className="text-5xl mb-3">📋</div><p className="text-gray-500">No updates posted yet.</p></div>
          ) : (
            <div className="relative">
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200"/>
              <div className="space-y-6">
                {projectUpdates.map(update => (
                  <div key={update.id} className="relative flex gap-4 pl-14">
                    <div className="absolute left-3.5 top-3 w-3 h-3 rounded-full bg-purple-400 border-2 border-white shadow"/>
                    <div className="flex-1 bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {update.author?.avatar_url ? (
                            <img src={update.author.avatar_url} alt={update.author.name} className="w-8 h-8 rounded-full object-cover border border-purple-200"/>
                          ) : (
                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                              <span className="text-sm font-bold text-purple-600">{update.author?.name?.charAt(0) || 'U'}</span>
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900">{update.author?.name}</p>
                            <p className="text-xs text-gray-400">{timeAgo(update.created_at)}</p>
                          </div>
                        </div>
                        {user?.id === update.author?.id && (
                          <button onClick={() => handleDeleteUpdate(update.id)} className="text-gray-300 hover:text-red-400 transition-colors ml-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                          </button>
                        )}
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{update.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── TEAM ── */}
        {acceptedCollaborators.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">👥 Team ({acceptedCollaborators.length})</h2>
            <div className="space-y-4">
              {acceptedCollaborators.map(collab => {
                const collabUser = collab.profiles
                const avgRating = getAverageRating(collabUser?.id)
                const hasReviewed = alreadyReviewed(collabUser?.id)
                const canRateThisPerson = canLeaveReviews && user?.id !== collabUser?.id && !hasReviewed
                return (
                  <div key={collab.id} className="flex items-center justify-between border border-gray-100 rounded-xl p-4 bg-gray-50">
                    <div className="flex items-center gap-4">
                      {collabUser?.avatar_url ? (
                        <img src={collabUser.avatar_url} alt={collabUser.name} className="w-12 h-12 rounded-full object-cover border-2 border-green-200"/>
                      ) : (
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <span className="text-xl font-bold text-green-600">{collabUser?.name?.charAt(0) || 'U'}</span>
                        </div>
                      )}
                      <div>
                        <Link href={`/profile/${collabUser?.id}`} className="font-medium text-gray-900 hover:text-purple-600 hover:underline">{collabUser?.name}</Link>
                        <p className="text-sm text-gray-500">{collabUser?.college}</p>
                        {avgRating && <div className="flex items-center gap-1 mt-1"><StarDisplay rating={parseFloat(avgRating)} size="w-3.5 h-3.5"/><span className="text-xs text-gray-500">{avgRating}</span></div>}
                      </div>
                    </div>
                    {canRateThisPerson ? (
                      <button onClick={() => openReviewModal(collabUser)}
                        className="px-4 py-2 bg-yellow-50 border-2 border-yellow-300 text-yellow-700 rounded-lg font-medium hover:bg-yellow-100 transition-colors flex items-center gap-2">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                        Rate
                      </button>
                    ) : hasReviewed ? (
                      <span className="px-3 py-1 bg-green-50 text-green-600 text-sm font-medium rounded-full border border-green-200">✓ Reviewed</span>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ── REVIEWS ── */}
        {reviews.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">⭐ Reviews ({reviews.length})</h2>
            <div className="space-y-5">
              {reviews.map(review => (
                <div key={review.id} className="border border-gray-100 rounded-xl p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {review.reviewer?.avatar_url ? (
                        <img src={review.reviewer.avatar_url} alt={review.reviewer.name} className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"/>
                      ) : (
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <span className="text-lg font-bold text-purple-600">{review.reviewer?.name?.charAt(0) || 'U'}</span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          <span className="text-purple-600">{review.reviewer?.name}</span>
                          <span className="text-gray-400 mx-1">→</span>
                          <span className="text-gray-700">{review.reviewee?.name}</span>
                        </p>
                        <p className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</p>
                      </div>
                    </div>
                    <StarDisplay rating={review.rating} size="w-5 h-5"/>
                  </div>
                  {review.review_text && <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 rounded-lg p-3">"{review.review_text}"</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── INTERESTED USERS ── */}
        {isCreator && interests.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Interested Users ({interests.length})</h2>
            <div className="space-y-4">
              {interests.map(interest => (
                <div key={interest.id} className="border border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {interest.profiles?.avatar_url ? (
                        <img src={interest.profiles.avatar_url} alt={interest.profiles.name} className="w-12 h-12 rounded-full object-cover border-2 border-blue-200"/>
                      ) : (
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-xl font-bold text-blue-600">{interest.profiles?.name?.charAt(0) || 'U'}</span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900">{interest.profiles?.name}</p>
                        <p className="text-sm text-gray-600">{interest.profiles?.email}</p>
                        <p className="text-xs text-gray-500">{interest.profiles?.college} • {interest.profiles?.department}</p>
                        <span className={`inline-block mt-1 px-2 py-1 rounded text-xs font-medium ${interest.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : interest.status === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{interest.status}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 items-center">
                      {interest.answers?.length > 0 && (
                        <button onClick={() => setViewAnswersFor(interest)}
                          className="px-3 py-2 bg-blue-50 border border-blue-200 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                          Answers
                        </button>
                      )}
                      {interest.status === 'pending' && (
                        <>
                          <button onClick={() => handleUpdateInterest(interest.id, 'accepted', interest.profiles?.id)} disabled={actionLoading}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50">Accept</button>
                          <button onClick={() => handleUpdateInterest(interest.id, 'rejected', interest.profiles?.id)} disabled={actionLoading}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50">Reject</button>
                        </>
                      )}
                      {interest.status === 'accepted' && (
                        <Link href="/messages" className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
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

        {isCreator && interests.length === 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No interested users yet</h3>
            <p className="text-gray-600">When people express interest in your project, they will appear here.</p>
          </div>
        )}
      </div>
    </div>
  )
}