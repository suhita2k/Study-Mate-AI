# 📚 StudyMate AI

> Plan Smarter. Study Better with AI.

An AI-powered study planner that helps students plan daily studies, track progress, and receive personalized recommendations.

![StudyMate AI](https://img.shields.io/badge/StudyMate-AI-blue)
![Python](https://img.shields.io/badge/Python-3.8+-green)
![Flask](https://img.shields.io/badge/Flask-2.0+-red)

## 🚀 Features

- **AI Chat Assistant** - Get personalized study plans through conversation
- **Smart Study Planner** - Generate day-wise timetables automatically
- **Task Management** - Add, edit, delete, and track study tasks
- **Progress Dashboard** - Visual cards, charts, and progress tracking
- **Reports & Analytics** - Daily/weekly summaries with AI feedback
- **User Authentication** - Secure login/registration system

## 📁 Folder Structure

```
studymate-ai/
├── frontend/
│   ├── index.html          # Main HTML file
│   ├── css/
│   │   └── styles.css      # All styles
│   └── js/
│       └── app.js          # All JavaScript
├── backend/
│   ├── app.py              # Flask application
│   ├── config.py           # Configuration
│   ├── models.py           # Database models
│   ├── routes/
│   │   ├── auth.py         # Authentication routes
│   │   ├── tasks.py        # Task management routes
│   │   └── ai.py           # AI chat routes
│   └── database/
│       └── studymate.db    # SQLite database (auto-created)
├── requirements.txt        # Python dependencies
└── README.md              # This file
```

## 🛠️ Installation & Setup

### Prerequisites
- Python 3.8 or higher
- VS Code (recommended)
- Web browser

### Step 1: Clone/Download the Project
```bash
cd studymate-ai
```

### Step 2: Create Virtual Environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Run the Application
```bash
cd backend
python app.py
```

### Step 5: Open in Browser
Visit: `http://localhost:5000`

## 🎨 Frontend Only Mode

If you just want to test the frontend without the backend:

1. Open `frontend/index.html` directly in your browser
2. The app will work with localStorage (no server needed)

## 🔧 Configuration

Edit `backend/config.py` for:
- Secret key
- Database URI
- AI API keys (OpenAI/Gemini)

## 📱 Features Walkthrough

### 1. Landing Page
- Beautiful gradient design
- Feature highlights
- Get Started button

### 2. Authentication
- Register with name, email, password
- Login to access your data
- Secure session management

### 3. Dashboard
- Today's study plan
- Progress statistics
- Weekly overview chart

### 4. AI Chat
- Type natural language queries
- Get AI-generated study plans
- Quick action buttons

### 5. Study Planner
- Enter subjects, hours, deadline
- Generate smart timetables
- Add tasks to your list

### 6. Task Management
- Create/edit/delete tasks
- Mark as complete
- Filter by status

### 7. Reports
- Daily/weekly progress
- Subject performance
- AI recommendations

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | User login |
| POST | /api/auth/logout | User logout |
| GET | /api/tasks | Get all tasks |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| POST | /api/ai/chat | AI chat response |
| POST | /api/ai/generate-plan | Generate study plan |

## 🤖 AI Integration

To enable real AI responses, add your API key in `config.py`:

```python
# For OpenAI
OPENAI_API_KEY = "your-api-key-here"

# For Google Gemini
GEMINI_API_KEY = "your-api-key-here"
```

## 📝 License

MIT License - Feel free to use for personal or commercial projects.

## 🙋 Support

For issues or questions, please open an issue on GitHub.

---

Made with ❤️ for students everywhere