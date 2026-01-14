"""
StudyMate AI - AI Chat and Study Plan Generation Routes
"""
from flask import Blueprint, request, jsonify, current_app
from models import db, ChatMessage, Task
from routes.auth import token_required
from datetime import datetime, date, timedelta
import json

ai_bp = Blueprint('ai', __name__)


def get_ai_response(message, user_tasks=None):
    """
    Get AI response based on the configured provider.
    Supports: 'openai', 'gemini', or 'simulated'
    """
    provider = current_app.config.get('AI_PROVIDER', 'simulated')
    
    if provider == 'openai':
        return get_openai_response(message, user_tasks)
    elif provider == 'gemini':
        return get_gemini_response(message, user_tasks)
    else:
        return get_simulated_response(message, user_tasks)


def get_openai_response(message, user_tasks=None):
    """Get response from OpenAI API"""
    try:
        import openai
        
        api_key = current_app.config.get('OPENAI_API_KEY')
        if not api_key:
            return get_simulated_response(message, user_tasks)
        
        openai.api_key = api_key
        
        # Build context
        system_prompt = """You are StudyMate AI, a friendly and helpful AI study assistant. 
        You help students create study plans, provide study tips, and motivate them.
        Keep responses concise, practical, and encouraging.
        Use emojis to make responses more engaging.
        Format responses with HTML tags for better display (<strong>, <br>, <ul>, <li>)."""
        
        # Add user tasks context if available
        if user_tasks:
            total = len(user_tasks)
            completed = len([t for t in user_tasks if t.get('completed')])
            system_prompt += f"\n\nUser's current progress: {completed}/{total} tasks completed."
        
        response = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": message}
            ],
            max_tokens=500,
            temperature=0.7
        )
        
        return response.choices[0].message.content
        
    except Exception as e:
        print(f"OpenAI Error: {e}")
        return get_simulated_response(message, user_tasks)


def get_gemini_response(message, user_tasks=None):
    """Get response from Google Gemini API"""
    try:
        import google.generativeai as genai
        
        api_key = current_app.config.get('GEMINI_API_KEY')
        if not api_key:
            return get_simulated_response(message, user_tasks)
        
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-pro')
        
        # Build prompt
        prompt = f"""You are StudyMate AI, a friendly and helpful AI study assistant.
        Help students with study plans, tips, and motivation.
        Keep responses concise and use emojis.
        Format with HTML tags (<strong>, <br>, <ul>, <li>).
        
        User message: {message}"""
        
        if user_tasks:
            total = len(user_tasks)
            completed = len([t for t in user_tasks if t.get('completed')])
            prompt += f"\n\nContext: User has completed {completed}/{total} tasks."
        
        response = model.generate_content(prompt)
        return response.text
        
    except Exception as e:
        print(f"Gemini Error: {e}")
        return get_simulated_response(message, user_tasks)


