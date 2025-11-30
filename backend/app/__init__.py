from flask import Flask
from flask_cors import CORS
# from flask_socketio import SocketIO  # Disabled due to Python 3.13 compatibility
from app.config.config import config
from app.config.database import Database
import logging
import os

# Initialize SocketIO (disabled for Python 3.13 compatibility)
# socketio = SocketIO(cors_allowed_origins="*")
socketio = None

def create_app(config_name='development'):
    """Application factory pattern"""
    
    # Create Flask app
    app = Flask(__name__)
    
    # Load configuration
    app.config.from_object(config[config_name])
    
    # Setup logging
    logging.basicConfig(
        level=getattr(logging, app.config['LOG_LEVEL']),
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    # Initialize CORS
    CORS(app, origins=app.config['CORS_ORIGINS'], supports_credentials=True)
    
    # Initialize SocketIO (disabled for Python 3.13 compatibility)
    # socketio.init_app(app)
    
    # Initialize Database
    with app.app_context():
        Database.initialize(app)
    
    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.alerts import alerts_bp
    from app.routes.workers import workers_bp
    from app.routes.kpis import kpis_bp
    from app.routes.settings import reports_bp, audit_bp, settings_bp
    
    app.register_blueprint(auth_bp)
    app.register_blueprint(alerts_bp)
    app.register_blueprint(workers_bp)
    app.register_blueprint(kpis_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(audit_bp)
    app.register_blueprint(settings_bp)
    
    # Health check endpoint
    @app.route('/health')
    def health_check():
        return {'status': 'healthy', 'service': 'IBSIS Backend API'}, 200
    
    @app.route('/')
    def index():
        return {
            'service': 'IBSIS Backend API',
            'version': '1.0.0',
            'status': 'running'
        }, 200
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return {'error': 'Resource not found'}, 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return {'error': 'Internal server error'}, 500
    
    return app
