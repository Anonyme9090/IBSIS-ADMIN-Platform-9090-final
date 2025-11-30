from datetime import datetime
from bson import ObjectId
from app.config.database import Database

class Report:
    """Report model for generating and managing reports"""
    
    TYPES = ['Safety', 'Cyber', 'Energy', 'Compliance']
    FORMATS = ['PDF', 'CSV']
    
    @staticmethod
    def create(data):
        """Create a new report record"""
        db = Database.get_db()
        report_data = {
            'report_type': data['report_type'],
            'generated_by': data['generated_by'],
            'date_range_start': data['date_range_start'],
            'date_range_end': data['date_range_end'],
            'format': data['format'],
            'file_path': data.get('file_path'),
            'status': data.get('status', 'Pending'),
            'created_at': datetime.utcnow()
        }
        result = db.reports.insert_one(report_data)
        return str(result.inserted_id)
    
    @staticmethod
    def find_by_id(report_id):
        """Find report by ID"""
        db = Database.get_db()
        report = db.reports.find_one({'_id': ObjectId(report_id)})
        if report:
            report['_id'] = str(report['_id'])
        return report
    
    @staticmethod
    def get_all(filters=None, skip=0, limit=50):
        """Get all reports with pagination and filters"""
        db = Database.get_db()
        query = filters or {}
        
        reports = list(db.reports.find(query).skip(skip).limit(limit).sort('created_at', -1))
        total = db.reports.count_documents(query)
        
        for report in reports:
            report['_id'] = str(report['_id'])
        
        return {
            'reports': reports,
            'total': total,
            'page': skip // limit + 1,
            'pages': (total + limit - 1) // limit
        }
    
    @staticmethod
    def update_status(report_id, status, file_path=None):
        """Update report status and file path"""
        db = Database.get_db()
        update_data = {'status': status}
        if file_path:
            update_data['file_path'] = file_path
        
        result = db.reports.update_one(
            {'_id': ObjectId(report_id)},
            {'$set': update_data}
        )
        return result.modified_count > 0


class AuditLog:
    """Audit log model for tracking all system actions"""
    
    ACTION_TYPES = [
        'Login', 'Logout', 'ACK Alert', 'Resolve Alert', 'Command Sent',
        'Settings Changed', 'Report Generated', 'User Created', 'User Updated',
        'Worker Created', 'Worker Updated'
    ]
    
    @staticmethod
    def create(data):
        """Create a new audit log entry"""
        db = Database.get_db()
        log_data = {
            'user_id': data['user_id'],
            'action_type': data['action_type'],
            'entity_type': data.get('entity_type'),
            'entity_id': data.get('entity_id'),
            'old_value': data.get('old_value'),
            'new_value': data.get('new_value'),
            'ip_address': data.get('ip_address'),
            'details': data.get('details', {}),
            'timestamp': datetime.utcnow()
        }
        result = db.audit_logs.insert_one(log_data)
        return str(result.inserted_id)
    
    @staticmethod
    def get_all(filters=None, skip=0, limit=100):
        """Get all audit logs with pagination and filters"""
        db = Database.get_db()
        query = {}
        
        if filters:
            if 'user_id' in filters:
                query['user_id'] = filters['user_id']
            if 'action_type' in filters:
                query['action_type'] = filters['action_type']
            if 'date_from' in filters:
                query['timestamp'] = {'$gte': filters['date_from']}
            if 'date_to' in filters:
                if 'timestamp' in query:
                    query['timestamp']['$lte'] = filters['date_to']
                else:
                    query['timestamp'] = {'$lte': filters['date_to']}
        
        logs = list(db.audit_logs.find(query).skip(skip).limit(limit).sort('timestamp', -1))
        total = db.audit_logs.count_documents(query)
        
        for log in logs:
            log['_id'] = str(log['_id'])
        
        return {
            'logs': logs,
            'total': total,
            'page': skip // limit + 1,
            'pages': (total + limit - 1) // limit
        }


class Settings:
    """Settings model for system configuration"""
    
    @staticmethod
    def get(setting_type):
        """Get settings by type"""
        db = Database.get_db()
        setting = db.settings.find_one({'setting_type': setting_type})
        if setting:
            setting['_id'] = str(setting['_id'])
        return setting
    
    @staticmethod
    def update(setting_type, data, updated_by):
        """Update or create settings"""
        db = Database.get_db()
        setting_data = {
            'setting_type': setting_type,
            'data': data,
            'updated_by': updated_by,
            'updated_at': datetime.utcnow()
        }
        
        result = db.settings.update_one(
            {'setting_type': setting_type},
            {'$set': setting_data},
            upsert=True
        )
        return result.modified_count > 0 or result.upserted_id is not None
    
    @staticmethod
    def get_thresholds():
        """Get alert thresholds"""
        setting = Settings.get('thresholds')
        if setting:
            return setting.get('data', {})
        return {
            'safety': {'warning': 70, 'critical': 50},
            'cyber': {'warning': 70, 'critical': 50},
            'energy': {'warning': 70, 'critical': 50},
            'bri': {'warning': 70, 'critical': 50}
        }
