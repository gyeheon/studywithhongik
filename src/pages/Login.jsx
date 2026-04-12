import React, { useState } from 'react';
import { Rocket } from 'lucide-react';

export default function Login({ onLogin }) {
  const departments = [
    '소프트웨어융합학과', '전자전기융합공학과', '나노반도체공학과', '건축공학부',
    'AI기계융합공학과', '조선해양모빌리티공학과', '바이오화학융합공학과',
    '게임소프트웨어전공', '상경학부', '광고홍보학부', '디자인컨버전스학부',
    '영상·애니메이션학부', '게임그래픽디자인전공'
  ];

  const [nickname, setNickname] = useState('');
  const [department, setDepartment] = useState(departments[0]);
  const [statusMsg, setStatusMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nickname.trim()) return;

    onLogin({
      nickname: nickname.trim(),
      department,
      statusMsg: statusMsg.trim(),
      id: Date.now().toString(), // fake unique ID
      timestamp: Date.now()
    });
  };

  return (
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
          <Rocket size={48} color="#88d3ce" />
        </div>
        <h1 style={{ color: 'white', marginBottom: '0.5rem' }}>Study in Space 🚀</h1>
        <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '2rem' }}>홍익대학교 온라인 독서실에 입장합니다</p>

        <form onSubmit={handleSubmit}>
          <div style={{ textAlign: 'left' }}>
            <label style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.9rem' }}>닉네임</label>
            <input
              type="text"
              className="space-input"
              placeholder="우주비행사"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              required
              maxLength={10}
            />
          </div>

          <div style={{ textAlign: 'left' }}>
            <label style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.9rem' }}>소속</label>
            <select
              className="space-input"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              style={{ color: 'white' }}
            >
              {departments.map(d => (
                <option key={d} value={d} style={{ color: 'black' }}>{d}</option>
              ))}
            </select>
          </div>

          <div style={{ textAlign: 'left' }}>
            <label style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.9rem' }}>상태 메시지 (선택)</label>
            <input
              type="text"
              className="space-input"
              placeholder="예: 과제 폭발 중... 🤯"
              value={statusMsg}
              onChange={(e) => setStatusMsg(e.target.value)}
              maxLength={20}
            />
          </div>

          <button type="submit" className="space-button" style={{ marginTop: '1rem' }}>
            우주 독서실 입장하기
          </button>
        </form>
      </div>
    </div>
  );
}
