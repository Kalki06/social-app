// 'use client'

// import { useState, useRef } from 'react'
// import { supabase } from '@/lib/supabase'
// import { useRouter } from 'next/navigation'
// import Link from 'next/link'
// import toast, { Toaster } from 'react-hot-toast'

// export default function CreateProjectPage() {
//   const router = useRouter()
//   const coverInputRef = useRef(null)

//   const [loading, setLoading] = useState(false)
//   const [title, setTitle] = useState('')
//   const [description, setDescription] = useState('')
//   const [skills, setSkills] = useState([])
//   const [currentSkill, setCurrentSkill] = useState('')

//   // Cover image states
//   const [coverFile, setCoverFile] = useState(null)
//   const [coverPreview, setCoverPreview] = useState(null)
//   const [coverUploading, setCoverUploading] = useState(false)

//   // ─── COVER IMAGE HANDLERS ─────────────────────────────────────────────────
//   function handleCoverClick() {
//     coverInputRef.current?.click()
//   }

//   function handleCoverChange(e) {
//     const file = e.target.files?.[0]
//     if (!file) return

//     if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
//       toast.error('Only JPG, PNG, or WEBP images allowed')
//       return
//     }

//     if (file.size > 3 * 1024 * 1024) {
//       toast.error('Image must be smaller than 3MB')
//       return
//     }

//     setCoverFile(file)
//     // Show preview immediately
//     const reader = new FileReader()
//     reader.onload = (ev) => setCoverPreview(ev.target.result)
//     reader.readAsDataURL(file)
//   }

//   function removeCover() {
//     setCoverFile(null)
//     setCoverPreview(null)
//     if (coverInputRef.current) coverInputRef.current.value = ''
//   }

//   async function uploadCover(projectId) {
//     if (!coverFile) return null

//     const fileExt = coverFile.name.split('.').pop()
//     const filePath = `${projectId}/cover.${fileExt}`

//     const { error: uploadError } = await supabase.storage
//       .from('project-covers')
//       .upload(filePath, coverFile, { upsert: true })

//     if (uploadError) throw uploadError

//     const { data: { publicUrl } } = supabase.storage
//       .from('project-covers')
//       .getPublicUrl(filePath)

//     return publicUrl
//   }
//   // ─────────────────────────────────────────────────────────────────────────

//   const addSkill = () => {
//     if (currentSkill.trim() && skills.length < 10 && !skills.includes(currentSkill.trim())) {
//       setSkills([...skills, currentSkill.trim()])
//       setCurrentSkill('')
//     }
//   }

//   const removeSkill = (index) => {
//     setSkills(skills.filter((_, i) => i !== index))
//   }

//   async function handleSubmit(e) {
//     e.preventDefault()

//     if (skills.length === 0) {
//       toast.error('Please add at least one required skill')
//       return
//     }

//     setLoading(true)

//     try {
//       const { data: { session }, error: sessionError } = await supabase.auth.getSession()

//       if (sessionError || !session) {
//         toast.error('Please sign in to create a project')
//         router.push('/auth')
//         return
//       }

//       const userId = session.user.id

//       // Create project first (without cover image)
//       const { data: project, error: projectError } = await supabase
//         .from('projects')
//         .insert({
//           creator_id: userId,
//           title: title.trim(),
//           description: description.trim(),
//           status: 'open',
//         })
//         .select()
//         .single()

//       if (projectError) throw new Error(projectError.message)

//       // Upload cover image if selected
//       if (coverFile) {
//         setCoverUploading(true)
//         try {
//           const coverUrl = await uploadCover(project.id)

//           // Update project with cover URL
//           const { error: updateError } = await supabase
//             .from('projects')
//             .update({ cover_image_url: coverUrl })
//             .eq('id', project.id)

//           if (updateError) throw updateError
//         } catch (coverError) {
//           // Don't fail the whole submission for cover image error
//           console.error('Cover image upload failed:', coverError)
//           toast.error('Project created but cover image failed to upload')
//         } finally {
//           setCoverUploading(false)
//         }
//       }

//       // Add skills
//       const skillsData = skills.map(skill => ({
//         project_id: project.id,
//         skill_name: skill,
//       }))

//       const { error: skillsError } = await supabase
//         .from('project_skills')
//         .insert(skillsData)

//       if (skillsError) throw new Error(skillsError.message)