def get_simulated_response(message, user_tasks=None):
    """Get simulated AI response (no API required)"""
    msg = message.lower()
    
    # Calculate user stats if tasks provided
    total_tasks = len(user_tasks) if user_tasks else 0
    completed_tasks = len([t for t in user_tasks if t.get('completed')]) if user_tasks else 0
    completion_percent = round((completed_tasks / total_tasks * 100) if total_tasks > 0 else 0)
    
    if 'study plan' in msg or 'daily plan' in msg:
        return """📚 <strong>Here's your personalized daily study plan:</strong><br><br>
            <strong>Morning (9:00 - 12:00)</strong><br>
            • 9:00 - 10:30: Focus on difficult subjects<br>
            • 10:30 - 10:45: ☕ Short break<br>
            • 10:45 - 12:00: Continue with medium difficulty topics<br><br>
            <strong>Afternoon (2:00 - 5:00)</strong><br>
            • 2:00 - 3:30: Practice problems and exercises<br>
            • 3:30 - 3:45: 🍎 Snack break<br>
            • 3:45 - 5:00: Review and revision<br><br>
            💡 <em>Tip: Take a 5-min break every 45 mins for better focus!</em>"""
    
    if 'exam' in msg or 'days' in msg:
        import re
        days_match = re.search(r'\d+', msg)
        days = int(days_match.group()) if days_match else 10
        
        return f"""🎯 <strong>Exam Preparation Plan ({days} days)</strong><br><br>
            <strong>Days 1-{days//3}:</strong> Complete all chapters, make notes<br>
            <strong>Days {days//3 + 1}-{2*days//3}:</strong> Deep revision, practice problems<br>
            <strong>Days {2*days//3 + 1}-{days}:</strong> Mock tests, weak area focus<br><br>
            📊 Recommended daily hours: 5-6 hours<br>
            🎯 Focus areas: Difficult topics first<br><br>
            <em>Go to Study Planner to generate detailed tasks!</em>"""
    
    if 'math' in msg or 'mathematics' in msg:
        return """🔢 <strong>Mathematics Study Strategy</strong><br><br>
            <strong>Step 1:</strong> Review formulas and concepts (30 min)<br>
            <strong>Step 2:</strong> Solve 10 basic problems (45 min)<br>
            <strong>Step 3:</strong> Attempt 5 challenging problems (45 min)<br>
            <strong>Step 4:</strong> Review mistakes and solutions (30 min)<br><br>
            💡 <em>Pro tip: Write formulas on sticky notes!</em><br><br>
            📚 Key topics: Algebra, Geometry, Calculus"""
    
    if 'motivation' in msg or 'tips' in msg:
        return """💪 <strong>Stay Motivated!</strong><br><br>
            🌟 <strong>Set Small Goals:</strong> Break big tasks into smaller ones<br>
            🏆 <strong>Reward Yourself:</strong> Treat yourself after completing tasks<br>
            📱 <strong>Remove Distractions:</strong> Put your phone away<br>
            🧘 <strong>Take Breaks:</strong> 25 min work, 5 min break<br>
            💤 <strong>Sleep Well:</strong> 7-8 hours for better memory<br><br>
            <em>"Success is the sum of small efforts repeated daily."</em> 🌈"""
    
    if 'progress' in msg or 'how am i' in msg:
        if total_tasks > 0:
            status = "🎉 Excellent!" if completion_percent >= 70 else "💪 Good progress!" if completion_percent >= 40 else "📚 Keep going!"
            return f"""📊 <strong>Your Progress Report</strong><br><br>
                ✅ Tasks Completed: {completed_tasks}/{total_tasks} ({completion_percent}%)<br>
                📈 Status: {status}<br><br>
                <em>Check the Reports page for detailed analytics!</em>"""
        else:
            return """📊 <strong>Progress Report</strong><br><br>
                You haven't added any tasks yet!<br>
                Go to the Study Planner to create your first study plan. 📚"""
    
    if 'science' in msg:
        return """🔬 <strong>Science Study Guide</strong><br><br>
            <strong>Physics:</strong> Focus on formulas and numericals<br>
            <strong>Chemistry:</strong> Practice equations and reactions<br>
            <strong>Biology:</strong> Create diagrams and flowcharts<br><br>
            💡 <em>Use mnemonic devices for complex concepts!</em>"""
    
    if 'english' in msg or 'language' in msg:
        return """📖 <strong>English Learning Strategy</strong><br><br>
            <strong>Reading:</strong> 30 mins daily<br>
            <strong>Writing:</strong> Practice essays and summaries<br>
            <strong>Grammar:</strong> Focus on common mistakes<br>
            <strong>Vocabulary:</strong> Learn 10 new words daily<br><br>
            💡 <em>Keep a vocabulary journal!</em>"""
    
    if 'hello' in msg or 'hi' in msg or 'hey' in msg:
        return """Hello! 👋 Great to see you!<br><br>
            I'm your AI Study Assistant. I can help with:<br>
            📚 Creating study plans<br>
            📝 Exam preparation<br>
            💪 Motivation tips<br>
            📊 Progress tracking<br><br>
            What would you like help with today?"""
    
    # Default response
    return """I'd be happy to help! Here are some things I can do:<br><br>
        📚 "Create my daily study plan"<br>
        📝 "I have exam in 10 days"<br>
        🔢 "Help me revise mathematics"<br>
        💪 "Give me motivation tips"<br>
        📊 "How am I doing with my progress?"<br><br>
        <em>What would you like help with?</em>"""


