class FocusManager {
  constructor() {
    this.status = 'focused'; 
    this.listeners = new Set();
    this.distractedTimeout = null;
    
    // Config: 포커스를 잃은 후 딴짓 상태로 변경되기까지의 시간 (1초로 단축하여 즉각 피드백)
    this.DISTRACTED_TIME = 1000; 
  }

  start() {
    if (typeof window === 'undefined') return;

    // Remove old listeners to be perfectly safe
    this.stop();
    
    document.addEventListener('visibilitychange', this.handleVisibility);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('focus', this.handleFocus);

    // 최초 상태 강제 포커싱
    this.triggerFocused();
  }

  stop() {
    if (typeof window === 'undefined') return;
    
    document.removeEventListener('visibilitychange', this.handleVisibility);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('focus', this.handleFocus);

    clearTimeout(this.distractedTimeout);
  }

  handleVisibility = () => {
    if (document.visibilityState === 'hidden') {
      clearTimeout(this.distractedTimeout);
      this.setStatus('distracted');
    } else {
      this.triggerFocused();
    }
  }

  handleBlur = () => {
    this.triggerDistracted();
  }

  handleFocus = () => {
    this.triggerFocused();
  }

  triggerDistracted = () => {
    // 딴짓 상태로 변경 예약
    if (this.distractedTimeout || this.status === 'distracted') return;
    
    this.distractedTimeout = setTimeout(() => {
      this.setStatus('distracted');
    }, this.DISTRACTED_TIME);
  }

  triggerFocused = () => {
    // 복귀 시 예약된 딴짓 취소 및 포커스 상태로 변경
    clearTimeout(this.distractedTimeout);
    this.distractedTimeout = null;
    this.setStatus('focused');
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