//       toast.success('Project created successfully!')
//       setTimeout(() => router.push('/projects'), 500)

//     } catch (error) {
//       console.error('Error creating project:', error)
//       toast.error(error.message || 'Failed to create project')
//     } finally {
//       setLoading(false)
//     }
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
//             <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">
//               ← Back to Projects
//             </Link>
//           </div>
//         </div>
//       </nav>

//       <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
//         <div className="bg-white rounded-2xl shadow-xl p-8">
//           <div className="mb-8">
//             <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Project</h1>
//             <p className="text-gray-600">Share your idea and find the perfect team members</p>
//           </div>

//           <form onSubmit={handleSubmit} className="space-y-6">

//             {/* Cover Image Upload */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-900 mb-2">
//                 Cover Image <span className="text-gray-400 font-normal">(optional, max 3MB)</span>
//               </label>

//               {!coverPreview ? (
//                 <button
//                   type="button"
//                   onClick={handleCoverClick}
//                   className="w-full h-48 border-2 border-dashed border-gray-300 rounded-xl hover:border-purple-400 hover:bg-purple-50 transition-all flex flex-col items-center justify-center gap-3 text-gray-500 hover:text-purple-600"
//                 >
//                   <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
//                   </svg>
//                   <div className="text-center">
//                     <p className="font-medium">Click to upload cover image</p>
//                     <p className="text-sm text-gray-400">JPG, PNG, or WEBP</p>
//                   </div>
//                 </button>
//               ) : (
//                 <div className="relative rounded-xl overflow-hidden">
//                   <img
//                     src={coverPreview}
//                     alt="Cover preview"
//                     className="w-full h-48 object-cover"
//                   />
//                   <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
//                     <button
//                       type="button"
//                       onClick={handleCoverClick}
//                       className="px-4 py-2 bg-white text-gray-800 rounded-lg font-medium text-sm hover:bg-gray-100 transition-colors"
//                     >
//                       Change
//                     </button>
//                     <button
//                       type="button"
//                       onClick={removeCover}
//                       className="px-4 py-2 bg-red-500 text-white rounded-lg font-medium text-sm hover:bg-red-600 transition-colors"
//                     >
//                       Remove
//                     </button>
//                   </div>
//                   <div className="absolute bottom-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
//                     ✓ Image selected
//                   </div>
//                 </div>
//               )}

//               <input
//                 ref={coverInputRef}
//                 type="file"
//                 accept="image/jpeg,image/png,image/webp"
//                 onChange={handleCoverChange}
//                 className="hidden"
//               />
//             </div>

//             {/* Title */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-900 mb-2">
//                 Project Title *
//               </label>
//               <input
//                 type="text"
//                 required
//                 value={title}
//                 onChange={(e) => setTitle(e.target.value)}
//                 placeholder="e.g., Mobile App for Campus Food Delivery"
//                 className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 transition-all"
//                 maxLength={100}
//               />
//               <p className="text-xs text-gray-500 mt-1 font-medium">{title.length}/100 characters</p>
//             </div>

//             {/* Description */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-900 mb-2">
//                 Project Description *
//               </label>
//               <textarea
//                 required
//                 value={description}
//                 onChange={(e) => setDescription(e.target.value)}
//                 placeholder="Describe your project idea, goals, and what you're looking to build..."
//                 rows={6}
//                 className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 resize-none transition-all"
//                 maxLength={1000}
//               />
//               <p className="text-xs text-gray-500 mt-1 font-medium">{description.length}/1000 characters</p>
//             </div>

//             {/* Skills */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-900 mb-2">
//                 Required Skills * (Add at least 1)
//               </label>
//               <div className="flex gap-2 mb-3">
//                 <input
//                   type="text"
//                   value={currentSkill}
//                   onChange={(e) => setCurrentSkill(e.target.value)}
//                   onKeyPress={(e) => {
//                     if (e.key === 'Enter') {
//                       e.preventDefault()
//                       addSkill()
//                     }
//                   }}
//                   placeholder="e.g., React, UI Design, Python"
//                   className="flex-1 px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-400 transition-all"
//                 />
//                 <button
//                   type="button"
//                   onClick={addSkill}
//                   disabled={!currentSkill.trim() || skills.length >= 10}
//                   className="px-6 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
//                 >
//                   + Add
//                 </button>
//               </div>

