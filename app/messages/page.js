// 'use client'

// import { useEffect, useState, useRef } from 'react'
// import { supabase } from '@/lib/supabase'
// import { useRouter } from 'next/navigation'
// import Link from 'next/link'
// import toast, { Toaster } from 'react-hot-toast'
// import NotificationBell from '@/app/components/NotificationBell'

// export default function MessagesPage() {
//   const router = useRouter()
//   const messagesEndRef = useRef(null)

//   const [user, setUser] = useState(null)
//   const [conversations, setConversations] = useState([])
//   const [selectedUser, setSelectedUser] = useState(null)
//   const [messages, setMessages] = useState([])
//   const [newMessage, setNewMessage] = useState('')
//   const [loading, setLoading] = useState(true)
//   const [sending, setSending] = useState(false)

//   useEffect(() => {
//     getUser()
//     fetchConversations()
//   }, [])

//   useEffect(() => {
//     if (selectedUser) {
//       fetchMessages(selectedUser.id)
//       // Mark all messages from this person as read when you open their chat
//       markAsRead(selectedUser.id)
//       const cleanup = subscribeToMessages(selectedUser.id)
//       return cleanup
//     }
//   }, [selectedUser])

//   useEffect(() => {
//     scrollToBottom()
//   }, [messages])

//   async function getUser() {
//     const { data: { user } } = await supabase.auth.getUser()
//     if (!user) {
//       router.push('/auth')
//       return
//     }
//     setUser(user)
//   }

//   // Mark all messages from otherUserId as read (sets read_at to current time)
//   async function markAsRead(otherUserId) {
//     const { data: { user } } = await supabase.auth.getUser()
//     if (!user) return

//     await supabase
//       .from('messages')
//       .update({ read_at: new Date().toISOString() })
//       .eq('receiver_id', user.id)
//       .eq('sender_id', otherUserId)
//       .is('read_at', null) // only update ones not already read

//     // Refresh conversations so the green dot disappears
//     fetchConversations()
//   }

//   async function fetchConversations() {
//     try {
//       const { data: { user } } = await supabase.auth.getUser()
//       if (!user) return

//       // Get all my project IDs
//       const { data: myProjects } = await supabase
//         .from('projects')
//         .select('id')
//         .eq('creator_id', user.id)

//       const myProjectIds = myProjects?.map(p => p.id) || []

//       // Get people who were accepted on MY projects
//       const { data: acceptedInterests } = await supabase
//         .from('interests')
//         .select(`
//           user_id,
//           profiles:user_id (id, name, email, college, avatar_url)
//         `)
//         .in('project_id', myProjectIds.length > 0 ? myProjectIds : ['00000000-0000-0000-0000-000000000000'])
//         .eq('status', 'accepted')

//       // Get project creators where MY interest was accepted
//       const { data: myAcceptedInterests } = await supabase
//         .from('interests')
//         .select(`
//           project_id,
//           projects!inner (
//             creator_id,
//             profiles:creator_id (id, name, email, college, avatar_url)
//           )
//         `)
//         .eq('user_id', user.id)
//         .eq('status', 'accepted')

//       // Build a unique list of people I can chat with
//       const usersMap = new Map()

//       acceptedInterests?.forEach(interest => {
//         if (interest.profiles && interest.user_id !== user.id) {
//           usersMap.set(interest.profiles.id, interest.profiles)
//         }
//       })

//       myAcceptedInterests?.forEach(interest => {
//         if (interest.projects?.profiles && interest.projects.creator_id !== user.id) {
//           usersMap.set(interest.projects.profiles.id, interest.projects.profiles)
//         }
//       })

//       const uniqueUsers = Array.from(usersMap.values())

//       // For each person, get their last message and unread count
//       const conversationsWithMeta = await Promise.all(
//         uniqueUsers.map(async (otherUser) => {
//           // Get the last message between me and this person
//           const { data: lastMessage } = await supabase
//             .from('messages')
//             .select('*')
//             .or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherUser.id}),and(sender_id.eq.${otherUser.id},receiver_id.eq.${user.id})`)
//             .order('created_at', { ascending: false })
//             .limit(1)
//             .single()

