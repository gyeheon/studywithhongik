import React, { useState, useEffect } from 'react';
import { focusManager } from '../utils/focusManager';
import { LogOut, Info, ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.PROD ? window.location.origin : 'http://localhost:3000';
const APP_VERSION = '1.0.0'; // Should match package.json


export default function SpaceRoom({ user, onLogout, onUpdateUser }) {
  const [status, setStatus] = useState(focusManager.getStatus());
  const [timePassed, setTimePassed] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [socket, setSocket] = useState(null);
  const [users, setUsers] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [chatLog, setChatLog] = useState([]); // 채팅 로그
  const [needsUpdate, setNeedsUpdate] = useState(false);
  const [myStatusMsg, setMyStatusMsg] = useState(user.statusMsg || '');
  const [announcement, setAnnouncement] = useState('');
  const [titleClicks, setTitleClicks] = useState(0);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPwInput, setAdminPwInput] = useState('');
  const [adminMessage, setAdminMessage] = useState('');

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
        department: user.department,
        statusMsg: user.statusMsg,
        version: APP_VERSION
      });
    });

    newSocket.on('versionMismatch', () => {
      setNeedsUpdate(true);
    });

    newSocket.on('users', (updatedUsers) => {
      setUsers(updatedUsers);
    });

    newSocket.on('chat', ({ nickname, message, timestamp }) => {
      setChatLog(prev => [
        ...prev.slice(-19), // 최대 20개 유지
        { nickname, message, timestamp, id: timestamp + Math.random() }
      ]);
    });

    newSocket.on('announcement', (text) => {
      setAnnouncement(text);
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
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTitleClick = () => {
    setTitleClicks(prev => {
      const next = prev + 1;
      if (next >= 5) { setShowAdminPanel(true); return 0; }
      return next;
    });
  };

  const handleAdminAuth = (e) => {
    e.preventDefault();
    if (socket) {
      socket.emit('adminAuth', adminPwInput, (ok) => {
        if (ok) { setIsAdmin(true); setAdminPwInput(''); }
        else { alert('비밀번호가 틀렸습니다!'); }
      });
    }
  };

  const handleAnnounce = (e) => {
    e.preventDefault();
    if (socket && adminMessage.trim()) {
      socket.emit('announce', adminMessage);
      setAdminMessage('');
    }
  };

  // We are part of the 'users' list returned by server, so we don't need to manually render "My Avatar"
  // However, we want to maybe highlight which bubble is ours.
  // We identify ourselves based on the globally unique `user.id`
  const myUserId = user.id;

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>

      {/* Global Announcement Banner */}
      {announcement && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, zIndex: 50,
          background: 'linear-gradient(135deg, rgba(110,69,226,0.9), rgba(136,211,206,0.9))',
          backdropFilter: 'blur(8px)', padding: '10px 50px 10px 20px',
          color: 'white', fontSize: '0.9rem', fontWeight: '600', textAlign: 'center',
          boxShadow: '0 2px 20px rgba(136,211,206,0.4)'
        }}>
          📢 {announcement}
          <button onClick={() => setAnnouncement('')} style={{
            position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
            background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1rem'
          }}>✕</button>
        </div>
      )}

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
            <span onClick={handleTitleClick} style={{ cursor: 'default', userSelect: 'none' }}>내 우주선</span>
          </h2>
          <button onClick={onLogout} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer' }} title="퇴장하기">
            <LogOut size={20} />
          </button>
        </div>
      <form onSubmit={handleSendMessage} style={{ display: 'none' }}>
        {/* Hidden form for potential expansion */}
      </form>

      <div style={{ marginTop: '1rem', color: 'rgba(255,255,255,0.9)' }}>
        <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{user.nickname}</div>
        <div style={{ color: '#88d3ce', fontSize: '0.85rem', marginTop: '4px' }}>{user.department}</div>
        
        {/* Editable Status Message in Panel */}
        <div style={{ marginTop: '12px' }}>
          <input
            type="text"
            className="space-input"
            value={myStatusMsg}
            onChange={(e) => {
              const val = e.target.value;
              setMyStatusMsg(val);
              if (socket) socket.emit('updateStatusMsg', val);
              if (onUpdateUser) onUpdateUser({ statusMsg: val });
            }}
            placeholder="상태 메시지를 입력하세요"
            style={{ margin: 0, padding: '6px 10px', fontSize: '0.75rem', height: '28px', background: 'rgba(255,255,255,0.05)' }}
            maxLength={20}
          />
        </div>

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
            {u.statusMsg && (
              <div style={{
                fontSize: '0.65rem',
                color: 'rgba(255,255,255,0.6)',
                marginTop: '1px',
                maxWidth: '100px',
                textAlign: 'center',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {u.statusMsg}
              </div>
            )}
          </div>
        );
      })}

      {/* Chat Log - Bottom Left */}
      {chatLog.length > 0 && (
        <div style={{
          position: 'absolute', bottom: '20px', left: '20px',
          zIndex: 10, display: 'flex', flexDirection: 'column', gap: '4px',
          maxWidth: '280px', pointerEvents: 'none'
        }}>
          {chatLog.map((entry, i) => {
            const age = chatLog.length - 1 - i;
            const opacity = Math.max(0.2, 0.85 - age * 0.06);
            return (
              <div key={entry.id} style={{
                fontSize: '0.78rem', color: 'white',
                opacity,
                textShadow: '0 1px 4px rgba(0,0,0,0.8)',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                transition: 'opacity 0.5s'
              }}>
                <span style={{ color: '#88d3ce', fontWeight: 'bold' }}>{entry.nickname}</span>
                <span style={{ color: 'rgba(255,255,255,0.6)' }}>: </span>
                {entry.message}
              </div>
            );
          })}
        </div>
      )}

      {/* Admin Panel Modal */}
      {showAdminPanel && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100dvh',
          background: 'rgba(0,0,0,0.75)', zIndex: 200,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="glass-panel" style={{ width: '90%', maxWidth: '380px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, color: 'white' }}>🛸 관리자 패널</h3>
              <button onClick={() => { setShowAdminPanel(false); setAdminPwInput(''); }}
                style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
            </div>

            {!isAdmin ? (
              <form onSubmit={handleAdminAuth}>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', marginTop: 0 }}>관리자 비밀번호를 입력하세요.</p>
                <input
                  type="password"
                  value={adminPwInput}
                  onChange={e => setAdminPwInput(e.target.value)}
                  placeholder="비밀번호"
                  className="space-input"
                  autoFocus
                />
                <button type="submit" className="space-button">인증</button>
              </form>
            ) : (
              <div>
                <p style={{ color: '#88d3ce', fontSize: '0.9rem', marginTop: 0 }}>✅ 관리자 인증 완료</p>
                <form onSubmit={handleAnnounce}>
                  <label style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem' }}>전체 공지 (100자 이내)</label>
                  <input
                    type="text"
                    value={adminMessage}
                    onChange={e => setAdminMessage(e.target.value)}
                    placeholder="모든 유저에게 표시됩니다"
                    className="space-input"
                    maxLength={100}
                    autoFocus
                  />
                  <button type="submit" className="space-button">공지 전송</button>
                </form>
                <button
                  onClick={() => { socket.emit('announce', ''); setAnnouncement(''); }}
                  style={{ marginTop: '8px', width: '100%', padding: '8px', background: 'transparent',
                    border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px',
                    color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '0.85rem' }}
                >공지 지우기</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Version Mismatch Overlay */}
      {needsUpdate && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100dvh',
          background: 'rgba(0,0,0,0.95)', zIndex: 1000, display: 'flex',
          flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          color: 'white', textAlign: 'center', padding: '20px'
        }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '20px' }}>🚀</h1>
          <h2>새로운 우주선이 도착했습니다!</h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '30px' }}>
            함게 공부 중인 학우들과의 원활한 통신을 위해<br/>
            최신 버전으로 업데이트가 필요합니다.
          </p>
          <button 
            onClick={() => window.location.reload()} 
            className="space-button"
            style={{ width: 'auto', padding: '12px 30px' }}
          >
            지금 업데이트 (새로고침)
          </button>
        </div>
      )}

    </div>
  );
}
