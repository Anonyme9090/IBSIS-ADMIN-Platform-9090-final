from datetime import datetime
from bson import ObjectId
from app.config.database import Database

class Worker:
    """Worker model for employee management"""
    
    STATUSES = ['Active', 'On Leave', 'Suspended']
    
    @staticmethod
    def create(data):
        """Create a new worker"""
        db = Database.get_db()
        worker_data = {
            'name': data['name'],
            'employee_id': data['employee_id'],
            'department': data['department'],
            'position': data['position'],
            'bri_score': data.get('bri_score', 75.0),
            'safety_score': data.get('safety_score', 75.0),
            'cyber_score': data.get('cyber_score', 75.0),
            'energy_score': data.get('energy_score', 75.0),
            'status': data.get('status', 'Active'),
            'avatar_url': data.get('avatar_url'),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }
        result = db.workers.insert_one(worker_data)
        return str(result.inserted_id)
    
    @staticmethod
    def find_by_id(worker_id):
        """Find worker by ID"""
        db = Database.get_db()
        worker = db.workers.find_one({'_id': ObjectId(worker_id)})
        if worker:
            worker['_id'] = str(worker['_id'])
        return worker
    
    @staticmethod
    def find_by_employee_id(employee_id):
        """Find worker by employee ID"""
        db = Database.get_db()
        worker = db.workers.find_one({'employee_id': employee_id})
        if worker:
            worker['_id'] = str(worker['_id'])
        return worker
    
    @staticmethod
    def get_all(filters=None, skip=0, limit=50):
        """Get all workers with pagination and filters"""
        db = Database.get_db()
        query = filters or {}
        
        workers = list(db.workers.find(query).skip(skip).limit(limit).sort('bri_score', -1))
        total = db.workers.count_documents(query)
        
        for worker in workers:
            worker['_id'] = str(worker['_id'])
        
        return {
            'workers': workers,
            'total': total,
            'page': skip // limit + 1,
            'pages': (total + limit - 1) // limit
        }
    
    @staticmethod
    def update(worker_id, data):
        """Update worker data"""
        db = Database.get_db()
        data['updated_at'] = datetime.utcnow()
        result = db.workers.update_one(
            {'_id': ObjectId(worker_id)},
            {'$set': data}
        )
        return result.modified_count > 0
    
    @staticmethod
    def update_scores(worker_id, scores):
        """Update worker scores and create history entry"""
        db = Database.get_db()
        timestamp = datetime.utcnow()
        
        # Update current scores
        update_data = {
            'updated_at': timestamp
        }
        if 'bri_score' in scores:
            update_data['bri_score'] = scores['bri_score']
        if 'safety_score' in scores:
            update_data['safety_score'] = scores['safety_score']
        if 'cyber_score' in scores:
            update_data['cyber_score'] = scores['cyber_score']
        if 'energy_score' in scores:
            update_data['energy_score'] = scores['energy_score']
        
        db.workers.update_one(
            {'_id': ObjectId(worker_id)},
            {'$set': update_data}
        )
        
        # Create history entry
        history_data = {
            'worker_id': str(worker_id),
            'timestamp': timestamp,
            **scores
        }
        db.worker_history.insert_one(history_data)
        
        return True
    
    @staticmethod
    def get_history(worker_id, days=30):
        """Get worker score history"""
        db = Database.get_db()
        from datetime import timedelta
        
        start_date = datetime.utcnow() - timedelta(days=days)
        
        history = list(db.worker_history.find({
            'worker_id': str(worker_id),
            'timestamp': {'$gte': start_date}
        }).sort('timestamp', 1))
        
        for entry in history:
            entry['_id'] = str(entry['_id'])
        
        return history
    
    @staticmethod
    def get_top_performers(limit=10):
        """Get top performing workers by BRI score"""
        db = Database.get_db()
        workers = list(db.workers.find({'status': 'Active'})
                      .sort('bri_score', -1)
                      .limit(limit))
        
        for worker in workers:
            worker['_id'] = str(worker['_id'])
        
        return workers
    
    @staticmethod
    def search(query_text):
        """Search workers by name or employee_id"""
        db = Database.get_db()
        regex_query = {'$regex': query_text, '$options': 'i'}
        
        workers = list(db.workers.find({
            '$or': [
                {'name': regex_query},
                {'employee_id': regex_query},
                {'department': regex_query}
            ]
        }))
        
        for worker in workers:
            worker['_id'] = str(worker['_id'])
        
        return workers
