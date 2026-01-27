import React, { useState, useEffect, useContext } from 'react'
import Sidebar from '../components/Sidebar'
import ChatWindow from '../components/ChatWindow'
import { AuthContext } from '../AuthContext'

export default function Chat(){
  const { user } = useContext(AuthContext)
  const [selectedUser, setSelectedUser] = useState(null)

  useEffect(()=>{
    // default: none
  }, [])

  return (
    <div className="app-grid">
      <Sidebar onSelect={u=>setSelectedUser(u)} selected={selectedUser} />
      <ChatWindow other={selectedUser} me={user} />
    </div>
  )
}