@ai_bp.route('/chat', methods=['POST'])
@token_required
def chat(current_user):
    """Process chat message and return AI response"""
    try:
        data = request.get_json()
        message = data.get('message', '').strip()
        
        if not message:
            return jsonify({'success': False, 'message': 'Message is required'}), 400
        
        # Get user's tasks for context
        user_tasks = [t.to_dict() for t in Task.query.filter_by(user_id=current_user.id).all()]
        
        # Get AI response
        response = get_ai_response(message, user_tasks)
        
        # Save chat history
        chat_message = ChatMessage(
            user_id=current_user.id,
            message=message,
            response=response
        )
        db.session.add(chat_message)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'response': response
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@ai_bp.route('/generate-plan', methods=['POST'])
@token_required
def generate_plan(current_user):
    """Generate a study plan based on user input"""
    try:
        data = request.get_json()
        
        subjects = data.get('subjects', [])
        hours_per_day = data.get('hoursPerDay', 4)
        deadline = data.get('deadline')
        difficulty = data.get('difficulty', 'medium')
        
        if not subjects:
            return jsonify({'success': False, 'message': 'Subjects are required'}), 400
        
        if isinstance(subjects, str):
            subjects = [s.strip() for s in subjects.split(',') if s.strip()]
        
        # Parse deadline
        try:
            deadline_date = datetime.strptime(deadline, '%Y-%m-%d').date()
        except (ValueError, TypeError):
            deadline_date = date.today() + timedelta(days=7)
        
        today = date.today()
        days = (deadline_date - today).days
        
        if days <= 0:
            return jsonify({'success': False, 'message': 'Deadline must be in the future'}), 400
        
        # Generate plan
        plan = []
        hours_per_subject = hours_per_day / len(subjects)
        difficulty_multiplier = {'easy': 0.8, 'medium': 1, 'hard': 1.2}
        
        for i in range(days):
            current_date = today + timedelta(days=i)
            
            for idx, subject in enumerate(subjects):
                start_hour = 9 + (idx * hours_per_subject)
                task_hours = round(hours_per_subject * difficulty_multiplier.get(difficulty, 1), 1)
                
                plan.append({
                    'title': f'{subject} - Day {i + 1}',
                    'subject': subject,
                    'date': current_date.isoformat(),
                    'hours': task_hours,
                    'time': f'{int(start_hour)}:00 - {int(start_hour + hours_per_subject)}:00',
                    'day': i + 1
                })
            
            # Add break every 2 days
            if i % 2 == 0:
                plan.append({
                    'title': '☕ Rest & Review',
                    'subject': 'Break',
                    'date': current_date.isoformat(),
                    'hours': 0.5,
                    'time': 'Flexible',
                    'day': i + 1,
                    'isBreak': True
                })
        
        return jsonify({
            'success': True,
            'plan': plan,
            'summary': {
                'totalDays': days,
                'subjects': subjects,
                'hoursPerDay': hours_per_day,
                'difficulty': difficulty,
                'totalTasks': len([p for p in plan if not p.get('isBreak')])
            }
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@ai_bp.route('/insights', methods=['GET'])
@token_required
def get_insights(current_user):
    """Get AI-generated insights about user's study progress"""
    try:
        tasks = Task.query.filter_by(user_id=current_user.id).all()
        
        total = len(tasks)
        completed = len([t for t in tasks if t.completed])
        percent = round((completed / total * 100) if total > 0 else 0)
        
        # Subject breakdown
        subjects = {}
        for task in tasks:
            if task.subject not in subjects:
                subjects[task.subject] = {'total': 0, 'completed': 0}
            subjects[task.subject]['total'] += 1
            if task.completed:
                subjects[task.subject]['completed'] += 1
        
        # Generate insights
        insights = []
        
        # Overall progress insight
        if percent >= 80:
            insights.append({
                'type': 'success',
                'message': f"🎉 Outstanding! You've completed {percent}% of your tasks!"
            })
        elif percent >= 50:
            insights.append({
                'type': 'info',
                'message': f"💪 Good progress at {percent}%! Keep pushing forward!"
            })
        else:
            insights.append({
                'type': 'warning',
                'message': f"📚 You're at {percent}%. Let's focus on completing more tasks!"
            })
        
        # Subject-specific insights
        for subject, stats in subjects.items():
            subj_percent = round((stats['completed'] / stats['total'] * 100) if stats['total'] > 0 else 0)
            if subj_percent >= 70:
                insights.append({
                    'type': 'success',
                    'message': f"✅ Great work on {subject} - {subj_percent}% complete!"
                })
            elif subj_percent < 40 and stats['total'] >= 3:
                insights.append({
                    'type': 'warning',
                    'message': f"⚠️ {subject} needs attention - only {subj_percent}% complete."
                })
        
        # General tips
        tips = [
            "💡 Try studying difficult subjects in the morning!",
            "💡 Use the Pomodoro technique: 25 min study, 5 min break.",
            "💡 Review notes within 24 hours for better retention.",
            "💡 Create mind maps to visualize complex topics.",
            "💡 Teach what you learn - it improves understanding!"
        ]
        
        import random
        insights.append({
            'type': 'tip',
            'message': random.choice(tips)
        })
        
        return jsonify({
            'success': True,
            'insights': insights,
            'stats': {
                'total': total,
                'completed': completed,
                'percent': percent,
                'subjects': subjects
            }
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@ai_bp.route('/chat-history', methods=['GET'])
@token_required
def get_chat_history(current_user):
    """Get user's chat history"""
    try:
        limit = request.args.get('limit', 50, type=int)
        
        messages = ChatMessage.query\
            .filter_by(user_id=current_user.id)\
            .order_by(ChatMessage.created_at.desc())\
            .limit(limit)\
            .all()
        
        return jsonify({
            'success': True,
            'messages': [m.to_dict() for m in reversed(messages)]
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500