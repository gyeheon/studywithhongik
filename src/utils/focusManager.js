class FocusManager {
  constructor() {
    this.status = 'focused'; 
    this.listeners = new Set();
    this.idleTimeout = null;
    
    // 1시간(3600초) 동안 아무 활동이 없으면 자리비움 처리
    // 테스트: 10초 / 실서비스: 3600000
    this.IDLE_TIME = 3600000;

    this._boundHandler = this._resetIdle.bind(this);
  }

  start() {
    if (typeof window === 'undefined') return;
    this.stop();

    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    events.forEach(e => window.addEventListener(e, this._boundHandler, { passive: true }));

    // 최초 시작 시 집중 상태로 초기화
    this._resetIdle();
  }

  stop() {
    if (typeof window === 'undefined') return;
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    events.forEach(e => window.removeEventListener(e, this._boundHandler));
    clearTimeout(this.idleTimeout);
  }

  _resetIdle() {
    // 활동 감지 시 집중 상태로 전환
    clearTimeout(this.idleTimeout);
    this.setStatus('focused');

    // N시간 뒤 자리비움
    this.idleTimeout = setTimeout(() => {
      this.setStatus('idle');
    }, this.IDLE_TIME);
  }

  setStatus(newStatus) {
    if (this.status !== newStatus) {
      this.status = newStatus;
      this.notifyListeners();
    }
  }

  getStatus() {
    return this.status;
  }

  subscribe(callback) {
    this.listeners.add(callback);
    callback(this.status);
    return () => this.listeners.delete(callback);
  }

  notifyListeners() {
    this.listeners.forEach(callback => callback(this.status));
  }
}

export const focusManager = new FocusManager();