//           // Count unread messages from this person (read_at is null means not read yet)
//           const { count: unreadCount } = await supabase
//             .from('messages')
//             .select('id', { count: 'exact', head: true })
//             .eq('receiver_id', user.id)
//             .eq('sender_id', otherUser.id)
//             .is('read_at', null)

//           return {
//             ...otherUser,
//             lastMessage: lastMessage?.message || 'No messages yet',
//             lastMessageTime: lastMessage?.created_at || null,
//             unreadCount: unreadCount || 0, // how many unread from this person
//           }
//         })
//       )

//       // Sort by most recent message first
//       conversationsWithMeta.sort((a, b) => {
//         if (!a.lastMessageTime) return 1
//         if (!b.lastMessageTime) return -1
//         return new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
//       })

//       setConversations(conversationsWithMeta)

//       // Auto-select first conversation if none selected
//       if (conversationsWithMeta.length > 0 && !selectedUser) {
//         setSelectedUser(conversationsWithMeta[0])
//       }
//     } catch (error) {
//       console.error('Error fetching conversations:', error)
//       toast.error('Failed to load conversations')
//     } finally {
//       setLoading(false)
//     }
//   }

//   async function fetchMessages(otherUserId) {
//     try {
//       const { data: { user } } = await supabase.auth.getUser()
//       if (!user) return

//       const { data, error } = await supabase
//         .from('messages')
//         .select('*')
//         .or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`)
//         .order('created_at', { ascending: true })

//       if (error) throw error
//       setMessages(data || [])
//     } catch (error) {
//       console.error('Error fetching messages:', error)
//       toast.error('Failed to load messages')
//     }
//   }

//   function subscribeToMessages(otherUserId) {
//     const channel = supabase
//       .channel(`room-${otherUserId}-${Date.now()}`)
//       .on(
//         'postgres_changes',
//         { event: 'INSERT', schema: 'public', table: 'messages' },
//         (payload) => {
//           // Only handle messages between me and this person
//           if (
//             (payload.new.sender_id === otherUserId && payload.new.receiver_id === user?.id) ||
//             (payload.new.sender_id === user?.id && payload.new.receiver_id === otherUserId)
//           ) {
//             setMessages((prev) => {
//               // Prevent duplicate messages
//               if (prev.find(m => m.id === payload.new.id)) return prev
//               return [...prev, payload.new]
//             })
//             // If the new message is from the other person, mark it read immediately
//             if (payload.new.sender_id === otherUserId) {
//               markAsRead(otherUserId)
//             }
//             fetchConversations()
//           }
//         }
//       )
//       .subscribe()

//     return () => { supabase.removeChannel(channel) }
//   }

//   async function sendMessage(e) {
//     e.preventDefault()
//     if (!newMessage.trim() || !selectedUser || !user) return

//     setSending(true)
//     try {
//       const { error } = await supabase
//         .from('messages')
//         .insert({
//           sender_id: user.id,
//           receiver_id: selectedUser.id,
//           message: newMessage.trim(),
//         })

//       if (error) throw error
//       setNewMessage('')
//     } catch (error) {
//       console.error('Error sending message:', error)
//       toast.error('Failed to send message')
//     } finally {
//       setSending(false)
//     }
//   }

//   function scrollToBottom() {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
//   }

//   function formatTime(timestamp) {
//     const date = new Date(timestamp)
//     const now = new Date()
//     const diffInHours = (now - date) / (1000 * 60 * 60)
//     if (diffInHours < 24) {
//       return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
//     } else {
//       return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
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
//           <p className="text-gray-600">Loading messages...</p>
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
//               <NotificationBell />
//               <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors">Projects</Link>
//               <Link href="/feed" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">
//                 Feed
//               </Link>
//               <Link href="/profile" className="text-gray-700 hover:text-purple-600 transition-colors">Profile</Link>
//               <button onClick={signOut} className="text-gray-700 hover:text-purple-600 transition-colors">Sign Out</button>
//             </div>
//           </div>
//         </div>
//       </nav>

