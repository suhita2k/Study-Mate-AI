/**
 * StudyMate AI - Main Application JavaScript
 * ==========================================
 */

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';
const USE_API = false; // Set to true when backend is running

// Application State
let currentUser = null;
let tasks = [];
let generatedPlan = [];
let chatMessages = [];
let currentFilter = 'all';

// ==========================================
// Initialization
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    setupEventListeners();
    checkAuth();
    initializeWeeklyChart();
});

// ==========================================
// Storage Functions
// ==========================================

function loadFromStorage() {
    const savedUser = localStorage.getItem('studymate_user');
    const savedTasks = localStorage.getItem('studymate_tasks');
    const savedStreak = localStorage.getItem('studymate_streak');
    
    if (savedUser) currentUser = JSON.parse(savedUser);
    if (savedTasks) tasks = JSON.parse(savedTasks);
}

function saveToStorage() {
    if (currentUser) {
        localStorage.setItem('studymate_user', JSON.stringify(currentUser));
    }
    localStorage.setItem('studymate_tasks', JSON.stringify(tasks));
}

// ==========================================
// Authentication Functions
// ==========================================

function checkAuth() {
    if (currentUser) {
        showMainApp();
    }
}

function showAuth(type) {
    const modal = document.getElementById('auth-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    
    if (type === 'login') {
        document.getElementById('login-form').classList.remove('hidden');
        document.getElementById('register-form').classList.add('hidden');
        document.getElementById('auth-title').textContent = 'Welcome Back';
        document.getElementById('auth-subtitle').textContent = 'Login to continue your study journey';
    } else {
        document.getElementById('login-form').classList.add('hidden');
        document.getElementById('register-form').classList.remove('hidden');
        document.getElementById('auth-title').textContent = 'Create Account';
        document.getElementById('auth-subtitle').textContent = 'Start your smart study journey today';
    }
}

function hideAuth() {
    const modal = document.getElementById('auth-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

async function handleLogin(email, password) {
    if (USE_API) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            if (data.success) {
                currentUser = data.user;
                localStorage.setItem('studymate_token', data.token);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Login error:', error);
            return false;
        }
    } else {
        // Simulated login
        currentUser = {
            id: Date.now(),
            name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
            email: email,
            avatar: email.substring(0, 2).toUpperCase(),
            studyGoal: 4,
            streak: 7
        };
        return true;
    }
}

async function handleRegister(name, email, password) {
    if (USE_API) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await response.json();
            if (data.success) {
                currentUser = data.user;
                localStorage.setItem('studymate_token', data.token);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Register error:', error);
            return false;
        }
    } else {
        // Simulated registration
        currentUser = {
            id: Date.now(),
            name: name,
            email: email,
            avatar: name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2),
            studyGoal: 4,
            streak: 0
        };
        return true;
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('studymate_user');
    localStorage.removeItem('studymate_token');
    document.getElementById('main-app').classList.add('hidden');
    document.getElementById('landing-page').classList.remove('hidden');
    showToast('Logged out successfully');
}

// ==========================================
// Event Listeners Setup
// ==========================================

function setupEventListeners() {
    // Login Form
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        const success = await handleLogin(email, password);
        if (success) {
            saveToStorage();
            hideAuth();
            showMainApp();
            showToast('Welcome back! 👋');
        } else {
            showToast('Login failed. Please try again.');
        }
    });

    // Register Form
    document.getElementById('register-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        
        const success = await handleRegister(name, email, password);
        if (success) {
            saveToStorage();
            hideAuth();
            showMainApp();
            showToast('Account created successfully! 🎉');
        } else {
            showToast('Registration failed. Please try again.');
        }
    });

    // Chat Form
    document.getElementById('chat-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('chat-input');
        if (input.value.trim()) {
            sendMessage(input.value);
            input.value = '';
        }
    });

    // Planner Form
    document.getElementById('planner-form').addEventListener('submit', (e) => {
        e.preventDefault();
        generateStudyPlan();
    });

    // Task Form
    document.getElementById('task-form').addEventListener('submit', (e) => {
        e.preventDefault();
        addTask();
    });

    // Profile Form
    document.getElementById('profile-form').addEventListener('submit', (e) => {
        e.preventDefault();
        updateProfile();
    });

    // Set default dates
    const today = new Date();
    document.getElementById('task-date').valueAsDate = today;
    
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    document.getElementById('deadline-input').valueAsDate = nextWeek;

    // Close sidebar on mobile when clicking outside
    document.addEventListener('click', (e) => {
        const sidebar = document.getElementById('sidebar');
        if (window.innerWidth < 1024 && 
            !sidebar.contains(e.target) && 
            !e.target.closest('[onclick="toggleSidebar()"]')) {
            sidebar.classList.add('-translate-x-full');
        }
    });
}

