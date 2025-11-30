from datetime import datetime
from bson import ObjectId
from app.config.database import Database

class User:
    """User model for authentication and authorization"""
    
    ROLES = ['Admin', 'Supervisor', 'Viewer']
    
    @staticmethod
    def create(data):
        """Create a new user"""
        db = Database.get_db()
        user_data = {
            'username': data['username'],
            'email': data['email'],
            'password_hash': data['password_hash'],
            'role': data.get('role', 'Viewer'),
            'department': data.get('department'),
            'is_active': data.get('is_active', True),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow(),
            'last_login': None
        }
        result = db.users.insert_one(user_data)
        return str(result.inserted_id)
    
    @staticmethod
    def find_by_email(email):
        """Find user by email"""
        db = Database.get_db()
        user = db.users.find_one({'email': email})
        if user:
            user['_id'] = str(user['_id'])
        return user
    
    @staticmethod
    def find_by_id(user_id):
        """Find user by ID"""
        db = Database.get_db()
        user = db.users.find_one({'_id': ObjectId(user_id)})
        if user:
            user['_id'] = str(user['_id'])
        return user
    
    @staticmethod
    def find_by_username(username):
        """Find user by username"""
        db = Database.get_db()
        user = db.users.find_one({'username': username})
        if user:
            user['_id'] = str(user['_id'])
        return user
    
    @staticmethod
    def update_last_login(user_id):
        """Update user's last login time"""
        db = Database.get_db()
        db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': {'last_login': datetime.utcnow()}}
        )
    
    @staticmethod
    def get_all(filters=None):
        """Get all users with optional filters"""
        db = Database.get_db()
        query = filters or {}
        users = list(db.users.find(query))
        for user in users:
            user['_id'] = str(user['_id'])
            user.pop('password_hash', None)
        return users
    
    @staticmethod
    def update(user_id, data):
        """Update user data"""
        db = Database.get_db()
        data['updated_at'] = datetime.utcnow()
        result = db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': data}
        )
        return result.modified_count > 0
    
    @staticmethod
    def delete(user_id):
        """Soft delete user"""
        return User.update(user_id, {'is_active': False})
    
    @staticmethod
    def get_permissions(role):
        """Get permissions based on role"""
        permissions = {
            'Admin': {
                'canAcknowledge': True,
                'canCommand': True,
                'canManageUsers': True,
                'canManageSettings': True,
                'canGenerateReports': True,
                'canViewAuditLogs': True
            },
            'Supervisor': {
                'canAcknowledge': True,
                'canCommand': True,
                'canManageUsers': False,
                'canManageSettings': False,
                'canGenerateReports': True,
                'canViewAuditLogs': True
            },
            'Viewer': {
                'canAcknowledge': False,
                'canCommand': False,
                'canManageUsers': False,
                'canManageSettings': False,
                'canGenerateReports': False,
                'canViewAuditLogs': False
            }
        }
        return permissions.get(role, permissions['Viewer'])