//       {/* Messages Layout */}
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         <div className="bg-white rounded-2xl shadow-xl overflow-hidden" style={{ height: 'calc(100vh - 200px)' }}>
//           <div className="flex h-full">

//             {/* ── LEFT SIDEBAR - conversation list ── */}
//             <div className="w-80 border-r border-gray-200 flex flex-col">
//               <div className="p-4 border-b border-gray-200">
//                 {/* Simple header - NO red badge here anymore */}
//                 <h2 className="text-xl font-bold text-gray-900">Messages</h2>
//                 <p className="text-sm text-gray-600 mt-0.5">
//                   {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
//                 </p>
//               </div>

//               <div className="flex-1 overflow-y-auto">
//                 {conversations.length === 0 ? (
//                   <div className="p-8 text-center text-gray-500">
//                     <div className="text-4xl mb-2">💬</div>
//                     <p className="text-sm">No conversations yet</p>
//                     <p className="text-xs mt-2">Accept project interests to start messaging</p>
//                   </div>
//                 ) : (
//                   conversations.map((conv) => (
//                     <button
//                       key={conv.id}
//                       onClick={() => setSelectedUser(conv)}
//                       className={`w-full p-4 border-b border-gray-200 hover:bg-purple-50 transition-colors text-left ${
//                         selectedUser?.id === conv.id ? 'bg-purple-50' : ''
//                       }`}
//                     >
//                       <div className="flex items-center gap-3">

//                         {/* Avatar - photo if uploaded, else initial letter */}
//                         <div className="relative flex-shrink-0">
//                           {conv.avatar_url ? (
//                             <img
//                               src={conv.avatar_url}
//                               alt={conv.name}
//                               className="w-12 h-12 rounded-full object-cover border-2 border-purple-200"
//                             />
//                           ) : (
//                             <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
//                               <span className="text-xl font-bold text-white">{conv.name?.charAt(0) || 'U'}</span>
//                             </div>
//                           )}
//                         </div>

//                         <div className="flex-1 min-w-0">
//                           <div className="flex items-center justify-between">
//                             {/* Name row - green dot shows if there are unread messages from this person */}
//                             <div className="flex items-center gap-1.5">
//                               <p className={`font-medium truncate ${
//                                 conv.unreadCount > 0 && selectedUser?.id !== conv.id
//                                   ? 'text-gray-900 font-semibold'  // bold if unread
//                                   : 'text-gray-700'
//                               }`}>
//                                 {conv.name}
//                               </p>
//                               {/* Green dot - only shows when chat is NOT open AND there are unread messages */}
//                               {conv.unreadCount > 0 && selectedUser?.id !== conv.id && (
//                                 <span className="w-2.5 h-2.5 bg-green-500 rounded-full flex-shrink-0" />
//                               )}
//                             </div>

//                             {/* Time of last message */}
//                             {conv.lastMessageTime && (
//                               <span className="text-xs text-gray-400 flex-shrink-0 ml-1">
//                                 {formatTime(conv.lastMessageTime)}
//                               </span>
//                             )}
//                           </div>

//                           {/* Last message preview - bold if unread */}
//                           <p className={`text-sm truncate ${
//                             conv.unreadCount > 0 && selectedUser?.id !== conv.id
//                               ? 'text-gray-800 font-medium'
//                               : 'text-gray-500'
//                           }`}>
//                             {conv.lastMessage}
//                           </p>
//                         </div>
//                       </div>
//                     </button>
//                   ))
//                 )}
//               </div>
//             </div>

//             {/* ── RIGHT PANEL - actual chat ── */}
//             {selectedUser ? (
//               <div className="flex-1 flex flex-col">

