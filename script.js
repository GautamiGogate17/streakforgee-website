// script.js: JavaScript for StreakForge - Validation, Quests, Inferno Streaks, Forge Badges

// Global variables (persistent via localStorage)
let quests = JSON.parse(localStorage.getItem('quests')) || []; // Renamed from 'tasks' to 'quests'
let streak = parseInt(localStorage.getItem('streak')) || 0; // Inferno flames
let badges = JSON.parse(localStorage.getItem('badges')) || []; // Array for badge names
let user = JSON.parse(localStorage.getItem('user')) || null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    if (user) {
        document.getElementById('profileName') && (document.getElementById('profileName').textContent = user.username);
    }
    renderQuests();
    updateInfernoDisplay();
    updateProfile();
    checkReminders(); // Check for any pending echo alerts
});

// Form Validation (Point F: Validates all controls - simplified for essentials)
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;
    
    let isValid = true;
    const requiredInputs = form.querySelectorAll('input[required], select[required]');
    
    requiredInputs.forEach(input => {
        if (!input.value.trim()) {
            input.style.borderColor = '#FF6B35'; // Fiery red for errors
            isValid = false;
            input.focus();
        } else {
            input.style.borderColor = '#ddd';
        }
    });

    // Specific validations
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
        alert('Secret Forges must match! 🔒');
        confirmPassword.style.borderColor = '#FF6B35';
        isValid = false;
    }

    const email = document.getElementById('email');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        alert('Echo Link must be a valid portal! 📧');
        email.style.borderColor = '#FF6B35';
        isValid = false;
    }

    return isValid;
}

// Auth Handling: Ignite Journey (Sign In / Launch Account)
function handleAuth(event) {
    event.preventDefault();
    if (!validateForm('authForm')) return;

    const action = document.getElementById('action').value;
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (action === 'register') {
        // Launch new account
        user = { username, email };
        localStorage.setItem('user', JSON.stringify(user));
        alert(`Welcome, ${username}! Your journey ignites! Redirecting to Quest Forge. 🔥`);
        window.location.href = 'dashboard.html';
    } else {
        // Sign in (simple demo check)
        if (username === 'demo' && password === 'demo') {
            user = { username: 'Demo Warrior' };
            localStorage.setItem('user', JSON.stringify(user));
            alert(`Welcome back, ${user.username}! Inferno awaits. 🔥`);
            window.location.href = 'dashboard.html';
        } else {
            alert('Invalid Secret Forge! Try demo/demo or launch a new account. ⚔️');
        }
    }
}

function switchToLogin() {
    document.getElementById('action').value = 'login';
    document.querySelector('h2').innerHTML = '<u>Ignite Your Journey:</u> <strong>Sign In</strong>';
    document.querySelector('button[type="submit"]').textContent = 'Ignite Journey';
}

// Quest Management: Forge a New Quest
function addQuest(event) {
    event.preventDefault();
    if (!validateForm('taskForm')) return; // Note: form ID is 'taskForm' but handles quests

    const quest = {
        id: Date.now(),
        title: document.getElementById('taskTitle').value.trim(),
        fury: document.getElementById('intensity').value, // breeze/storm/blaze
        doomsday: document.getElementById('deadline').value,
        echoAlert: document.getElementById('reminder').checked,
        conquered: false,
        addedDate: new Date().toISOString()
    };

    quests.push(quest);
    localStorage.setItem('quests', JSON.stringify(quests));
    
    // Vibrant animation: Fade in new row
    renderQuests();
    event.target.reset();
    alert(`Quest forged: "${quest.title}"! Conquer it to fuel your inferno. ⚔️`);
}

// Toggle Quest Conquest (Completed)
function toggleConquer(id) {
    const quest = quests.find(q => q.id === id);
    if (!quest) return;

    quest.conquered = !quest.conquered;
    localStorage.setItem('quests', JSON.stringify(quests));

    if (quest.conquered) {
        // Build streak inferno
        streak++;
        localStorage.setItem('streak', streak);
        
        // Check for badge forging
        if (streak % 5 === 0) {
            const badgeNames = ['Blaze Beginner', 'Storm Sentinel', 'Inferno Master', 'Flame Lord', 'Eternal Ember'];
            const badgeName = badgeNames[(badges.length % badgeNames.length)] || 'Ultimate Forger';
            badges.push({ name: badgeName, earnedAt: new Date().toISOString() });
            localStorage.setItem('badges', JSON.stringify(badges));
            alert(`🔥 Glory Alert! You've forged the "${badgeName}" badge! Claim your triumph. 🏆`);
        }
        
        // Vibrant effect: Animate streak update
        const streakEl = document.getElementById('streakCount');
        if (streakEl) {
            streakEl.style.color = '#FF6B35';
            streakEl.style.transform = 'scale(1.2)';
            setTimeout(() => {
                streakEl.style.transform = 'scale(1)';
                streakEl.style.color = 'inherit';
            }, 500);
        }
    } else {
        // Reset streak if unconquered
        streak = 0;
        localStorage.setItem('streak', streak);
        alert('Streak reset... Rise from the ashes and conquer again! 🔥');
    }

    renderQuests();
    updateInfernoDisplay();
    updateProfile();
}

