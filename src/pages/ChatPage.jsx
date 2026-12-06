import { useEffect, useState } from 'react'
import { addNotification } from '../Services/notifications'
import { useLanguage } from '../LanguageContext'
import './ChatPage.css'
import ErrorMessage from '../components/ErrorMessage'
import SkeletonLoader from '../components/SkeletonLoader'

const suggestions = [
  'هل يجوز رفع الإيجار؟',
  'ما مدة الإخطار؟',
  'متى يرد التأمين؟',
]
const englishSuggestions = [
  'Can the rent be increased?',
  'What is the notice period?',
  'When is the deposit returned?',
]
const englishChatLabels = {
  'محادثة جديدة': 'New chat',
  'محادثتي السابقة': 'Previous chat',
  'هل يجوز رفع الإيجار؟': 'Can the rent be increased?',
  'ما مدة الإخطار؟': 'What is the notice period?',
  'متى يرد التأمين؟': 'When is the deposit returned?',
  'قانون الإيجارات': 'Egyptian rental law',
  'مادة 18': 'Article 18',
}

const STORAGE_KEY = 'legallens_chat_conversations'
const CURRENT_CHAT_KEY = 'legallens_current_chat'

const welcomeMessage = {
  id: 1,
  role: 'bot',
  text: 'أهلاً! اسألني عن أي بند في عقدك أو عن القوانين المصرية.',
}

function createConversation(isEnglish = false) {
  const id = Date.now()

  return {
    id,
    title: isEnglish ? 'New chat' : 'محادثة جديدة',
    pinned: false,
    messages: [{ ...welcomeMessage, text: isEnglish ? 'Hello! Ask me about a clause in your contract or Egyptian law.' : welcomeMessage.text, id: id + 1 }],
  }
}

function loadConversations(isEnglish = false) {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved) {
      const conversations = JSON.parse(saved)

      if (Array.isArray(conversations) && conversations.length > 0) {
        return conversations.map((conversation) => ({
          ...conversation,
          pinned: Boolean(conversation.pinned),
        }))
      }
    }

    const oldMessages = localStorage.getItem('legallens_chat_messages')

    if (oldMessages) {
      const messages = JSON.parse(oldMessages)

      if (Array.isArray(messages) && messages.length > 0) {
        return [
          {
            id: Date.now(),
            title: 'محادثتي السابقة',
            pinned: false,
            messages,
          },
        ]
      }
    }
  } catch {
    // نبدأ بمحادثة جديدة إذا تعذرت قراءة المحادثات المحفوظة
  }

  return [createConversation(isEnglish)]
}

