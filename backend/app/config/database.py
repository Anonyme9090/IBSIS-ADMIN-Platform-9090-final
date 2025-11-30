from pymongo import MongoClient, ASCENDING, DESCENDING
from flask import current_app
import logging

logger = logging.getLogger(__name__)

class Database:
    client = None
    db = None

    @staticmethod
    def initialize(app):
        """Initialize MongoDB connection"""
        try:
            Database.client = MongoClient(app.config['MONGO_URI'])
            Database.db = Database.client.get_default_database()
            
            # Create indexes
            Database._create_indexes()
            
            logger.info("MongoDB connection established successfully")
            return Database.db
        except Exception as e:
            logger.error(f"Failed to connect to MongoDB: {str(e)}")
            raise

    @staticmethod
    def _create_indexes():
        """Create database indexes for performance"""
        db = Database.db
        
        # Users indexes
        db.users.create_index([("email", ASCENDING)], unique=True)
        db.users.create_index([("username", ASCENDING)], unique=True)
        db.users.create_index([("role", ASCENDING)])
        db.users.create_index([("is_active", ASCENDING)])
        
        # Workers indexes
        db.workers.create_index([("employee_id", ASCENDING)], unique=True)
        db.workers.create_index([("department", ASCENDING)])
        db.workers.create_index([("status", ASCENDING)])
        db.workers.create_index([("bri_score", DESCENDING)])
        
        # Alerts indexes
        db.alerts.create_index([("status", ASCENDING)])
        db.alerts.create_index([("severity", ASCENDING)])
        db.alerts.create_index([("alert_type", ASCENDING)])
        db.alerts.create_index([("created_at", DESCENDING)])
        db.alerts.create_index([("worker_id", ASCENDING)])
        db.alerts.create_index([
            ("status", ASCENDING),
            ("severity", ASCENDING),
            ("created_at", DESCENDING)
        ])
        
        # KPI Metrics indexes
        db.kpi_metrics.create_index([("timestamp", DESCENDING)])
        db.kpi_metrics.create_index([("metric_type", ASCENDING)])
        
        # Worker History indexes
        db.worker_history.create_index([
            ("worker_id", ASCENDING),
            ("timestamp", DESCENDING)
        ])
        
        # Reports indexes
        db.reports.create_index([("created_at", DESCENDING)])
        db.reports.create_index([("report_type", ASCENDING)])
        db.reports.create_index([("generated_by", ASCENDING)])
        
        # Audit Logs indexes
        db.audit_logs.create_index([("timestamp", DESCENDING)])
        db.audit_logs.create_index([("user_id", ASCENDING)])
        db.audit_logs.create_index([("action_type", ASCENDING)])
        db.audit_logs.create_index([
            ("user_id", ASCENDING),
            ("timestamp", DESCENDING)
        ])
        
        # Settings indexes
        db.settings.create_index([("setting_type", ASCENDING)])
        
        # Sessions indexes
        db.sessions.create_index([("user_id", ASCENDING)])
        db.sessions.create_index([("expires_at", ASCENDING)])
        db.sessions.create_index([("token_hash", ASCENDING)])
        
        logger.info("Database indexes created successfully")

    @staticmethod
    def get_db():
        """Get database instance"""
        return Database.db

    @staticmethod
    def close():
        """Close database connection"""
        if Database.client:
            Database.client.close()
            logger.info("MongoDB connection closed")