//               {skills.length > 0 && (
//                 <div className="flex flex-wrap gap-2 mb-2">
//                   {skills.map((skill, index) => (
//                     <span key={index} className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-medium flex items-center gap-2">
//                       {skill}
//                       <button
//                         type="button"
//                         onClick={() => removeSkill(index)}
//                         className="text-purple-600 hover:text-purple-900 font-bold text-lg leading-none"
//                       >
//                         ×
//                       </button>
//                     </span>
//                   ))}
//                 </div>
//               )}

//               <p className="text-xs text-gray-600 mt-2 font-medium">
//                 {skills.length}/10 skills added
//                 {skills.length === 0 && <span className="text-red-600"> (minimum 1 required)</span>}
//               </p>
//             </div>

//             {/* Submit */}
//             <div className="pt-4">
//               <button
//                 type="submit"
//                 disabled={loading || skills.length === 0}
//                 className="w-full bg-purple-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
//               >
//                 {loading ? (
//                   <span className="flex items-center justify-center gap-2">
//                     <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
//                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
//                     </svg>
//                     {coverUploading ? 'Uploading image...' : 'Creating Project...'}
//                   </span>
//                 ) : (
//                   'Create Project'
//                 )}
//               </button>
//             </div>

//             <div className="text-center">
//               <Link href="/projects" className="text-gray-600 hover:text-gray-900 transition-colors font-medium">
//                 Cancel
//               </Link>
//             </div>
//           </form>
//         </div>

//         {/* Tips */}
//         <div className="mt-6 bg-purple-50 border border-purple-200 rounded-lg p-4">
//           <h3 className="font-semibold text-purple-900 mb-2">💡 Tips for a great project post:</h3>
//           <ul className="text-sm text-purple-800 space-y-1 list-disc list-inside">
//             <li>Use a clear, descriptive title</li>
//             <li>Explain what you want to build and why</li>
//             <li>Specify the skills you need help with</li>
//             <li>Add a cover image to make your project stand out</li>
//             <li>Mention the expected timeline or commitment</li>
//           </ul>
//         </div>
//       </div>
//     </div>
//   )
// }

'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast, { Toaster } from 'react-hot-toast'

const CATEGORIES = [
  { value: 'Web Dev', emoji: '🌐' },
  { value: 'Mobile App', emoji: '📱' },
  { value: 'AI/ML', emoji: '🤖' },
  { value: 'Design', emoji: '🎨' },
  { value: 'Research', emoji: '🔬' },
  { value: 'Startup', emoji: '🚀' },
  { value: 'Hackathon', emoji: '⚡' },
  { value: 'Open Source', emoji: '💻' },
  { value: 'Other', emoji: '📁' },
]