// Render Quests in Ledger Table
function renderQuests() {
    const tbody = document.getElementById('tasksBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    quests.forEach(quest => {
        const row = tbody.insertRow();
        row.classList.add('fade-in-row'); // For animation
        const furyDisplay = quest.fury.charAt(0).toUpperCase() + quest.fury.slice(1);
        row.innerHTML = `
            <td class="${quest.conquered ? 'completed' : ''} ${quest.fury}">${quest.title}</td>
            <td class="${quest.fury}">${furyDisplay}</td>
            <td>${quest.doomsday}</td>
            <td>${quest.echoAlert ? 'Yes' : 'No'}</td>
            <td>${quest.conquered ? 'Conquered! 🏆' : 'Pending ⚔️'}</td>
            <td>
                <button onclick="toggleConquer(${quest.id})" class="${quest.conquered ? 'reset-btn' : 'conquer-btn'}">
                    ${quest.conquered ? 'Unconquer' : 'Conquer Quest'}
                </button>
            </td>
        `;
    });
}

// Update Streak Inferno Display
function updateInfernoDisplay() {
    const streakEl = document.getElementById('streakCount');
    const badgesEl = document.getElementById('badges');
    if (streakEl) streakEl.textContent = streak;
    if (badgesEl) {
        badgesEl.innerHTML = badges.map(badge => 
            `<span class="badge">${badge.name} 🏆</span>`
        ).join('') || '<p>No badges yet... Forge some flames!</p>';
    }
}

// Update Profile Glory Vault
function updateProfile() {
    document.getElementById('totalTasks') && (document.getElementById('totalTasks').textContent = quests.length);
    document.getElementById('totalBadges') && (document.getElementById('totalBadges').textContent = badges.length);
    const profileBadgesEl = document.getElementById('profileBadges');
    if (profileBadgesEl) {
        profileBadgesEl.innerHTML = badges.map(badge => 
            `<div class="badge">${badge.name} (Earned: ${new Date(badge.earnedAt).toLocaleDateString()}) 🏆</div>`
        ).join('') || '<p>Your vault is empty... Start forging!</p>';
    }
}

// Echo Alerts: Simulate Reminders (Check deadlines)
function checkReminders() {
    quests.forEach(quest => {
        if (quest.echoAlert && !quest.conquered) {
            const doomsday = new Date(quest.doomsday);
            const now = new Date();
            const diffMs = doomsday - now;
            if (diffMs > 0 && diffMs <= 60000) { // 1 min before for demo
                setTimeout(() => {
                    alert(`Echo Alert! ⏰ "${quest.title}" doomsday approaches. Conquer it now! 🔥`);
                }, diffMs - 60000); // Trigger 1 min early
            }
        }
    });
}

// Add CSS for animations (injected dynamically for vibrancy)
const style = document.createElement('style');
style.textContent = `
    .fade-in-row { animation: fadeIn 0.5s ease-in; }
    .completed { text-decoration: line-through; opacity: 0.7; background: rgba(255, 107, 53, 0.1); }
    .conquer-btn { background: linear-gradient(135deg, #50E3C2 0%, #4A90E2 100%); color: white; border: none; padding: 8px 12px; border-radius: 20px; cursor: pointer; }
    .conquer-btn:hover { transform: scale(1.1); }
    .reset-btn { background: #95a5a6; color: white; border: none; padding: 8px 12px; border-radius: 20px; cursor: pointer; }
    .badge { background: linear-gradient(135deg, gold 0%, #FFD700 100%); padding: 10px 15px; margin: 5px; border-radius: 25px; font-weight: bold; color: #2c3e50; box-shadow: 0 4px 10px rgba(0,0,0,0.2); display: inline-block; animation: glow 1s ease-in-out; }
    @keyframes glow { 0%, 100% { box-shadow: 0 0 5px gold; } 50% { box-shadow: 0 0 20px gold; } }
    .breeze { color: #50E3C2; font-weight: bold; }
    .storm { color: #F7931E; font-weight: bold; }
    .blaze { color: #FF6B35; font-weight: bold; }
`;
document.head.appendChild(style);

// Export functions for global access (used in HTML onclick)
window.handleAuth = handleAuth;
window.switchToLogin = switchToLogin;
window.addTask = addQuest; // Alias for form onsubmit
window.toggleConquer = toggleConquer;