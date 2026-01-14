"""
StudyMate AI - Task Management Routes
"""
from flask import Blueprint, request, jsonify
from models import db, Task
from routes.auth import token_required
from datetime import datetime, date

tasks_bp = Blueprint('tasks', __name__)


@tasks_bp.route('', methods=['GET'])
@token_required
def get_tasks(current_user):
    """Get all tasks for current user"""
    try:
        # Optional filters
        filter_type = request.args.get('filter', 'all')
        subject = request.args.get('subject')
        
        query = Task.query.filter_by(user_id=current_user.id)
        
        if filter_type == 'pending':
            query = query.filter_by(completed=False)
        elif filter_type == 'completed':
            query = query.filter_by(completed=True)
        elif filter_type == 'today':
            query = query.filter_by(date=date.today())
        elif filter_type == 'overdue':
            query = query.filter(Task.date < date.today(), Task.completed == False)
        
        if subject:
            query = query.filter_by(subject=subject)
        
        tasks = query.order_by(Task.date.asc()).all()
        
        return jsonify({
            'success': True,
            'tasks': [task.to_dict() for task in tasks],
            'count': len(tasks)
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@tasks_bp.route('/<int:task_id>', methods=['GET'])
@token_required
def get_task(current_user, task_id):
    """Get a specific task"""
    try:
        task = Task.query.filter_by(id=task_id, user_id=current_user.id).first()
        
        if not task:
            return jsonify({'success': False, 'message': 'Task not found'}), 404
        
        return jsonify({
            'success': True,
            'task': task.to_dict()
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@tasks_bp.route('', methods=['POST'])
@token_required
def create_task(current_user):
    """Create a new task"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'message': 'No data provided'}), 400
        
        title = data.get('title', '').strip()
        subject = data.get('subject', 'General').strip()
        task_date = data.get('date')
        
        if not title:
            return jsonify({'success': False, 'message': 'Title is required'}), 400
        
        # Parse date
        if task_date:
            try:
                task_date = datetime.strptime(task_date, '%Y-%m-%d').date()
            except ValueError:
                return jsonify({'success': False, 'message': 'Invalid date format'}), 400
        else:
            task_date = date.today()
        
        # Create task
        task = Task(
            user_id=current_user.id,
            title=title,
            subject=subject,
            date=task_date
        )
        
        db.session.add(task)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Task created',
            'task': task.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500


@tasks_bp.route('/<int:task_id>', methods=['PUT'])
@token_required
def update_task(current_user, task_id):
    """Update a task"""
    try:
        task = Task.query.filter_by(id=task_id, user_id=current_user.id).first()
        
        if not task:
            return jsonify({'success': False, 'message': 'Task not found'}), 404
        
        data = request.get_json()
        
        if 'title' in data:
            task.title = data['title'].strip()
        
        if 'subject' in data:
            task.subject = data['subject'].strip()
        
        if 'date' in data:
            try:
                task.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
            except ValueError:
                return jsonify({'success': False, 'message': 'Invalid date format'}), 400
        
        if 'completed' in data:
            task.completed = bool(data['completed'])
            task.completed_at = datetime.utcnow() if task.completed else None
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Task updated',
            'task': task.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500


@tasks_bp.route('/<int:task_id>', methods=['DELETE'])
@token_required
def delete_task(current_user, task_id):
    """Delete a task"""
    try:
        task = Task.query.filter_by(id=task_id, user_id=current_user.id).first()
        
        if not task:
            return jsonify({'success': False, 'message': 'Task not found'}), 404
        
        db.session.delete(task)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Task deleted'
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500


@tasks_bp.route('/<int:task_id>/toggle', methods=['POST'])
@token_required
def toggle_task(current_user, task_id):
    """Toggle task completion status"""
    try:
        task = Task.query.filter_by(id=task_id, user_id=current_user.id).first()
        
        if not task:
            return jsonify({'success': False, 'message': 'Task not found'}), 404
        
        task.completed = not task.completed
        task.completed_at = datetime.utcnow() if task.completed else None
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Task toggled',
            'task': task.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500


@tasks_bp.route('/bulk', methods=['POST'])
@token_required
def create_bulk_tasks(current_user):
    """Create multiple tasks at once (for study plans)"""
    try:
        data = request.get_json()
        tasks_data = data.get('tasks', [])
        
        if not tasks_data:
            return jsonify({'success': False, 'message': 'No tasks provided'}), 400
        
        created_tasks = []
        
        for task_data in tasks_data:
            title = task_data.get('title', '').strip()
            subject = task_data.get('subject', 'General').strip()
            task_date = task_data.get('date')
            
            if not title:
                continue
            
            # Parse date
            if task_date:
                try:
                    task_date = datetime.strptime(task_date, '%Y-%m-%d').date()
                except ValueError:
                    task_date = date.today()
            else:
                task_date = date.today()
            
            task = Task(
                user_id=current_user.id,
                title=title,
                subject=subject,
                date=task_date
            )
            db.session.add(task)
            created_tasks.append(task)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Created {len(created_tasks)} tasks',
            'tasks': [task.to_dict() for task in created_tasks]
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500


@tasks_bp.route('/stats', methods=['GET'])
@token_required
def get_stats(current_user):
    """Get task statistics for current user"""
    try:
        all_tasks = Task.query.filter_by(user_id=current_user.id).all()
        today_tasks = Task.query.filter_by(user_id=current_user.id, date=date.today()).all()
        
        total = len(all_tasks)
        completed = len([t for t in all_tasks if t.completed])
        pending = total - completed
        today_total = len(today_tasks)
        today_completed = len([t for t in today_tasks if t.completed])
        
        # Subject breakdown
        subjects = {}
        for task in all_tasks:
            if task.subject not in subjects:
                subjects[task.subject] = {'total': 0, 'completed': 0}
            subjects[task.subject]['total'] += 1
            if task.completed:
                subjects[task.subject]['completed'] += 1
        
        return jsonify({
            'success': True,
            'stats': {
                'total': total,
                'completed': completed,
                'pending': pending,
                'completionRate': round((completed / total * 100) if total > 0 else 0, 1),
                'todayTotal': today_total,
                'todayCompleted': today_completed,
                'subjects': subjects
            }
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500