export default function CreateProjectPage() {
  const router = useRouter()
  const coverInputRef = useRef(null)

  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Other')
  const [skills, setSkills] = useState([])
  const [currentSkill, setCurrentSkill] = useState('')

  // Cover image states
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState(null)
  const [coverUploading, setCoverUploading] = useState(false)

  function handleCoverClick() {
    coverInputRef.current?.click()
  }

  function handleCoverChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPG, PNG, or WEBP images allowed')
      return
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Image must be smaller than 3MB')
      return
    }
    setCoverFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => setCoverPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  function removeCover() {
    setCoverFile(null)
    setCoverPreview(null)
    if (coverInputRef.current) coverInputRef.current.value = ''
  }

  async function uploadCover(projectId) {
    if (!coverFile) return null
    const fileExt = coverFile.name.split('.').pop()
    const filePath = `${projectId}/cover.${fileExt}`
    const { error: uploadError } = await supabase.storage
      .from('project-covers')
      .upload(filePath, coverFile, { upsert: true })
    if (uploadError) throw uploadError
    const { data: { publicUrl } } = supabase.storage
      .from('project-covers')
      .getPublicUrl(filePath)
    return publicUrl
  }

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
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError || !session) {
        toast.error('Please sign in to create a project')
        router.push('/auth')
        return
      }

      const userId = session.user.id

      // Create project with category
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .insert({
          creator_id: userId,
          title: title.trim(),
          description: description.trim(),
          category: category,
          status: 'open',
        })
        .select()
        .single()

      if (projectError) throw new Error(projectError.message)

      // Upload cover image if selected
      if (coverFile) {
        setCoverUploading(true)
        try {
          const coverUrl = await uploadCover(project.id)
          const { error: updateError } = await supabase
            .from('projects')
            .update({ cover_image_url: coverUrl })
            .eq('id', project.id)
          if (updateError) throw updateError
        } catch (coverError) {
          console.error('Cover image upload failed:', coverError)
          toast.error('Project created but cover image failed to upload')
        } finally {
          setCoverUploading(false)
        }
      }

      // Add skills
      const skillsData = skills.map(skill => ({
        project_id: project.id,
        skill_name: skill,
      }))
      const { error: skillsError } = await supabase
        .from('project_skills')
        .insert(skillsData)
      if (skillsError) throw new Error(skillsError.message)

      toast.success('Project created successfully!')
      setTimeout(() => router.push('/projects'), 500)

    } catch (error) {
      console.error('Error creating project:', error)
      toast.error(error.message || 'Failed to create project')
    } finally {
      setLoading(false)
    }
  }

  const selectedCategoryData = CATEGORIES.find(c => c.value === category)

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
            <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">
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

            {/* Cover Image */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Cover Image <span className="text-gray-400 font-normal">(optional, max 3MB)</span>
              </label>
              {!coverPreview ? (
                <button
                  type="button"
                  onClick={handleCoverClick}
                  className="w-full h-48 border-2 border-dashed border-gray-300 rounded-xl hover:border-purple-400 hover:bg-purple-50 transition-all flex flex-col items-center justify-center gap-3 text-gray-500 hover:text-purple-600"
                >
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <div className="text-center">
                    <p className="font-medium">Click to upload cover image</p>
                    <p className="text-sm text-gray-400">JPG, PNG, or WEBP</p>
                  </div>
                </button>
              ) : (
                <div className="relative rounded-xl overflow-hidden">
                  <img src={coverPreview} alt="Cover preview" className="w-full h-48 object-cover" />
                  <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button type="button" onClick={handleCoverClick} className="px-4 py-2 bg-white text-gray-800 rounded-lg font-medium text-sm hover:bg-gray-100">Change</button>
                    <button type="button" onClick={removeCover} className="px-4 py-2 bg-red-500 text-white rounded-lg font-medium text-sm hover:bg-red-600">Remove</button>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">✓ Image selected</div>
                </div>
              )}
              <input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleCoverChange} className="hidden" />
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Project Title *</label>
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

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Project Category *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`flex items-center gap-2 px-3 py-3 rounded-xl border-2 font-medium text-sm transition-all ${
                      category === cat.value
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-purple-300 hover:bg-purple-50'
                    }`}
                  >
                    <span className="text-lg">{cat.emoji}</span>
                    <span>{cat.value}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Selected: <span className="font-semibold text-purple-600">{selectedCategoryData?.emoji} {category}</span>
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Project Description *</label>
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
              <label className="block text-sm font-semibold text-gray-900 mb-2">Required Skills * (Add at least 1)</label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={currentSkill}
                  onChange={(e) => setCurrentSkill(e.target.value)}
                  onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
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
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {skills.map((skill, index) => (
                    <span key={index} className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-medium flex items-center gap-2">
                      {skill}
                      <button type="button" onClick={() => removeSkill(index)} className="text-purple-600 hover:text-purple-900 font-bold text-lg leading-none">×</button>
                    </span>
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-600 mt-2 font-medium">
                {skills.length}/10 skills added
                {skills.length === 0 && <span className="text-red-600"> (minimum 1 required)</span>}
              </p>
            </div>

            {/* Submit */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading || skills.length === 0}
                className="w-full bg-purple-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    {coverUploading ? 'Uploading image...' : 'Creating Project...'}
                  </span>
                ) : (
                  'Create Project'
                )}
              </button>
            </div>

            <div className="text-center">
              <Link href="/projects" className="text-gray-600 hover:text-gray-900 transition-colors font-medium">Cancel</Link>
            </div>
          </form>
        </div>

        <div className="mt-6 bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 className="font-semibold text-purple-900 mb-2">💡 Tips for a great project post:</h3>
          <ul className="text-sm text-purple-800 space-y-1 list-disc list-inside">
            <li>Use a clear, descriptive title</li>
            <li>Choose the right category so people can find you</li>
            <li>Explain what you want to build and why</li>
            <li>Specify the skills you need help with</li>
            <li>Add a cover image to make your project stand out</li>
          </ul>
        </div>
      </div>
    </div>
  )
}