// ==========================================
// Navigation Functions
// ==========================================

function showMainApp() {
    document.getElementById('landing-page').classList.add('hidden');
    document.getElementById('main-app').classList.remove('hidden');
    
    // Update user info in UI
    document.getElementById('user-name').textContent = currentUser.name;
    document.getElementById('user-avatar').textContent = currentUser.avatar;
    document.getElementById('welcome-name').textContent = currentUser.name.split(' ')[0];
    
    // Update settings form
    document.getElementById('settings-name').value = currentUser.name;
    document.getElementById('settings-email').value = currentUser.email;
    document.getElementById('settings-goal').value = currentUser.studyGoal || 4;
    
    showPage('dashboard');
    updateDashboard();
}

function showPage(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    
    // Show selected page
    const pageElement = document.getElementById(`${page}-page`);
    if (pageElement) {
        pageElement.classList.remove('hidden');
    }
    
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === page) {
            link.classList.add('active');
        }
    });

    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        chat: 'AI Chat Assistant',
        planner: 'Study Planner',
        tasks: 'Task Management',
        reports: 'Reports & Analytics',
        settings: 'Settings'
    };
    document.getElementById('page-title').textContent = titles[page] || 'Dashboard';

    // Page-specific actions
    if (page === 'tasks') renderTasks();
    if (page === 'dashboard') updateDashboard();
    if (page === 'reports') updateReports();

    // Close sidebar on mobile
    if (window.innerWidth < 1024) {
        document.getElementById('sidebar').classList.add('-translate-x-full');
    }
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('-translate-x-full');
}

// ==========================================
// Chat Functions
// ==========================================

function sendMessage(message) {
    addChatMessage(message, 'user');
    showTypingIndicator();
    
    if (USE_API) {
        sendToAI(message);
    } else {
        // Simulated AI response
        setTimeout(() => {
            removeTypingIndicator();
            const response = getAIResponse(message);
            addChatMessage(response, 'ai');
        }, 1500);
    }
}

function sendQuickMessage(message) {
    document.getElementById('chat-input').value = message;
    sendMessage(message);
}

async function sendToAI(message) {
    try {
        const response = await fetch(`${API_BASE_URL}/ai/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('studymate_token')}`
            },
            body: JSON.stringify({ message })
        });
        const data = await response.json();
        removeTypingIndicator();
        addChatMessage(data.response, 'ai');
    } catch (error) {
        removeTypingIndicator();
        addChatMessage('Sorry, I encountered an error. Please try again.', 'ai');
    }
}

