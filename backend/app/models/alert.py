from datetime import datetime
from bson import ObjectId
from app.config.database import Database

class Alert:
    """Alert model for safety, cyber, and energy alerts"""
    
    TYPES = ['Safety', 'Cyber', 'Energy']
    SEVERITIES = ['Critical', 'High', 'Medium', 'Low']
    STATUSES = ['Active', 'Acknowledged', 'Resolved']
    
    @staticmethod
    def create(data):
        """Create a new alert"""
        db = Database.get_db()
        alert_data = {
            'alert_type': data['alert_type'],
            'severity': data['severity'],
            'location': data.get('location'),
            'worker_id': data.get('worker_id'),
            'description': data['description'],
            'status': 'Active',
            'acknowledged_by': None,
            'acknowledged_at': None,
            'resolved_at': None,
            'created_at': datetime.utcnow()
        }
        result = db.alerts.insert_one(alert_data)
        return str(result.inserted_id)
    
    @staticmethod
    def find_by_id(alert_id):
        """Find alert by ID"""
        db = Database.get_db()
        alert = db.alerts.find_one({'_id': ObjectId(alert_id)})
        if alert:
            alert['_id'] = str(alert['_id'])
        return alert
    
    @staticmethod
    def get_all(filters=None, skip=0, limit=50):
        """Get all alerts with pagination and filters"""
        db = Database.get_db()
        query = filters or {}
        
        # Build query from filters
        if 'status' in query and query['status']:
            query['status'] = query['status']
        if 'severity' in query and query['severity']:
            query['severity'] = query['severity']
        if 'alert_type' in query and query['alert_type']:
            query['alert_type'] = query['alert_type']
        if 'date_from' in query:
            query['created_at'] = {'$gte': query.pop('date_from')}
        if 'date_to' in query:
            if 'created_at' in query:
                query['created_at']['$lte'] = query.pop('date_to')
            else:
                query['created_at'] = {'$lte': query.pop('date_to')}
        
        alerts = list(db.alerts.find(query).skip(skip).limit(limit).sort('created_at', -1))
        total = db.alerts.count_documents(query)
        
        for alert in alerts:
            alert['_id'] = str(alert['_id'])
        
        return {
            'alerts': alerts,
            'total': total,
            'page': skip // limit + 1,
            'pages': (total + limit - 1) // limit
        }
    
    @staticmethod
    def acknowledge(alert_id, user_id):
        """Acknowledge an alert"""
        db = Database.get_db()
        result = db.alerts.update_one(
            {'_id': ObjectId(alert_id), 'status': 'Active'},
            {
                '$set': {
                    'status': 'Acknowledged',
                    'acknowledged_by': user_id,
                    'acknowledged_at': datetime.utcnow()
                }
            }
        )
        return result.modified_count > 0
    
    @staticmethod
    def resolve(alert_id):
        """Resolve an alert"""
        db = Database.get_db()
        result = db.alerts.update_one(
            {'_id': ObjectId(alert_id)},
            {
                '$set': {
                    'status': 'Resolved',
                    'resolved_at': datetime.utcnow()
                }
            }
        )
        return result.modified_count > 0
    
    @staticmethod
    def get_statistics():
        """Get alert statistics"""
        db = Database.get_db()
        
        total = db.alerts.count_documents({})
        active = db.alerts.count_documents({'status': 'Active'})
        acknowledged = db.alerts.count_documents({'status': 'Acknowledged'})
        resolved = db.alerts.count_documents({'status': 'Resolved'})
        
        critical = db.alerts.count_documents({'severity': 'Critical', 'status': {'$ne': 'Resolved'}})
        high = db.alerts.count_documents({'severity': 'High', 'status': {'$ne': 'Resolved'}})
        
        return {
            'total': total,
            'active': active,
            'acknowledged': acknowledged,
            'resolved': resolved,
            'critical': critical,
            'high': high
        }
