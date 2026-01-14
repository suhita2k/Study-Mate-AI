"""
StudyMate AI - Flask Application
================================
Main application entry point
"""
import os
from flask import Flask, send_from_directory, jsonify
from flask_cors import CORS
from models import db, bcrypt
from config import config

def create_app(config_name='default'):
    """Application factory"""
    
    # Initialize Flask app
    app = Flask(__name__, 
                static_folder='../frontend',
                static_url_path='')
    
    # Load configuration
    app.config.from_object(config[config_name])
    
    # Ensure database directory exists
    db_path = os.path.join(os.path.dirname(__file__), 'database')
    os.makedirs(db_path, exist_ok=True)
    
    # Update database URI with absolute path
    if 'sqlite' in app.config['SQLALCHEMY_DATABASE_URI']:
        app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(db_path, "studymate.db")}'
    
    # Initialize extensions
    db.init_app(app)
    bcrypt.init_app(app)
    CORS(app, origins=app.config.get('CORS_ORIGINS', ['*']))
    
    # Register blueprints
    from routes import auth_bp, tasks_bp, ai_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(tasks_bp, url_prefix='/api/tasks')
    app.register_blueprint(ai_bp, url_prefix='/api/ai')
    
    # Create database tables
    with app.app_context():
        db.create_all()
        print("✅ Database tables created successfully!")
    
    # Serve frontend
    @app.route('/')
    def serve_frontend():
        return send_from_directory(app.static_folder, 'index.html')
    
    @app.route('/css/<path:filename>')
    def serve_css(filename):
        return send_from_directory(os.path.join(app.static_folder, 'css'), filename)
    
    @app.route('/js/<path:filename>')
    def serve_js(filename):
        return send_from_directory(os.path.join(app.static_folder, 'js'), filename)
    
    # Health check endpoint
    @app.route('/api/health')
    def health_check():
        return jsonify({
            'status': 'healthy',
            'app': 'StudyMate AI',
            'version': '1.0.0'
        })
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'success': False, 'message': 'Resource not found'}), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return jsonify({'success': False, 'message': 'Internal server error'}), 500
    
    return app


# Create the application instance
app = create_app(os.environ.get('FLASK_ENV', 'development'))


if __name__ == '__main__':
    print("""
    ╔══════════════════════════════════════════════════════════╗
    ║                                                          ║
    ║   📚 StudyMate AI - Your Smart Study Companion          ║
    ║                                                          ║
    ║   Server running at: http://localhost:5000              ║
    ║                                                          ║
    ║   API Endpoints:                                        ║
    ║   • POST /api/auth/register - Register new user         ║
    ║   • POST /api/auth/login    - User login                ║
    ║   • GET  /api/tasks         - Get all tasks             ║
    ║   • POST /api/tasks         - Create task               ║
    ║   • POST /api/ai/chat       - AI chat                   ║
    ║   • POST /api/ai/generate-plan - Generate study plan    ║
    ║                                                          ║
    ╚══════════════════════════════════════════════════════════╝
    """)
    
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True
    )