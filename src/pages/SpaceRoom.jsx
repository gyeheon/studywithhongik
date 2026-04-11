import React, { useState, useEffect } from 'react';
import { focusManager } from '../utils/focusManager';
import { LogOut, Info, ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.PROD ? window.location.origin : 'http://localhost:3000';

export default function SpaceRoom({ user, onLogout }) {
  const [status, setStatus] = useState(focusManager.getStatus());
  const [timePassed, setTimePassed] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [socket, setSocket] = useState(null);
  const [users, setUsers] = useState([]);
  const [messageText, setMessageText] = useState('');

  const activeCount = users.filter(u => u.status === 'focused').length;

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (messageText.trim() && socket) {
      socket.emit('sendMessage', messageText);
      setMessageText('');
    }
  };

  // Socket connection & listeners
  useEffect(() => {
    const newSocket = io(SERVER_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      // Send our initial user data to server
      newSocket.emit('join', {
        id: user.id,
        nickname: user.nickname,
        department: user.department
      });
    });

    newSocket.on('users', (updatedUsers) => {
      setUsers(updatedUsers);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  // Status and Timer effect
  useEffect(() => {
    const unsubscribe = focusManager.subscribe((newStatus) => {
      setStatus(newStatus);
      // Emit status changes to server
      if (socket) {
        socket.emit('updateStatus', newStatus);
      }
    });

    const timerId = setInterval(() => {
      // **Timer pause logic: Only increment if status is 'focused'**
      if (focusManager.getStatus() === 'focused') {
        setTimePassed(prev => prev + 1);
      }
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(timerId);
    };
  }, [socket]); // depend on socket to re-bind when socket changes

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // We are part of the 'users' list returned by server, so we don't need to manually render "My Avatar"
  // However, we want to maybe highlight which bubble is ours.
  // We identify ourselves based on the globally unique `user.id`
  const myUserId = user.id;

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>

      {/* Panel Toggle Button (When Closed) */}
      {!isPanelOpen && (
        <button
          onClick={() => setIsPanelOpen(true)}
          className="glass-panel"
          style={{
            position: 'absolute', top: '20px', left: '20px',
            padding: '10px 14px', zIndex: 10, cursor: 'pointer',
            border: '1px solid rgba(255, 255, 255, 0.1)', color: 'white',
            display: 'flex', alignItems: 'center', gap: '8px'
          }}
        >
          <ChevronRight size={20} /> <span style={{ fontSize: '0.9rem' }}>내 우주선 열기</span>
        </button>
      )}

      {/* Header / Config Panel */}
      <div className="glass-panel" style={{
        position: 'absolute', top: '20px', left: '20px',
        padding: '1.5rem', width: '300px', maxWidth: 'calc(100vw - 40px)', zIndex: 10,
        opacity: isPanelOpen ? 1 : 0,
        pointerEvents: isPanelOpen ? 'auto' : 'none',
        transform: isPanelOpen ? 'translateX(0)' : 'translateX(-50px)',
        transition: 'all 0.3s ease'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button onClick={() => setIsPanelOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', padding: 0, display: 'flex' }} title="패널 숨기기">
              <ChevronLeft size={20} />
            </button>
            내 우주선
          </h2>
          <button onClick={onLogout} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer' }} title="퇴장하기">
            <LogOut size={20} />
          </button>
        </div>
        <div style={{ marginTop: '1rem', color: 'rgba(255,255,255,0.9)' }}>
          <div style={{ fontSize: '1.1rem' }}>{user.nickname}</div>
          <div style={{ color: '#88d3ce', fontSize: '0.85rem', marginTop: '4px' }}>{user.department}</div>
          <div style={{ marginTop: '12px', fontSize: '2rem', fontWeight: 'bold', color: 'white', letterSpacing: '2px' }}>
            {formatTime(timePassed)}
          </div>
          <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              padding: '4px 12px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold',
              background: status === 'focused' ? 'rgba(100, 255, 100, 0.2)' :
                status === 'idle' ? 'rgba(150, 150, 150, 0.2)' : 'rgba(255, 100, 100, 0.2)',
              color: status === 'focused' ? '#64ff64' :
                status === 'idle' ? '#b4b4b4' : '#ff6464',
              boxShadow: status === 'focused' ? '0 0 10px rgba(100, 255, 100, 0.3)' : 'none'
            }}>
              {status === 'focused' ? '🔥 집중 중' :
                status === 'idle' ? '💤 자리 비움' : '⚠️ 딴짓 중'}
            </span>
          </div>

          <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '0.9rem', marginBottom: '8px', color: '#88d3ce', fontWeight: 'bold' }}>
              🔥 {activeCount}명이 함께 공부 중
            </div>
            <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '8px', alignItems: 'stretch' }}>
              <input 
                type="text" 
                value={messageText}
                onChange={e => setMessageText(e.target.value)}
                maxLength={30}
                placeholder="간단한 외침 (30자)"
                className="space-input"
                style={{ margin: 0, padding: '0 10px', fontSize: '0.8rem', height: '32px' }}
              />
              <button 
                type="submit" 
                className="space-button" 
                style={{ 
                  margin: 0, 
                  width: '36px', 
                  height: '32px', 
                  padding: 0, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  opacity: messageText.trim() ? 1 : 0.5
                }}
                disabled={!messageText.trim()}
              >
                <Send size={14} style={{ marginLeft: '-2px' }} />
              </button>
            </form>
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', bottom: '20px', right: '20px', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '8px', zIndex: 10 }}>
        <Info size={16} /> 접속자 수: {users.length}명
      </div>

      {/* Render All Connected Users */}
      {users.map(u => {
        const isMe = u.id === myUserId;
        // Make 'my bubble' slightly larger visually
        const bubbleSize = isMe ? '70px' : '50px';
        const fontSize = isMe ? '32px' : '24px';

        // Ensure my own avatar's status visual matches local immediate state (optional but snappy),
        // or just rely entirely on server broadcast. Here we rely on server's status for other users, 
        // and local immediate 'status' state for ourselves to reduce latency jitter.
        const displayStatus = isMe ? status : u.status;

        return (
          <div key={u.id} className={`floating-avatar status-${displayStatus}`} style={{
            left: `${u.x}%`,
            top: `${u.y}%`,
            animation: `float ${u.duration}s ease-in-out infinite alternate ${u.delay}s`,
            zIndex: isMe ? 5 : 1
          }}>
            {u.message && (
              <div className="speech-bubble">
                {u.message}
              </div>
            )}
            <div className="department-badge">{u.department} {isMe ? '(ME)' : ''}</div>
            <div className="avatar-bubble" style={{ width: bubbleSize, height: bubbleSize, fontSize: fontSize }}>
              {u.nickname.charAt(0)}
            </div>
            <div className="avatar-label" style={{ fontWeight: isMe ? 'bold' : 'normal' }}>
              {u.nickname}
            </div>
          </div>
        );
      })}

      {/* Warning Overlay when distracted */}
      {status === 'distracted' && (
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(255, 0, 0, 0.1)', pointerEvents: 'none', zIndex: 1,
          animation: 'pulse-glow 2s infinite alternate'
        }}></div>
      )}
    </div>
  );
}