function ChatPage() {
  const { language } = useLanguage()
  const en = language === 'en'
  const visibleSuggestions = en ? englishSuggestions : suggestions
  const [conversations, setConversations] = useState(() => loadConversations(en))
  const [currentId, setCurrentId] = useState(() => {
    return Number(localStorage.getItem(CURRENT_CHAT_KEY)) || null
  })
  const [openMenuId, setOpenMenuId] = useState(null)
  const [editingConversationId, setEditingConversationId] = useState(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const currentConversation =
    conversations.find((conversation) => conversation.id === currentId) ??
    conversations[0]

  function displayMessageText(message) {
    if (!en) return message.text
    if (englishChatLabels[message.text]) return englishChatLabels[message.text]
    if (message.text === welcomeMessage.text) return 'Hello! Ask me about a clause in your contract or Egyptian law.'
    if (message.text === 'هذا رد تجريبي. سيظهر هنا الجواب الحقيقي بعد ربط الـ AI.') return 'This is a sample response. The full answer will appear when the AI service is connected.'
    return message.text
  }

  function displayConversationTitle(title) {
    return en ? englishChatLabels[title] || title : title
  }

  function displaySource(source) {
    if (!en) return `${source.title} - ${source.article}`
    return `${englishChatLabels[source.title] || source.title} - ${englishChatLabels[source.article] || source.article}`
  }

  useEffect(() => {
    if (!currentConversation) return

    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
    localStorage.setItem(CURRENT_CHAT_KEY, String(currentConversation.id))

    if (currentId !== currentConversation.id) {
      setCurrentId(currentConversation.id)
    }
  }, [conversations, currentConversation, currentId])

  function startNewConversation() {
    const conversation = createConversation(en)

    setConversations((prev) => [conversation, ...prev])
    setCurrentId(conversation.id)
    setInput('')
    setError(null)
    setReplyTo(null)
    setOpenMenuId(null)
    setEditingConversationId(null)

    addNotification(en ? 'A new assistant chat was created.' : 'تم إنشاء محادثة جديدة مع المساعد الذكي.')
  }

  function startRenameConversation(conversation) {
    setEditingConversationId(conversation.id)
    setEditingTitle(conversation.title)
    setOpenMenuId(null)
  }

  function saveConversationName(id) {
    const newTitle = editingTitle.trim()
    if (!newTitle) {
      setError(en ? 'Enter a chat name before saving.' : 'اكتبي اسمًا للمحادثة قبل الحفظ.')
      return
    }

    setConversations((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, title: newTitle } : item,
      ),
    )

    setEditingConversationId(null)
    setEditingTitle('')
    setError(null)
    addNotification(en ? 'Chat name updated.' : 'تم تعديل اسم المحادثة.')
  }

  function cancelRenameConversation() {
    setEditingConversationId(null)
    setEditingTitle('')
  }

  function deleteConversation(id) {
    const confirmed = window.confirm(en ? 'Delete this chat?' : 'هل تريدين حذف هذه المحادثة؟')
    if (!confirmed) return

    const remaining = conversations.filter((item) => item.id !== id)

    if (remaining.length === 0) {
      const newConversation = createConversation(en)
      setConversations([newConversation])
      setCurrentId(newConversation.id)
    } else {
      setConversations(remaining)

      if (currentId === id) {
        setCurrentId(remaining[0].id)
      }
    }

    if (currentId === id) {
      setInput('')
      setError(null)
      setReplyTo(null)
    }

    if (editingConversationId === id) {
      cancelRenameConversation()
    }

    addNotification(en ? 'Chat deleted.' : 'تم حذف المحادثة.')
  }

  function togglePinConversation(id) {
    const conversation = conversations.find((item) => item.id === id)
    if (!conversation) return

    const willPin = !conversation.pinned

    setConversations((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, pinned: willPin } : item,
      ),
    )

    addNotification(
      willPin ? (en ? 'Chat pinned.' : 'تم تثبيت المحادثة.') : (en ? 'Chat unpinned.' : 'تم إلغاء تثبيت المحادثة.'),
    )
  }

  async function sendMessage(text) {
    const question = text.trim()

    if (!question || loading || !currentConversation) return

    const conversationId = currentConversation.id

    const userMessage = {
      id: Date.now(),
      role: 'user',
      text: question,
      replyTo: replyTo
        ? {
            role: replyTo.role,
            text: replyTo.text,
          }
        : null,
    }

    setConversations((prev) =>
      prev.map((conversation) => {
        if (conversation.id !== conversationId) return conversation

        const isFirstQuestion = !conversation.messages.some(
          (message) => message.role === 'user',
        )

        return {
          ...conversation,
          title: isFirstQuestion ? question.slice(0, 32) : conversation.title,
          messages: [...conversation.messages, userMessage],
        }
      }),
    )

    setInput('')
    setReplyTo(null)
    setError(null)
    setLoading(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const data = {
        answer: en ? 'This is a sample response. The full answer will appear when the AI service is connected.' : 'هذا رد تجريبي. سيظهر هنا الجواب الحقيقي بعد ربط الـ AI.',
        sources: [{ title: en ? 'Egyptian rental law' : 'قانون الإيجارات', article: en ? 'Article 18' : 'مادة 18' }],
      }

      setConversations((prev) =>
        prev.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: [
                  ...conversation.messages,
                  {
                    id: Date.now() + 1,
                    role: 'bot',
                    text: data.answer,
                    sources: data.sources,
                  },
                ],
              }
            : conversation,
        ),
      )

      addNotification(en ? 'Your question was sent to the assistant.' : 'تم إرسال سؤالك إلى المساعد الذكي.')
    } catch {
      setError(en ? 'Could not get an answer. Please try again.' : 'تعذر الحصول على إجابة، حاول مرة أخرى')
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage(input)
  }

  const sortedConversations = [...conversations].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)),
  )

  return (
    <div className="chat-layout" dir={en ? 'ltr' : 'rtl'}>
      <aside className="chat-sidebar">
        <button
          className="new-chat-button"
          type="button"
          onClick={startNewConversation}
        >
          {en ? '+ New chat' : '+ محادثة جديدة'}
        </button>

        <h3>{en ? 'Recent chats' : 'المحادثات السابقة'}</h3>

        <div className="conversation-list">
          {sortedConversations.map((conversation) => (
            <div className="conversation-row" key={conversation.id}>
              {editingConversationId === conversation.id ? (
                <div className="conversation-edit-row">
                  <input
                    autoFocus
                    value={editingTitle}
                    onChange={(event) => setEditingTitle(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        saveConversationName(conversation.id)
                      }

                      if (event.key === 'Escape') {
                        cancelRenameConversation()
                      }
                    }}
                    aria-label={en ? 'New chat name' : 'اسم المحادثة الجديد'}
                  />

                  <button
                    type="button"
                    onClick={() => saveConversationName(conversation.id)}
                  >
                    {en ? 'Save' : 'حفظ'}
                  </button>

                  <button
                    type="button"
                    onClick={cancelRenameConversation}
                  >
                    {en ? 'Cancel' : 'إلغاء'}
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    className={`conversation-item ${
                      conversation.id === currentConversation?.id
                        ? 'active'
                        : ''
                    }`}
                    onClick={() => {
                      setCurrentId(conversation.id)
                      setError(null)
                      setReplyTo(null)
                      setOpenMenuId(null)
                    }}
                    title={displayConversationTitle(conversation.title)}
                  >
                    {conversation.pinned && <span>📌 </span>}
                    {displayConversationTitle(conversation.title)}
                  </button>

                  <div className="conversation-menu-wrapper">
                    <button
                      type="button"
                      className="conversation-menu-button"
                      onClick={() =>
                        setOpenMenuId(
                          openMenuId === conversation.id
                            ? null
                            : conversation.id,
                        )
                      }
                      aria-label={en ? 'Chat options' : 'خيارات المحادثة'}
                      title={en ? 'Options' : 'خيارات'}
                    >
                      ⋮
                    </button>

                    {openMenuId === conversation.id && (
                      <div className="conversation-menu">
                        <button
                          type="button"
                          onClick={() => startRenameConversation(conversation)}
                        >
                          {en ? 'Rename' : 'تعديل الاسم'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            togglePinConversation(conversation.id)
                            setOpenMenuId(null)
                          }}
                        >
                          {conversation.pinned
                            ? (en ? 'Unpin chat' : 'إلغاء التثبيت')
                            : (en ? 'Pin chat' : 'تثبيت المحادثة')}
                        </button>

                        <button
                          type="button"
                          className="delete-menu-item"
                          onClick={() => {
                            setOpenMenuId(null)
                            deleteConversation(conversation.id)
                          }}
                        >
                          {en ? 'Delete chat' : 'حذف المحادثة'}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </aside>

      <section className="chat-page">
        <h2 className="chat-title">{en ? 'AI assistant' : 'المساعد الذكي'}</h2>

        <div className="chat-messages">
          {currentConversation?.messages.map((msg) => (
            <div
              key={msg.id}
              className={`message-row message-row-${msg.role}`}
            >
              <div className={`bubble bubble-${msg.role}`}>
                {msg.replyTo && (
                  <div className="message-reply-reference">
                    {en ? 'Reply to: ' : 'رد على: '}{displayMessageText(msg.replyTo)}
                  </div>
                )}

                <p>{displayMessageText(msg)}</p>

                {msg.sources?.length > 0 && (
                  <div className="bubble-sources">
                    {en ? 'Sources: ' : 'المصادر: '}
                    {msg.sources
                      .map(displaySource)
                      .join(en ? ', ' : '، ')}
                  </div>
                )}
              </div>

              <button
                type="button"
                className="message-reply-button"
                onClick={() => setReplyTo(msg)}
                aria-label={en ? 'Reply to message' : 'الرد على الرسالة'}
                title={en ? 'Reply' : 'رد'}
              >
                ↩
              </button>
            </div>
          ))}

          {loading && (
            <SkeletonLoader
              variant="response"
              rows={1}
              label={en ? 'Preparing a response' : 'جارٍ تجهيز الرد'}
            />
          )}

          {error && (
            <ErrorMessage
              message={error}
              retryLabel={en ? 'Try again' : 'إعادة المحاولة'}
              onRetry={() => setError(null)}
            />
          )}
        </div>

        <div className="chat-suggestions">
          <span>{en ? 'Suggested questions:' : 'أسئلة مقترحة:'}</span>

          {visibleSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => sendMessage(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>

        <form className="chat-input-row" onSubmit={handleSubmit}>
          {replyTo && (
            <div className="reply-preview">
              <span>{en ? 'Reply to: ' : 'الرد على: '}{displayMessageText(replyTo)}</span>

              <button type="button" onClick={() => setReplyTo(null)}>
                {en ? 'Cancel' : 'إلغاء'}
              </button>
            </div>
          )}

          <div className="chat-input-controls">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={en ? 'Type your question here' : 'اكتب سؤالك هنا'}
            />

            <button type="submit" className="chat-send" disabled={loading}>
              {en ? 'Send' : 'إرسال'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default ChatPage