function addChatMessage(message, type) {
    const container = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `flex gap-3 slide-in ${type === 'user' ? 'justify-end' : ''}`;
    
    if (type === 'ai') {
        messageDiv.innerHTML = `
            <div class="w-10 h-10 gradient-bg rounded-full flex items-center justify-center text-white flex-shrink-0">
                <i class="fas fa-robot"></i>
            </div>
            <div class="chat-bubble-ai p-4 max-w-[85%]">
                <p class="text-gray-700">${message}</p>
            </div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="chat-bubble-user p-4 max-w-[85%]">
                <p class="text-white">${message}</p>
            </div>
        `;
    }
    
    container.appendChild(messageDiv);
    
    // Scroll to bottom
    const chatContainer = document.getElementById('chat-container');
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function showTypingIndicator() {
    const container = document.getElementById('chat-messages');
    const indicator = document.createElement('div');
    indicator.id = 'typing-indicator';
    indicator.className = 'flex gap-3';
    indicator.innerHTML = `
        <div class="w-10 h-10 gradient-bg rounded-full flex items-center justify-center text-white flex-shrink-0">
            <i class="fas fa-robot"></i>
        </div>
        <div class="chat-bubble-ai p-4">
            <div class="typing-indicator">
                <span></span><span></span><span></span>
            </div>
        </div>
    `;
    container.appendChild(indicator);
    
    const chatContainer = document.getElementById('chat-container');
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
}

function getAIResponse(message) {
    const msg = message.toLowerCase();
    
    if (msg.includes('study plan') || msg.includes('daily plan')) {
        return `📚 <strong>Here's your personalized daily study plan:</strong><br><br>
            <strong>Morning (9:00 - 12:00)</strong><br>
            • 9:00 - 10:30: Math - Focus on problem solving<br>
            • 10:30 - 10:45: ☕ Short break<br>
            • 10:45 - 12:00: Science - Chapter revision<br><br>
            <strong>Afternoon (2:00 - 5:00)</strong><br>
            • 2:00 - 3:30: English - Reading & writing<br>
            • 3:30 - 3:45: 🍎 Snack break<br>
            • 3:45 - 5:00: Practice tests<br><br>
            💡 <em>Tip: Take a 5-min break every 45 mins for better focus!</em>`;
    }
    
    if (msg.includes('exam') || msg.includes('days')) {
        const days = msg.match(/\d+/)?.[0] || '10';
        return `🎯 <strong>Exam Preparation Plan (${days} days)</strong><br><br>
            <strong>Days 1-${Math.floor(days/3)}:</strong> Complete all chapters, make notes<br>
            <strong>Days ${Math.floor(days/3)+1}-${Math.floor(days*2/3)}:</strong> Deep revision, practice problems<br>
            <strong>Days ${Math.floor(days*2/3)+1}-${days}:</strong> Mock tests, weak area focus<br><br>
            📊 Recommended daily hours: 5-6 hours<br>
            🎯 Focus areas: Difficult topics first<br><br>
            <em>Would you like me to add these as tasks? Go to the Study Planner page!</em>`;
    }
    
    if (msg.includes('math') || msg.includes('revise') || msg.includes('mathematics')) {
        return `🔢 <strong>Mathematics Revision Strategy</strong><br><br>
            <strong>Step 1:</strong> Review formulas and concepts (30 min)<br>
            <strong>Step 2:</strong> Solve 10 basic problems (45 min)<br>
            <strong>Step 3:</strong> Attempt 5 challenging problems (45 min)<br>
            <strong>Step 4:</strong> Review mistakes and solutions (30 min)<br><br>
            💡 <em>Pro tip: Write formulas on sticky notes and place them where you can see them often!</em><br><br>
            📚 Key topics to focus: Algebra, Geometry, Calculus`;
    }
    
    if (msg.includes('motivation') || msg.includes('tips')) {
        return `💪 <strong>Stay Motivated! Here are some tips:</strong><br><br>
            🌟 <strong>Set Small Goals:</strong> Break big tasks into smaller ones<br>
            🏆 <strong>Reward Yourself:</strong> Treat yourself after completing tasks<br>
            📱 <strong>Remove Distractions:</strong> Put your phone in another room<br>
            🧘 <strong>Take Breaks:</strong> Use the Pomodoro technique (25 min work, 5 min break)<br>
            💤 <strong>Sleep Well:</strong> 7-8 hours for better memory<br><br>
            <em>"Success is the sum of small efforts repeated day in and day out."</em> 🌈`;
    }
    
    if (msg.includes('progress') || msg.includes('how am i doing')) {
        const completed = tasks.filter(t => t.completed).length;
        const total = tasks.length;
        const percent = total > 0 ? Math.round((completed/total) * 100) : 0;
        const streak = currentUser?.streak || 0;
        
        return `📊 <strong>Your Progress Report</strong><br><br>
            ✅ Tasks Completed: ${completed}/${total} (${percent}%)<br>
            🔥 Current Streak: ${streak} days<br>
            ⏱️ Study Hours This Week: ${Math.round(completed * 1.5)} hours<br><br>
            ${percent >= 70 ? '🎉 Excellent work! Keep it up!' : percent >= 40 ? '💪 Good progress! Push a little harder!' : '📚 Let\'s focus more on completing tasks!'}<br><br>
            <em>Check the Reports page for detailed analytics!</em>`;
    }

    if (msg.includes('science')) {
        return `🔬 <strong>Science Study Guide</strong><br><br>
            <strong>Physics:</strong> Focus on formulas and numerical problems<br>
            <strong>Chemistry:</strong> Practice equations and reactions<br>
            <strong>Biology:</strong> Create diagrams and flowcharts<br><br>
            💡 <em>Tip: Use mnemonic devices to remember complex concepts!</em>`;
    }

    if (msg.includes('english') || msg.includes('language')) {
        return `📖 <strong>English Learning Strategy</strong><br><br>
            <strong>Reading:</strong> 30 mins daily - novels, articles, news<br>
            <strong>Writing:</strong> Practice essays and summaries<br>
            <strong>Grammar:</strong> Focus on common mistakes<br>
            <strong>Vocabulary:</strong> Learn 10 new words daily<br><br>
            💡 <em>Tip: Keep a vocabulary journal!</em>`;
    }

    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
        return `Hello! 👋 Great to see you here!<br><br>
            I'm your AI Study Assistant. How can I help you today?<br><br>
            You can ask me to:<br>
            📚 Create study plans<br>
            📝 Help with exam preparation<br>
            💪 Give motivation tips<br>
            📊 Track your progress`;
    }
    
    return `I understand you're asking about "${message}". Here are some suggestions:<br><br>
        📚 For study plans, try: "Create my daily study plan"<br>
        📝 For exams, try: "I have exam in 10 days"<br>
        🔢 For subjects, try: "Help me revise mathematics"<br>
        💪 For motivation, try: "Give me motivation tips"<br>
        📊 For progress, try: "How am I doing with my progress?"<br><br>
        <em>How can I help you with your studies today?</em>`;
}