//                 {/* Chat header - shows who you are talking to */}
//                 <div className="p-4 border-b border-gray-200 bg-white">
//                   <div className="flex items-center gap-3">
//                     {selectedUser.avatar_url ? (
//                       <img
//                         src={selectedUser.avatar_url}
//                         alt={selectedUser.name}
//                         className="w-10 h-10 rounded-full object-cover border-2 border-purple-200"
//                       />
//                     ) : (
//                       <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
//                         <span className="text-lg font-bold text-white">{selectedUser.name?.charAt(0) || 'U'}</span>
//                       </div>
//                     )}
//                     <div>
//                       <p className="font-medium text-gray-900">{selectedUser.name}</p>
//                       <p className="text-xs text-gray-600">{selectedUser.college}</p>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Messages area */}
//                 <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
//                   {messages.length === 0 ? (
//                     <div className="flex items-center justify-center h-full text-gray-500">
//                       <div className="text-center">
//                         <div className="text-4xl mb-2">👋</div>
//                         <p>No messages yet. Start the conversation!</p>
//                       </div>
//                     </div>
//                   ) : (
//                     messages.map((message) => (
//                       <div
//                         key={message.id}
//                         className={`flex ${message.sender_id === user.id ? 'justify-end' : 'justify-start'}`}
//                       >
//                         <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
//                           message.sender_id === user.id
//                             ? 'bg-purple-600 text-white'         // my messages - purple right side
//                             : 'bg-white text-gray-900 border border-gray-200'  // their messages - white left side
//                         }`}>
//                           <p className="text-sm break-words">{message.message}</p>
//                           <div className="flex items-center justify-end gap-1 mt-1">
//                             <p className={`text-xs ${message.sender_id === user.id ? 'text-purple-200' : 'text-gray-500'}`}>
//                               {formatTime(message.created_at)}
//                             </p>
//                             {/* Single tick = sent, double tick = read by receiver */}
//                             {message.sender_id === user.id && (
//                               <span className={`text-xs ${message.read_at ? 'text-blue-300' : 'text-purple-300'}`}>
//                                 {message.read_at ? '✓✓' : '✓'}
//                               </span>
//                             )}
//                           </div>
//                         </div>
//                       </div>
//                     ))
//                   )}
//                   <div ref={messagesEndRef} />
//                 </div>

//                 {/* Message input box */}
//                 <form onSubmit={sendMessage} className="p-4 border-t border-gray-200 bg-white">
//                   <div className="flex gap-2">
//                     <input
//                       type="text"
//                       value={newMessage}
//                       onChange={(e) => setNewMessage(e.target.value)}
//                       placeholder="Type a message..."
//                       className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 bg-white placeholder-gray-400"
//                       disabled={sending}
//                     />
//                     <button
//                       type="submit"
//                       disabled={sending || !newMessage.trim()}
//                       className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//                     >
//                       {sending ? (
//                         <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
//                           <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                           <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                         </svg>
//                       ) : (
//                         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
//                         </svg>
//                       )}
//                     </button>
//                   </div>
//                 </form>

//               </div>
//             ) : (
//               // No conversation selected yet
//               <div className="flex-1 flex items-center justify-center text-gray-500 bg-gray-50">
//                 <div className="text-center">
//                   <div className="text-6xl mb-4">💬</div>
//                   <p className="text-lg">Select a conversation to start messaging</p>
//                 </div>
//               </div>
//             )}

//           </div>
//         </div>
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

