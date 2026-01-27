import React, { useEffect, useState, useRef } from 'react'
import api from '../api'

export default function ChatWindow({ other, me }){
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const fileRef = useRef(null)

  useEffect(()=>{
    if (!other) return setMessages([])
    const load = async ()=>{
      try{
        const res = await api.get('/api/messages?userId=' + other.id)
        setMessages(res.data.messages)
      }catch(e){ console.error(e) }
    }
    load()
  }, [other])

  const send = async (e) => {
    e.preventDefault()
    if (!other || (!text.trim() && !file)) return
    const payload = { recipientId: other.id, text }
    // optimistic
    const temp = { id: Date.now(), senderId: me.id, recipientId: other.id, text, createdAt: new Date().toISOString() }
    setMessages(prev => [...prev, temp])
    const prevText = text
    try{
      if (file){
        const fd = new FormData()
        fd.append('recipientId', other.id)
        if (text) fd.append('text', text)
        fd.append('attachment', file)
        const res = await api.post('/api/messages', fd)
        if (res && res.data) setMessages(prev => prev.map(x => x.id === temp.id ? res.data : x))
        setText('')
        // clear file input and preview after successful send
        if (fileRef.current) fileRef.current.value = ''
        if (preview) { URL.revokeObjectURL(preview); setPreview(null) }
        setFile(null)
      } else {
        const res = await api.post('/api/messages', payload)
        if (res && res.data) setMessages(prev => prev.map(x => x.id === temp.id ? res.data : x))
        setText('')
      }
    }catch(e){
      console.error(e)
      // restore text if send failed
      setText(prevText)
    }
  }

  const onFile = (e) => {
    const f = e.target.files?.[0] || null
    if (!f) { setFile(null); if (preview) { URL.revokeObjectURL(preview); setPreview(null) } ; return }
    if (!f.type.startsWith('image/')) return alert('Only images allowed')
    if (f.size > 5*1024*1024) return alert('Image too large (max 5MB)')
    const url = URL.createObjectURL(f)
    if (preview) URL.revokeObjectURL(preview)
    setPreview(url)
    setFile(f)
  }

  if (!other) return (<div className="chat-empty">Select a user to start chatting</div>)

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="avatar">{other.displayName?.[0] || other.username[0]}</div>
        <div className="title">{other.displayName || other.username}</div>
      </div>
      <div className="messages">
        {messages.map(m => (
          <div key={m.id} className={`msg ${m.senderId===me.id? 'out':'in'}`}>
            <div className="bubble">
              {m.text}
              {m.attachmentUrl && (
                <div style={{marginTop:8}}>
                  {(() => {
                    const src = m.attachmentUrl.startsWith('/') ? `${api.defaults.baseURL}${m.attachmentUrl}` : m.attachmentUrl
                    return <img src={src} alt="attachment" style={{maxWidth:240,borderRadius:8}} />
                  })()}
                </div>
              )}
            </div>
            <div className="time">{new Date(m.createdAt).toLocaleTimeString()}</div>
          </div>
        ))}
      </div>
      <form className="composer" onSubmit={send}>
        <input value={text} onChange={e=>setText(e.target.value)} placeholder={`Message ${other.displayName || other.username}`} />
        <input ref={fileRef} type="file" accept="image/*" onChange={onFile} />
        {preview && <img src={preview} alt="preview" style={{height:80,marginRight:8}} />}
        <button type="submit">Send</button>
      </form>
    </div>
  )
}