// ==========================================
// Study Planner Functions
// ==========================================

function generateStudyPlan() {
    const subjects = document.getElementById('subjects-input').value.split(',').map(s => s.trim()).filter(s => s);
    const hours = parseInt(document.getElementById('hours-input').value) || 4;
    const deadline = new Date(document.getElementById('deadline-input').value);
    const difficulty = document.getElementById('difficulty-input').value;
    
    if (subjects.length === 0) {
        showToast('Please enter at least one subject');
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    deadline.setHours(0, 0, 0, 0);
    
    const days = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
    
    if (days <= 0) {
        showToast('Please select a future date');
        return;
    }

    generatedPlan = [];
    const hoursPerSubject = hours / subjects.length;
    const difficultyMultiplier = { easy: 0.8, medium: 1, hard: 1.2 };
    
    for (let i = 0; i < days; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        
        subjects.forEach((subject, idx) => {
            const startHour = 9 + (idx * hoursPerSubject);
            const taskHours = Math.round(hoursPerSubject * difficultyMultiplier[difficulty] * 10) / 10;
            
            generatedPlan.push({
                id: Date.now() + i * 1000 + idx,
                title: `${subject} - Day ${i + 1}`,
                subject: subject,
                date: date.toISOString().split('T')[0],
                hours: taskHours,
                time: `${Math.floor(startHour)}:00 - ${Math.floor(startHour + hoursPerSubject)}:00`,
                completed: false,
                day: i + 1
            });
        });
        
        // Add break task every 2 days
        if (i % 2 === 0) {
            generatedPlan.push({
                id: Date.now() + i * 1000 + 999,
                title: '☕ Rest & Review',
                subject: 'Break',
                date: date.toISOString().split('T')[0],
                hours: 0.5,
                time: 'Flexible',
                completed: false,
                isBreak: true,
                day: i + 1
            });
        }
    }

    renderPlanCards();
    document.getElementById('generated-plan').classList.remove('hidden');
    showToast(`Generated ${generatedPlan.length} tasks for ${days} days! 📚`);
}

function renderPlanCards() {
    const container = document.getElementById('plan-cards');
    const groupedByDay = generatedPlan.reduce((acc, task) => {
        if (!acc[task.day]) acc[task.day] = [];
        acc[task.day].push(task);
        return acc;
    }, {});

    container.innerHTML = Object.entries(groupedByDay).slice(0, 6).map(([day, dayTasks]) => `
        <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-lg transition slide-in">
            <div class="flex items-center justify-between mb-4">
                <span class="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">Day ${day}</span>
                <span class="text-xs text-gray-500">${formatDate(dayTasks[0].date)}</span>
            </div>
            <div class="space-y-2">
                ${dayTasks.map(task => `
                    <div class="flex items-center gap-2 p-2 ${task.isBreak ? 'bg-green-50' : 'bg-gray-50'} rounded-lg">
                        <i class="fas ${task.isBreak ? 'fa-coffee text-green-500' : 'fa-book text-blue-500'}"></i>
                        <div class="flex-1 min-w-0">
                            <p class="text-sm font-medium text-gray-700 truncate">${task.title}</p>
                            <p class="text-xs text-gray-500">${task.time}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');

    if (Object.keys(groupedByDay).length > 6) {
        container.innerHTML += `
            <div class="bg-gray-50 rounded-xl p-5 border border-dashed border-gray-300 flex items-center justify-center">
                <p class="text-gray-500 text-center">
                    <i class="fas fa-calendar-plus text-2xl mb-2"></i><br>
                    +${Object.keys(groupedByDay).length - 6} more days
                </p>
            </div>
        `;
    }
}

function addPlanToTasks() {
    const nonBreakTasks = generatedPlan.filter(p => !p.isBreak);
    
    nonBreakTasks.forEach(plan => {
        tasks.push({
            id: plan.id,
            title: plan.title,
            subject: plan.subject,
            date: plan.date,
            completed: false
        });
    });
    
    saveToStorage();
    showToast(`Added ${nonBreakTasks.length} tasks to your list! ✅`);
    showPage('tasks');
}

// ==========================================
// Task Management Functions
// ==========================================

function addTask() {
    const title = document.getElementById('task-title').value.trim();
    const subject = document.getElementById('task-subject').value;
    const date = document.getElementById('task-date').value;

    if (!title) {
        showToast('Please enter a task title');
        return;
    }

    tasks.push({
        id: Date.now(),
        title,
        subject,
        date,
        completed: false,
        createdAt: new Date().toISOString()
    });

    saveToStorage();
    document.getElementById('task-title').value = '';
    renderTasks();
    updateDashboard();
    showToast('Task added successfully! 📝');
}

function renderTasks(filter = currentFilter) {
    const container = document.getElementById('tasks-list');
    const noTasks = document.getElementById('no-tasks');
    const today = new Date().toISOString().split('T')[0];
    
    let filteredTasks = [...tasks];
    
    switch(filter) {
        case 'pending':
            filteredTasks = tasks.filter(t => !t.completed);
            break;
        case 'completed':
            filteredTasks = tasks.filter(t => t.completed);
            break;
        case 'today':
            filteredTasks = tasks.filter(t => t.date === today);
            break;
    }

    // Sort by date
    filteredTasks.sort((a, b) => new Date(a.date) - new Date(b.date));

    if (filteredTasks.length === 0) {
        container.innerHTML = '';
        noTasks.classList.remove('hidden');
        return;
    }

    noTasks.classList.add('hidden');
    container.innerHTML = filteredTasks.map(task => `
        <div class="task-card bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition slide-in ${task.completed ? 'opacity-60' : ''}">
            <button onclick="toggleTask(${task.id})" class="w-6 h-6 rounded-full border-2 ${task.completed ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-blue-500'} flex items-center justify-center transition flex-shrink-0">
                ${task.completed ? '<i class="fas fa-check text-white text-xs"></i>' : ''}
            </button>
            <div class="flex-1 min-w-0">
                <p class="font-medium text-gray-800 ${task.completed ? 'line-through' : ''}">${task.title}</p>
                <div class="flex items-center gap-3 mt-1 flex-wrap">
                    <span class="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded-full">${task.subject}</span>
                    <span class="text-xs text-gray-500 flex items-center gap-1">
                        <i class="far fa-calendar"></i>
                        ${formatDate(task.date)}
                    </span>
                    ${task.date < today && !task.completed ? '<span class="text-xs px-2 py-1 bg-red-100 text-red-600 rounded-full">Overdue</span>' : ''}
                </div>
            </div>
            <div class="flex gap-2 flex-shrink-0">
                <button onclick="editTask(${task.id})" class="text-gray-400 hover:text-blue-600 transition p-2" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteTask(${task.id})" class="text-gray-400 hover:text-red-600 transition p-2" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date().toISOString() : null;
        saveToStorage();
        renderTasks();
        updateDashboard();
        
        if (task.completed) {
            showToast('Task completed! 🎉 Great job!');
        }
    }
}

function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveToStorage();
        renderTasks();
        updateDashboard();
        showToast('Task deleted');
    }
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        const newTitle = prompt('Edit task title:', task.title);
        if (newTitle && newTitle.trim()) {
            task.title = newTitle.trim();
            saveToStorage();
            renderTasks();
            showToast('Task updated! ✏️');
        }
    }
}

function filterTasks(filter) {
    currentFilter = filter;
    
    // Update button styles
    document.querySelectorAll('.task-filter').forEach(btn => {
        btn.classList.remove('bg-blue-600', 'text-white');
        btn.classList.add('bg-gray-100', 'text-gray-600');
    });
    
    const activeBtn = document.querySelector(`[data-filter="${filter}"]`);
    if (activeBtn) {
        activeBtn.classList.remove('bg-gray-100', 'text-gray-600');
        activeBtn.classList.add('bg-blue-600', 'text-white');
    }
    
    renderTasks(filter);
}

// ==========================================
// Dashboard Functions
// ==========================================

function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    const today = new Date().toISOString().split('T')[0];
    const todaysTasks = tasks.filter(t => t.date === today);

    // Update stats cards
    document.getElementById('total-tasks-stat').textContent = total;
    document.getElementById('completed-tasks-stat').textContent = completed;
    document.getElementById('pending-tasks-stat').textContent = pending;
    document.getElementById('streak-stat').textContent = currentUser?.streak || 0;
    
    // Update progress
    document.getElementById('progress-percent').textContent = `${percent}%`;
    document.getElementById('weekly-progress').textContent = `${completed}/${total} tasks`;
    document.getElementById('study-hours').textContent = `${Math.round(completed * 1.5)}h`;

    // Animate progress circle
    const circle = document.getElementById('progress-circle');
    const offset = 283 - (283 * percent / 100);
    circle.style.strokeDashoffset = offset;

    // Update today's tasks
    const todaysContainer = document.getElementById('todays-tasks');
    const noTasksToday = document.getElementById('no-tasks-today');

    if (todaysTasks.length === 0) {
        todaysContainer.innerHTML = '';
        noTasksToday.classList.remove('hidden');
    } else {
        noTasksToday.classList.add('hidden');
        todaysContainer.innerHTML = todaysTasks.slice(0, 5).map(task => `
            <div class="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                <button onclick="toggleTask(${task.id})" class="w-6 h-6 rounded-full border-2 ${task.completed ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-blue-500'} flex items-center justify-center transition">
                    ${task.completed ? '<i class="fas fa-check text-white text-xs"></i>' : ''}
                </button>
                <div class="flex-1 min-w-0">
                    <p class="font-medium text-gray-800 ${task.completed ? 'line-through opacity-60' : ''}">${task.title}</p>
                    <span class="text-xs text-blue-600">${task.subject}</span>
                </div>
            </div>
        `).join('');
    }

    // Update weekly chart
    updateWeeklyChart();
}

function initializeWeeklyChart() {
    const container = document.getElementById('weekly-chart');
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    container.innerHTML = days.map((day, i) => `
        <div class="text-center">
            <p class="text-xs text-gray-500 mb-2">${day}</p>
            <div class="h-24 bg-blue-50 rounded-lg flex items-end justify-center pb-2">
                <div class="chart-bar w-6 gradient-bg rounded" data-day="${i}" style="height: 20%"></div>
            </div>
        </div>
    `).join('');
}

function updateWeeklyChart() {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday
    
    const dailyProgress = [];
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        
        const dayTasks = tasks.filter(t => t.date === dateStr);
        const completed = dayTasks.filter(t => t.completed).length;
        const total = dayTasks.length;
        const percent = total > 0 ? (completed / total) * 100 : 20;
        
        dailyProgress.push(Math.max(percent, 20)); // Minimum 20% for visibility
    }
    
    document.querySelectorAll('.chart-bar').forEach((bar, i) => {
        bar.style.height = `${dailyProgress[i]}%`;
    });
}

// ==========================================
// Reports Functions
// ==========================================

function updateReports() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    const today = new Date().toISOString().split('T')[0];
    const todaysTasks = tasks.filter(t => t.date === today);
    const todaysCompleted = todaysTasks.filter(t => t.completed).length;

    // Daily progress
    document.getElementById('daily-completed').textContent = `${todaysCompleted}/${todaysTasks.length}`;
    const dailyPercent = todaysTasks.length > 0 ? (todaysCompleted / todaysTasks.length) * 100 : 0;
    document.getElementById('daily-progress-bar').style.width = `${dailyPercent}%`;
    
    // Weekly progress
    document.getElementById('weekly-completed').textContent = `${percent}%`;
    document.getElementById('weekly-progress-bar').style.width = `${percent}%`;

    // Subject stats
    updateSubjectStats();

    // AI Insight
    updateAIInsight(percent);

    // AI Feedback
    updateAIFeedback();
}

function updateSubjectStats() {
    const subjectStats = tasks.reduce((acc, task) => {
        if (!acc[task.subject]) acc[task.subject] = { total: 0, completed: 0 };
        acc[task.subject].total++;
        if (task.completed) acc[task.subject].completed++;
        return acc;
    }, {});

    const container = document.getElementById('subject-stats');
    const colors = ['blue', 'green', 'purple', 'yellow', 'pink', 'indigo'];
    
    if (Object.keys(subjectStats).length === 0) {
        container.innerHTML = `
            <p class="text-gray-500 text-center py-4">No subjects to display. Add some tasks first!</p>
        `;
        return;
    }
    
    container.innerHTML = Object.entries(subjectStats).map(([subject, stats], idx) => {
        const subjectPercent = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
        const color = colors[idx % colors.length];
        return `
            <div>
                <div class="flex justify-between text-sm mb-1">
                    <span class="text-gray-600">${subject}</span>
                    <span class="font-medium">${stats.completed}/${stats.total} (${subjectPercent}%)</span>
                </div>
                <div class="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div class="h-full bg-${color}-500 rounded-full transition-all" style="width: ${subjectPercent}%"></div>
                </div>
            </div>
        `;
    }).join('');
}

function updateAIInsight(percent) {
    let insight = '';
    
    if (percent >= 80) {
        insight = "🎉 Outstanding work! You're crushing it! Keep this amazing momentum going and you'll achieve all your study goals!";
    } else if (percent >= 60) {
        insight = "💪 Great progress! You're on track. Focus a bit more on completing pending tasks to reach your full potential!";
    } else if (percent >= 40) {
        insight = "📚 You're making progress. Try breaking down tasks into smaller chunks and use the Pomodoro technique for better focus.";
    } else if (percent >= 20) {
        insight = "🌟 Keep going! Every small step counts. Consider setting specific study times each day to build a consistent routine.";
    } else {
        insight = "🚀 Let's get started! Begin with one small task today. Remember, the journey of a thousand miles begins with a single step!";
    }
    
    document.getElementById('ai-insight').textContent = insight;
}

function updateAIFeedback() {
    const container = document.getElementById('ai-feedback');
    const subjectStats = tasks.reduce((acc, task) => {
        if (!acc[task.subject]) acc[task.subject] = { total: 0, completed: 0 };
        acc[task.subject].total++;
        if (task.completed) acc[task.subject].completed++;
        return acc;
    }, {});

    const feedback = [];
    
    // Find best and worst subjects
    let bestSubject = null, worstSubject = null;
    let bestPercent = 0, worstPercent = 100;
    
    Object.entries(subjectStats).forEach(([subject, stats]) => {
        const percent = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;
        if (percent >= bestPercent) { bestPercent = percent; bestSubject = subject; }
        if (percent <= worstPercent) { worstPercent = percent; worstSubject = subject; }
    });

    if (bestSubject && bestPercent >= 70) {
        feedback.push({
            type: 'success',
            icon: 'check-circle',
            color: 'green',
            message: `Great consistency in ${bestSubject} - you've completed ${Math.round(bestPercent)}% of tasks!`
        });
    }

    if (worstSubject && worstPercent < 50 && bestSubject !== worstSubject) {
        feedback.push({
            type: 'warning',
            icon: 'exclamation-circle',
            color: 'yellow',
            message: `${worstSubject} needs more attention - consider adding 30 more minutes daily.`
        });
    }

    // General tips
    const tips = [
        "Try studying difficult subjects in the morning when you're most alert!",
        "Use the Pomodoro technique: 25 min study, 5 min break.",
        "Review your notes within 24 hours for better retention.",
        "Create mind maps to visualize complex topics.",
        "Teach what you learn to someone else - it improves understanding!"
    ];
    
    feedback.push({
        type: 'tip',
        icon: 'lightbulb',
        color: 'blue',
        message: tips[Math.floor(Math.random() * tips.length)]
    });

    container.innerHTML = feedback.map(f => `
        <div class="flex items-start gap-3 p-4 bg-${f.color}-50 rounded-xl">
            <i class="fas fa-${f.icon} text-${f.color}-500 mt-1"></i>
            <p class="text-gray-700">${f.message}</p>
        </div>
    `).join('');
}

// ==========================================
// Settings Functions
// ==========================================

function updateProfile() {
    const name = document.getElementById('settings-name').value.trim();
    const email = document.getElementById('settings-email').value.trim();
    const goal = parseInt(document.getElementById('settings-goal').value);

    if (name && email) {
        currentUser.name = name;
        currentUser.email = email;
        currentUser.studyGoal = goal;
        currentUser.avatar = name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        
        saveToStorage();
        
        // Update UI
        document.getElementById('user-name').textContent = name;
        document.getElementById('user-avatar').textContent = currentUser.avatar;
        document.getElementById('welcome-name').textContent = name.split(' ')[0];
        
        showToast('Profile updated successfully! ✅');
    }
}

// ==========================================
// Utility Functions
// ==========================================

function showToast(message) {
    const toast = document.getElementById('toast');
    document.getElementById('toast-message').textContent = message;
    toast.classList.remove('translate-y-20', 'opacity-0');
    
    setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
    }, 3000);
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (dateStr === today.toISOString().split('T')[0]) {
        return 'Today';
    } else if (dateStr === tomorrow.toISOString().split('T')[0]) {
        return 'Tomorrow';
    }
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ==========================================
// Export for HTML access
// ==========================================

window.showAuth = showAuth;
window.hideAuth = hideAuth;
window.logout = logout;
window.showPage = showPage;
window.toggleSidebar = toggleSidebar;
window.sendQuickMessage = sendQuickMessage;
window.addPlanToTasks = addPlanToTasks;
window.toggleTask = toggleTask;
window.deleteTask = deleteTask;
window.editTask = editTask;
window.filterTasks = filterTasks;