export default function MessagesPage() {
  const router = useRouter()
  const messagesEndRef = useRef(null)
  const userRef = useRef(null)
  const selectedUserRef = useRef(null)

  const [user, setUser] = useState(null)
  const [conversations, setConversations] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [openMenuId, setOpenMenuId] = useState(null)
  const [editingMessageId, setEditingMessageId] = useState(null)
  const [editingText, setEditingText] = useState('')
  const [editLoading, setEditLoading] = useState(false)

  useEffect(() => { selectedUserRef.current = selectedUser }, [selectedUser])
  useEffect(() => { userRef.current = user }, [user])

  useEffect(() => {
    initPage()
  }, [])

  async function initPage() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth'); return }
    setUser(user)
    userRef.current = user
    await fetchConversations(user.id)
  }

  useEffect(() => {
    if (!selectedUser?.id) return
    loadMessages(selectedUser.id)
    markAsRead(selectedUser.id)
    const cleanup = subscribeToMessages(selectedUser.id)
    return cleanup
  }, [selectedUser?.id])

  useEffect(() => { scrollToBottom() }, [messages])

  async function loadMessages(otherUserId) {
    try {
      const uid = userRef.current?.id
      if (!uid) return
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${uid},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${uid})`)
        .order('created_at', { ascending: true })
      if (error) throw error
      setMessages(data || [])
    } catch {
      toast.error('Failed to load messages')
    }
  }

  async function markAsRead(otherUserId) {
    const uid = userRef.current?.id
    if (!uid) return
    await supabase
      .from('messages')
      .update({ read_at: new Date().toISOString() })
      .eq('receiver_id', uid)
      .eq('sender_id', otherUserId)
      .is('read_at', null)
    fetchConversations(uid)
  }

  // ── REALTIME SUBSCRIPTION ─────────────────────────────────────────────────
  // Listens for INSERT (new messages) and UPDATE (edits/deletes from other user)
  // For the SENDER: local state is the source of truth — we update it directly
  // For the RECEIVER: they get updates here via realtime
  function subscribeToMessages(otherUserId) {
    const uid = userRef.current?.id
    if (!uid) return () => {}

    const channel = supabase
      .channel(`chat-${otherUserId}-${Date.now()}`)

      // New message from the other user
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const currentUid = userRef.current?.id
        if (!currentUid) return
        const msg = payload.new
        // Only handle messages in this conversation
        if (
          (msg.sender_id === otherUserId && msg.receiver_id === currentUid) ||
          (msg.sender_id === currentUid && msg.receiver_id === otherUserId)
        ) {
          setMessages(prev => {
            if (prev.find(m => m.id === msg.id)) return prev
            return [...prev, msg]
          })
          if (msg.sender_id === otherUserId) markAsRead(otherUserId)
          fetchConversations(currentUid)
        }
      })

      // Edit or delete from the OTHER user
      // (our own edits/deletes update local state directly, so we skip them here)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages' }, (payload) => {
        const currentUid = userRef.current?.id
        if (!currentUid) return
        const msg = payload.new
        // Only apply if this update was made by the OTHER person (not us)
        // Our own updates already applied to local state in handleDelete/saveEdit
        if (msg.sender_id === otherUserId) {
          setMessages(prev => prev.map(m => m.id === msg.id ? msg : m))
          fetchConversations(currentUid)
        }
      })

      .subscribe()

    return () => supabase.removeChannel(channel)
  }

  async function fetchConversations(uid) {
    try {
      const userId = uid || userRef.current?.id
      if (!userId) return

      const { data: myProjects } = await supabase
        .from('projects').select('id').eq('creator_id', userId)
      const myProjectIds = myProjects?.map(p => p.id) || []

      const { data: acceptedInterests } = await supabase
        .from('interests')
        .select(`user_id, profiles:user_id (id, name, email, college, avatar_url)`)
        .in('project_id', myProjectIds.length > 0 ? myProjectIds : ['00000000-0000-0000-0000-000000000000'])
        .eq('status', 'accepted')

      const { data: myAcceptedInterests } = await supabase
        .from('interests')
        .select(`project_id, projects!inner (creator_id, profiles:creator_id (id, name, email, college, avatar_url))`)
        .eq('user_id', userId)
        .eq('status', 'accepted')

      const usersMap = new Map()
      acceptedInterests?.forEach(i => {
        if (i.profiles && i.user_id !== userId) usersMap.set(i.profiles.id, i.profiles)
      })
      myAcceptedInterests?.forEach(i => {
        if (i.projects?.profiles && i.projects.creator_id !== userId)
          usersMap.set(i.projects.profiles.id, i.projects.profiles)
      })

      const uniqueUsers = Array.from(usersMap.values())
      const withMeta = await Promise.all(uniqueUsers.map(async (otherUser) => {
        const { data: lastMsg } = await supabase
          .from('messages').select('*')
          .or(`and(sender_id.eq.${userId},receiver_id.eq.${otherUser.id}),and(sender_id.eq.${otherUser.id},receiver_id.eq.${userId})`)
          .is('deleted_at', null)
          .order('created_at', { ascending: false })
          .limit(1).single()

        const { count: unread } = await supabase
          .from('messages').select('id', { count: 'exact', head: true })
          .eq('receiver_id', userId)
          .eq('sender_id', otherUser.id)
          .is('read_at', null).is('deleted_at', null)

        return {
          ...otherUser,
          lastMessage: lastMsg?.edited_content || lastMsg?.message || 'No messages yet',
          lastMessageTime: lastMsg?.created_at || null,
          unreadCount: unread || 0,
        }
      }))

      withMeta.sort((a, b) => {
        if (!a.lastMessageTime) return 1
        if (!b.lastMessageTime) return -1
        return new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
      })

      setConversations(withMeta)
      if (withMeta.length > 0 && !selectedUserRef.current) {
        setSelectedUser(withMeta[0])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function sendMessage(e) {
    e.preventDefault()
    const uid = userRef.current?.id
    if (!newMessage.trim() || !selectedUser || !uid) return
    setSending(true)
    try {
      const { error } = await supabase.from('messages').insert({
        sender_id: uid, receiver_id: selectedUser.id, message: newMessage.trim()
      })
      if (error) throw error
      setNewMessage('')
    } catch { toast.error('Failed to send message') }
    finally { setSending(false) }
  }

  // ── DELETE ────────────────────────────────────────────────────────────────
  async function handleDeleteMessage(messageId) {
    setOpenMenuId(null)
    if (!confirm('Delete this message?')) return
    const uid = userRef.current?.id

    // 1. Update local state FIRST — instant UI feedback
    const deletedAt = new Date().toISOString()
    setMessages(prev => prev.map(m =>
      m.id === messageId ? { ...m, deleted_at: deletedAt } : m
    ))

    try {
      // 2. Then save to database
      const { error } = await supabase
        .from('messages')
        .update({ deleted_at: deletedAt })
        .eq('id', messageId)
        .eq('sender_id', uid)
      if (error) throw error

      fetchConversations(uid)
      toast.success('Message deleted')
    } catch {
      // If DB fails, revert the local state
      setMessages(prev => prev.map(m =>
        m.id === messageId ? { ...m, deleted_at: null } : m
      ))
      toast.error('Failed to delete message')
    }
  }

  // ── EDIT ──────────────────────────────────────────────────────────────────
  function startEditing(message) {
    setOpenMenuId(null)
    setEditingMessageId(message.id)
    setEditingText(message.edited_content || message.message)
  }

  async function saveEdit(messageId) {
    if (!editingText.trim()) { toast.error('Message cannot be empty'); return }
    const uid = userRef.current?.id
    const newContent = editingText.trim()
    const editedAt = new Date().toISOString()

    // 1. Update local state FIRST — instant UI feedback, no waiting
    setMessages(prev => prev.map(m =>
      m.id === messageId
        ? { ...m, edited_content: newContent, edited_at: editedAt }
        : m
    ))
    // Clear editing state immediately so user sees result right away
    setEditingMessageId(null)
    setEditingText('')

    setEditLoading(true)
    try {
      // 2. Then save to database
      const { error } = await supabase
        .from('messages')
        .update({ edited_content: newContent, edited_at: editedAt })
        .eq('id', messageId)
        .eq('sender_id', uid)
      if (error) throw error

      fetchConversations(uid)
      toast.success('Message updated')
    } catch {
      // If DB fails, revert
      setMessages(prev => prev.map(m =>
        m.id === messageId
          ? { ...m, edited_content: null, edited_at: null }
          : m
      ))
      toast.error('Failed to update message')
    } finally {
      setEditLoading(false)
    }
  }

  function cancelEdit() {
    setEditingMessageId(null)
    setEditingText('')
  }

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  function formatTime(timestamp) {
    const date = new Date(timestamp)
    const diffInHours = (new Date() - date) / (1000 * 60 * 60)
    if (diffInHours < 24) return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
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
          <p className="text-gray-600">Loading messages...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <Toaster position="top-center" />

      {openMenuId && (
        <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />
      )}

      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/projects" className="flex items-center gap-2">
              <span className="text-2xl">✨</span>
              <h1 className="text-2xl font-bold text-purple-600">Social</h1>
            </Link>
            <div className="flex items-center gap-4">
              <NotificationBell />
              <Link href="/projects" className="text-gray-700 hover:text-purple-600 transition-colors">Projects</Link>
              <Link href="/feed" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">Feed</Link>
              <Link href="/profile" className="text-gray-700 hover:text-purple-600 transition-colors">Profile</Link>
              <button onClick={signOut} className="text-gray-700 hover:text-purple-600 transition-colors">Sign Out</button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden" style={{ height: 'calc(100vh - 200px)' }}>
          <div className="flex h-full">

            {/* Sidebar */}
            <div className="w-80 border-r border-gray-200 flex flex-col">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Messages</h2>
                <p className="text-sm text-gray-600 mt-0.5">
                  {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex-1 overflow-y-auto">
                {conversations.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <div className="text-4xl mb-2">💬</div>
                    <p className="text-sm">No conversations yet</p>
                    <p className="text-xs mt-2">Accept project interests to start messaging</p>
                  </div>
                ) : conversations.map((conv) => (
                  <button key={conv.id} onClick={() => setSelectedUser(conv)}
                    className={`w-full p-4 border-b border-gray-200 hover:bg-purple-50 transition-colors text-left ${
                      selectedUser?.id === conv.id ? 'bg-purple-50' : ''
                    }`}>
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        {conv.avatar_url ? (
                          <img src={conv.avatar_url} alt={conv.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-purple-200" />
                        ) : (
                          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-xl font-bold text-white">{conv.name?.charAt(0) || 'U'}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <p className={`font-medium truncate ${
                              conv.unreadCount > 0 && selectedUser?.id !== conv.id ? 'text-gray-900 font-semibold' : 'text-gray-700'
                            }`}>{conv.name}</p>
                            {conv.unreadCount > 0 && selectedUser?.id !== conv.id && (
                              <span className="w-2.5 h-2.5 bg-green-500 rounded-full flex-shrink-0" />
                            )}
                          </div>
                          {conv.lastMessageTime && (
                            <span className="text-xs text-gray-400 flex-shrink-0 ml-1">
                              {formatTime(conv.lastMessageTime)}
                            </span>
                          )}
                        </div>
                        <p className={`text-sm truncate ${
                          conv.unreadCount > 0 && selectedUser?.id !== conv.id ? 'text-gray-800 font-medium' : 'text-gray-500'
                        }`}>{conv.lastMessage}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Chat */}
            {selectedUser ? (
              <div className="flex-1 flex flex-col">
                <div className="p-4 border-b border-gray-200 bg-white">
                  <div className="flex items-center gap-3">
                    {selectedUser.avatar_url ? (
                      <img src={selectedUser.avatar_url} alt={selectedUser.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-purple-200" />
                    ) : (
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-lg font-bold text-white">{selectedUser.name?.charAt(0) || 'U'}</span>
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{selectedUser.name}</p>
                      <p className="text-xs text-gray-600">{selectedUser.college}</p>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50">
                  {messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      <div className="text-center">
                        <div className="text-4xl mb-2">👋</div>
                        <p>No messages yet. Start the conversation!</p>
                      </div>
                    </div>
                  ) : messages.map((message) => {
                    const isMyMessage = message.sender_id === user?.id
                    const isDeleted = !!message.deleted_at
                    const isEditing = editingMessageId === message.id

                    return (
                      <div key={message.id}
                        className={`flex items-end gap-2 ${isMyMessage ? 'justify-end' : 'justify-start'}`}>

                        {isMyMessage && !isDeleted && !isEditing && (
                          <div className="relative self-center" style={{ zIndex: openMenuId === message.id ? 20 : 1 }}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                e.preventDefault()
                                setOpenMenuId(prev => prev === message.id ? null : message.id)
                              }}
                              className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                              </svg>
                            </button>

                            {openMenuId === message.id && (
                              <div className="absolute bottom-9 right-0 bg-white border border-gray-200 rounded-xl shadow-xl py-1 w-36" style={{ zIndex: 30 }}>
                                <button onClick={() => startEditing(message)}
                                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                                  <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                  Edit
                                </button>
                                <div className="border-t border-gray-100 my-1" />
                                <button onClick={() => handleDeleteMessage(message.id)}
                                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="max-w-xs lg:max-w-md">
                          {isDeleted ? (
                            <div className={`px-4 py-2.5 rounded-2xl border ${
                              isMyMessage ? 'border-purple-200 bg-purple-50' : 'border-gray-200 bg-gray-100'
                            }`}>
                              <p className="text-sm text-gray-400 italic flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                </svg>
                                This message was deleted
                              </p>
                            </div>
                          ) : isEditing ? (
                            <div className="bg-white border-2 border-purple-400 rounded-2xl p-3 shadow-sm min-w-48">
                              <textarea
                                value={editingText}
                                onChange={(e) => setEditingText(e.target.value)}
                                rows={2} autoFocus
                                className="w-full text-sm text-gray-900 resize-none focus:outline-none bg-transparent"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveEdit(message.id) }
                                  if (e.key === 'Escape') cancelEdit()
                                }}
                              />
                              <div className="flex gap-2 mt-2">
                                <button onClick={() => saveEdit(message.id)} disabled={editLoading}
                                  className="px-3 py-1 bg-purple-600 text-white text-xs rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors">
                                  {editLoading ? 'Saving...' : 'Save'}
                                </button>
                                <button onClick={cancelEdit}
                                  className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-lg font-medium hover:bg-gray-200 transition-colors">
                                  Cancel
                                </button>
                              </div>
                              <p className="text-xs text-gray-400 mt-1.5">Enter to save · Esc to cancel</p>
                            </div>
                          ) : (
                            <div className={`px-4 py-2.5 rounded-2xl ${
                              isMyMessage ? 'bg-purple-600 text-white' : 'bg-white text-gray-900 border border-gray-200'
                            }`}>
                              <p className="text-sm break-words">{message.edited_content || message.message}</p>
                              <div className="flex items-center justify-end gap-1 mt-1">
                                <p className={`text-xs ${isMyMessage ? 'text-purple-200' : 'text-gray-400'}`}>
                                  {formatTime(message.created_at)}
                                </p>
                                {message.edited_at && (
                                  <span className={`text-xs ${isMyMessage ? 'text-purple-300' : 'text-gray-400'}`}>
                                    · edited
                                  </span>
                                )}
                                {isMyMessage && (
                                  <span className={`text-xs ${message.read_at ? 'text-blue-300' : 'text-purple-300'}`}>
                                    {message.read_at ? '✓✓' : '✓'}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={sendMessage} className="p-4 border-t border-gray-200 bg-white">
                  <div className="flex gap-2">
                    <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..." disabled={sending}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 bg-white placeholder-gray-400" />
                    <button type="submit" disabled={sending || !newMessage.trim()}
                      className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      {sending ? (
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500 bg-gray-50">
                <div className="text-center">
                  <div className="text-6xl mb-4">💬</div>
                  <p className="text-lg">Select a conversation to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}