// Eye Care Reminder - Main Script

class EyeCareReminder {
    constructor() {
        this.timeLeftElement = document.getElementById('time-left');
        this.timerLabelElement = document.getElementById('timer-label');
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.todayCountElement = document.getElementById('today-count');
        this.weekCountElement = document.getElementById('week-count');
        this.settingsPanel = document.getElementById('settings-panel');
        this.openSettingsBtn = document.getElementById('open-settings');
        this.saveSettingsBtn = document.getElementById('save-settings');
        this.workIntervalInput = document.getElementById('work-interval');
        this.breakIntervalInput = document.getElementById('break-interval');
        this.soundEnabledCheckbox = document.getElementById('sound-enabled');
        this.vibrationEnabledCheckbox = document.getElementById('vibration-enabled');
        this.reminderModal = document.getElementById('reminder-modal');
        this.breakCountdownElement = document.getElementById('break-countdown');
        this.breakCompleteBtn = document.getElementById('break-complete-btn');
        
        // State
        this.state = {
            workInterval: 20 * 60, // seconds (20 minutes)
            breakInterval: 20, // seconds
            timeLeft: 20 * 60,
            isRunning: false,
            isBreakTime: false,
            todayCount: 0,
            weekCount: 0,
            timerId: null,
            breakTimerId: null,
            soundEnabled: true,
            vibrationEnabled: true
        };
        
        // Load saved settings
        this.loadSettings();
        this.updateDisplay();
        this.bindEvents();
        
        // Check for notification permission
        this.checkNotificationPermission();
    }
    
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startTimer());
        this.pauseBtn.addEventListener('click', () => this.pauseTimer());
        this.resetBtn.addEventListener('click', () => this.resetTimer());
        this.openSettingsBtn.addEventListener('click', () => this.openSettings());
        this.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
        this.breakCompleteBtn.addEventListener('click', () => this.completeBreak());
    }
    
    checkNotificationPermission() {
        if (Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }
    
    startTimer() {
        if (this.state.isRunning) return;
        
        this.state.isRunning = true;
        this.state.isBreakTime = false;
        this.updateButtonStates();
        this.timerLabelElement.textContent = '次のリマインダーまで';
        
        this.state.timerId = setInterval(() => {
            this.state.timeLeft--;
            this.updateDisplay();
            
            if (this.state.timeLeft <= 0) {
                this.startBreak();
            }
        }, 1000);
    }
    
    pauseTimer() {
        if (!this.state.isRunning) return;
        
        this.state.isRunning = false;
        clearInterval(this.state.timerId);
        this.state.timerId = null;
        this.updateButtonStates();
        this.timerLabelElement.textContent = '一時停止中';
    }
    
    resetTimer() {
        this.pauseTimer();
        this.loadSettings(); // Reload settings from storage
        this.state.timeLeft = this.state.workInterval;
        this.state.isBreakTime = false;
        this.updateDisplay();
        this.updateButtonStates();
        this.timerLabelElement.textContent = '次のリマインダーまで';
    }
    
    startBreak() {
        this.pauseTimer();
        this.state.isBreakTime = true;
        this.state.timeLeft = this.state.breakInterval;
        this.timerLabelElement.textContent = '休憩時間';
        this.updateDisplay();
        this.updateButtonStates();
        
        // Show reminder modal
        this.showReminderModal();
        
        // Play notification sound if enabled
        if (this.state.soundEnabled) {
            this.playNotificationSound();
        }
        
        // Vibrate if enabled and supported
        if (this.state.vibrationEnabled && navigator.vibrate) {
            navigator.vibrate([200, 100, 200]); // Vibrate pattern
        }
        
        // Start break countdown
        this.startBreakCountdown();
    }
    
    showReminderModal() {
        this.reminderModal.style.display = 'flex';
        this.breakCountdownElement.textContent = this.state.breakInterval;
    }
    
    startBreakCountdown() {
        clearInterval(this.state.breakTimerId);
        this.state.breakTimerId = setInterval(() => {
            this.state.breakInterval--;
            this.breakCountdownElement.textContent = this.state.breakInterval;
            
            if (this.state.breakInterval <= 0) {
                clearInterval(this.state.breakTimerId);
                this.state.breakTimerId = null;
            }
        }, 1000);
    }
    
    completeBreak() {
        this.reminderModal.style.display = 'none';
        this.state.isBreakTime = false;
        
        // Increment counters
        this.state.todayCount++;
        this.state.weekCount++;
        this.saveCounts();
        
        // Reset for next work interval
        this.state.timeLeft = this.state.workInterval;
        this.updateDisplay();
        
        // Auto-start next interval after a brief pause
        setTimeout(() => {
            this.startTimer();
        }, 2000);
    }
    
    playNotificationSound() {
        // Simple beep using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800; // Hz
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.5);
            
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (e) {
            console.warn('Could not play sound:', e);
            // Fallback to system beep if available
            try {
                new Audio('data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YU9vT18=').play();
            } catch (fallbackError) {
                console.warn('Fallback sound also failed:', fallbackError);
            }
        }
    }
    
    updateDisplay() {
        // Update timer display
        const minutes = Math.floor(this.state.timeLeft / 60);
        const seconds = this.state.timeLeft % 60;
        this.timeLeftElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Update stats
        this.todayCountElement.textContent = this.state.todayCount;
        this.weekCountElement.textContent = this.state.weekCount;
    }
    
    updateButtonStates() {
        if (this.state.isRunning) {
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            this.resetBtn.disabled = false;
        } else {
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            this.resetBtn.disabled = !this.state.isBreakTime && this.state.timeLeft !== this.state.workInterval;
        }
    }
    
    openSettings() {
        this.settingsPanel.classList.remove('hidden');
        // Populate current values
        this.workIntervalInput.value = this.state.workInterval / 60;
        this.breakIntervalInput.value = this.state.breakInterval;
        this.soundEnabledCheckbox.checked = this.state.soundEnabled;
        this.vibrationEnabledCheckbox.checked = this.state.vibrationEnabled;
    }
    
    saveSettings() {
        const workMinutes = parseInt(this.workIntervalInput.value);
        const breakSeconds = parseInt(this.breakIntervalInput.value);
        
        if (isNaN(workMinutes) || workMinutes < 1 || workMinutes > 60) {
            alert('作業間隔は1-60分の範囲で入力してください');
            return;
        }
        
        if (isNaN(breakSeconds) || breakSeconds < 5 || breakSeconds > 120) {
            alert('休憩時間は5-120秒の範囲で入力してください');
            return;
        }
        
        this.state.workInterval = workMinutes * 60;
        this.state.breakInterval = breakSeconds;
        this.state.soundEnabled = this.soundEnabledCheckbox.checked;
        this.state.vibrationEnabled = this.vibrationEnabledCheckbox.checked;
        
        // Save to localStorage
        localStorage.setItem('eyeCareReminderSettings', JSON.stringify({
            workInterval: this.state.workInterval,
            breakInterval: this.state.breakInterval,
            soundEnabled: this.state.soundEnabled,
            vibrationEnabled: this.state.vibrationEnabled
        }));
        
        // Reset timer if not running
        if (!this.state.isRunning && !this.state.isBreakTime) {
            this.state.timeLeft = this.state.workInterval;
            this.updateDisplay();
        }
        
        this.settingsPanel.classList.add('hidden');
        alert('設定を保存しました');
    }
    
    loadSettings() {
        const savedSettings = localStorage.getItem('eyeCareReminderSettings');
        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);
                this.state.workInterval = settings.workInterval || 20 * 60;
                this.state.breakInterval = settings.breakInterval || 20;
                this.state.soundEnabled = settings.soundEnabled !== undefined ? settings.soundEnabled : true;
                this.state.vibrationEnabled = settings.vibrationEnabled !== undefined ? settings.vibrationEnabled : true;
            } catch (e) {
                console.warn('Failed to load settings:', e);
                // Use defaults
                this.state.workInterval = 20 * 60;
                this.state.breakInterval = 20;
                this.state.soundEnabled = true;
                this.state.vibrationEnabled = true;
            }
        } else {
            // Default values
            this.state.workInterval = 20 * 60;
            this.state.breakInterval = 20;
            this.state.soundEnabled = true;
            this.state.vibrationEnabled = true;
        }
        
        this.state.timeLeft = this.state.workInterval;
    }
    
    saveCounts() {
        const today = new Date().toDateString();
        const lastDate = localStorage.getItem('eyeCareReminderLastDate');
        const todayCount = parseInt(localStorage.getItem('eyeCareReminderTodayCount')) || 0;
        const weekCount = parseInt(localStorage.getItem('eyeCareReminderWeekCount')) || 0;
        
        // Reset daily count if it's a new day
        if (lastDate !== today) {
            localStorage.setItem('eyeCareReminderTodayCount', '1');
        } else {
            localStorage.setItem('eyeCareReminderTodayCount', (todayCount + 1).toString());
        }
        
        // Update weekly count (simple implementation - in reality would need more complex logic)
        localStorage.setItem('eyeCareReminderWeekCount', (weekCount + 1).toString());
        localStorage.setItem('eyeCareReminderLastDate', today);
        
        this.state.todayCount = parseInt(localStorage.getItem('eyeCareReminderTodayCount')) || 0;
        this.state.weekCount = parseInt(localStorage.getItem('eyeCareReminderWeekCount')) || 0;
    }
}

// Initialize app when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    window.eyeCareReminder = new EyeCareReminder();
});