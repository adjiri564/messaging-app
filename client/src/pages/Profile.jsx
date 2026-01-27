import React, { useState, useContext, useEffect } from 'react'
import api from '../api'
import { AuthContext } from '../AuthContext'

export default function Profile(){
  const { user, refresh, updateLocalUser } = useContext(AuthContext)
  const [displayName, setDisplayName] = useState(user?.displayName || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [status, setStatus] = useState(null)
  const [fileError, setFileError] = useState(null)

  useEffect(()=>{
    setDisplayName(user?.displayName || '')
    setBio(user?.bio || '')
  }, [user])

  const save = async (e) => {
    e.preventDefault()
    setStatus('saving')
    try{
      const res = await api.patch(`/api/users/${user.id}`, { displayName, bio })
      // if avatar selected, upload
      if (avatarFile && !fileError){
        const fd = new FormData()
        fd.append('avatar', avatarFile)
        await api.post(`/api/users/${user.id}/avatar`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      }
      const refreshed = await refresh()
      if (refreshed) updateLocalUser(refreshed)
      setStatus('saved')
    }catch(err){
      console.error(err)
      setStatus('error')
    }
  }

  const onFileChange = (e) => {
    setFileError(null)
    const f = e.target.files?.[0] || null
    if (!f) {
      setAvatarFile(null)
      if (avatarPreview) { URL.revokeObjectURL(avatarPreview); setAvatarPreview(null) }
      return
    }
    // validate type
    if (!f.type.startsWith('image/')){
      setFileError('File must be an image')
      return
    }
    // validate size (max 2MB)
    const max = 2 * 1024 * 1024
    if (f.size > max){
      setFileError('Image must be under 2MB')
      return
    }
    // create preview
    const url = URL.createObjectURL(f)
    if (avatarPreview) URL.revokeObjectURL(avatarPreview)
    setAvatarPreview(url)
    setAvatarFile(f)
  }

  useEffect(()=>{
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview)
    }
  }, [avatarPreview])

  return (
    <div className="auth-page">
      <form className="card" onSubmit={save} encType="multipart/form-data">
        <h2>Profile</h2>
        {user?.avatarUrl && <img src={user.avatarUrl.startsWith('/')? user.avatarUrl : user.avatarUrl} alt="avatar" style={{width:80,height:80,borderRadius:40,marginBottom:8}} />}
        <input placeholder="Display name" value={displayName} onChange={e=>setDisplayName(e.target.value)} />
        <textarea placeholder="Bio" value={bio} onChange={e=>setBio(e.target.value)} />
        <label style={{fontSize:13,color:'#374151'}}>Avatar image</label>
        <input type="file" accept="image/*" onChange={e=>setAvatarFile(e.target.files?.[0]||null)} />
        <button type="submit">Save</button>
        {status==='saving' && <div className="muted">Saving...</div>}
        {status==='saved' && <div className="muted">Saved.</div>}
        {status==='error' && <div className="error">Failed to save</div>}
      </form>
    </div>
  )
}
