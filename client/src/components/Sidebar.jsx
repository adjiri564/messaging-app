import React, { useEffect, useState, useContext } from 'react'
import api from '../api'
import { AuthContext } from '../AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Sidebar({ onSelect, selected }){
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const [convos, setConvos] = useState([])
  const [users, setUsers] = useState([])
  const [q, setQ] = useState('')
  const [friends, setFriends] = useState([])
  const [adding, setAdding] = useState({})

  const goProfile = () => navigate('/profile')

  const load = async () => {
    try{
      const res = await api.get('/api/messages/conversations')
      const data = res.data
      if (Array.isArray(data)) {
        setConvos(data)
      } else {
        console.error('Unexpected conversations response:', data)
        setConvos([])
      }
    }catch(e){
      console.error('Failed to load conversations', e)
      setConvos([])
    }
  }

  const loadFriends = async () => {
    try{
      const res = await api.get('/api/friends')
      setFriends(Array.isArray(res.data) ? res.data : [])
    }catch(e){ console.error('failed to load friends', e); setFriends([]) }
  }

  const addFriend = async (u) => {
    if (!u) return
    setAdding(prev=>({...prev,[u.id]:true}))
    try{
      await api.post('/api/friends', { friendId: u.id })
      await loadFriends()
    }catch(e){
      console.error('failed to add friend', e)
    }finally{
      setAdding(prev=>{ const c={...prev}; delete c[u.id]; return c })
    }
  }

  useEffect(()=>{ load() }, [])

  useEffect(()=>{ loadFriends() }, [])

  const search = async () => {
    try{
      const res = await api.get('/api/users?q=' + encodeURIComponent(q))
      setUsers(Array.isArray(res.data) ? res.data : [])
    }catch(e){ console.error(e) }
  }

  const resolveAvatar = (avatarUrl) => {
    if (!avatarUrl) return null
    // if it's an absolute url, return as-is
    if (/^https?:\/\//.test(avatarUrl)) return avatarUrl
    // otherwise prefix with api base
    const base = api.defaults.baseURL || ''
    return base.replace(/\/$/, '') + avatarUrl
  }

  return (
    <div className="sidebar">
      <div style={{display:'flex',alignItems:'center',gap:10,padding:8,marginBottom:8}}>
        <div style={{flex:1,display:'flex',alignItems:'center',gap:10}}>
          {user?.avatarUrl ? (
            <div className="avatar"><img src={resolveAvatar(user.avatarUrl)} alt="avatar" /></div>
          ) : (
            <div className="avatar">{user?.displayName?.[0] || user?.username?.[0]}</div>
          )}
          <div style={{fontWeight:600}}>{user?.displayName || user?.username}</div>
        </div>
        <button onClick={goProfile} style={{padding:'6px 8px',borderRadius:6}}>Profile</button>
      </div>
      <div className="search">
        <input placeholder="Search users" value={q} onChange={e=>setQ(e.target.value)} />
        <button onClick={search}>Search</button>
      </div>

      <div className="section">
        <h4>Conversations</h4>
        {convos.length===0 && <div className="muted">No conversations</div>}
        {convos.map((c)=> {
          const avatar = resolveAvatar(c.user.avatarUrl)
          return (
            <div key={c.user.id} className={`item ${selected?.id===c.user.id? 'active':''}`} onClick={()=>onSelect(c.user)}>
              {avatar ? (
                <div className="avatar"><img src={avatar} alt="avatar"/></div>
              ) : (
                <div className="avatar">{c.user.displayName?.[0] || c.user.username[0]}</div>
              )}
              <div className="meta">
                <div className="name">{c.user.displayName || c.user.username}</div>
                <div className="preview">{c.lastMessage.text || (c.lastMessage.attachmentUrl? 'Image' : '')}</div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="section">
        <h4>Friends</h4>
        {friends.length===0 && <div className="muted">No friends</div>}
        {friends.map(f => {
          const avatar = resolveAvatar(f.avatarUrl)
          const online = f.lastSeen && (new Date() - new Date(f.lastSeen) < 1000 * 60 * 5)
          return (
            <div key={f.id} className={`item ${selected?.id===f.id? 'active':''}`} onClick={()=>onSelect(f)}>
              {avatar ? (
                <div className="avatar"><img src={avatar} alt="avatar"/></div>
              ) : (
                <div className="avatar">{f.displayName?.[0] || f.username[0]}</div>
              )}
              <div className="meta">
                <div className="name">{f.displayName || f.username} {online && <span style={{color:'#10b981',fontSize:12,marginLeft:6}}>●</span>}</div>
                <div className="preview">{f.lastSeen ? `Last seen ${new Date(f.lastSeen).toLocaleString()}` : 'Never seen'}</div>
              </div>
            </div>
          )
        })}

        <h4>Search Results</h4>
        {users.map(u=> {
          const avatar = resolveAvatar(u.avatarUrl)
          const isFriend = friends.some(f => f.id === u.id)
          return (
            <div key={u.id} className={`item ${selected?.id===u.id? 'active':''}`}>
              <div style={{display:'flex',alignItems:'center',gap:10,flex:1,cursor:'pointer'}} onClick={()=>onSelect(u)}>
                {avatar ? (
                  <div className="avatar"><img src={avatar} alt="avatar"/></div>
                ) : (
                  <div className="avatar">{u.displayName?.[0] || u.username[0]}</div>
                )}
                <div className="meta">
                  <div className="name">{u.displayName || u.username}</div>
                </div>
              </div>
              <div>
                {isFriend ? <button disabled style={{opacity:0.6}}>Friend</button> : <button onClick={()=>addFriend(u)} disabled={!!adding[u.id]}>{adding[u.id]? 'Adding...' : 'Add'}</button>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
