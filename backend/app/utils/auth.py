import jwt
import bcrypt
from datetime import datetime, timedelta
from flask import current_app
from app.config.database import Database

class AuthService:
    """Authentication service for JWT token management"""
    
    @staticmethod
    def hash_password(password):
        """Hash a password using bcrypt"""
        return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    @staticmethod
    def verify_password(password, password_hash):
        """Verify a password against a hash"""
        return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))
    
    @staticmethod
    def generate_token(user_id, role):
        """Generate JWT access token"""
        payload = {
            'user_id': user_id,
            'role': role,
            'exp': datetime.utcnow() + current_app.config['JWT_ACCESS_TOKEN_EXPIRES'],
            'iat': datetime.utcnow()
        }
        token = jwt.encode(payload, current_app.config['JWT_SECRET_KEY'], algorithm='HS256')
        return token
    
    @staticmethod
    def generate_refresh_token(user_id):
        """Generate JWT refresh token"""
        payload = {
            'user_id': user_id,
            'exp': datetime.utcnow() + current_app.config['JWT_REFRESH_TOKEN_EXPIRES'],
            'iat': datetime.utcnow(),
            'type': 'refresh'
        }
        token = jwt.encode(payload, current_app.config['JWT_SECRET_KEY'], algorithm='HS256')
        return token
    
    @staticmethod
    def decode_token(token):
        """Decode and verify JWT token"""
        try:
            payload = jwt.decode(
                token,
                current_app.config['JWT_SECRET_KEY'],
                algorithms=['HS256']
            )
            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None
    
    @staticmethod
    def create_session(user_id, token):
        """Create a session record"""
        db = Database.get_db()
        token_hash = bcrypt.hashpw(token.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        session_data = {
            'user_id': user_id,
            'token_hash': token_hash,
            'created_at': datetime.utcnow(),
            'expires_at': datetime.utcnow() + current_app.config['JWT_ACCESS_TOKEN_EXPIRES']
        }
        
        db.sessions.insert_one(session_data)
    
    @staticmethod
    def invalidate_session(user_id, token):
        """Invalidate a session (logout)"""
        db = Database.get_db()
        # In production, you would verify token_hash matches
        db.sessions.delete_many({'user_id': user_id})
    
    @staticmethod
    def cleanup_expired_sessions():
        """Remove expired sessions"""
        db = Database.get_db()
        db.sessions.delete_many({
            'expires_at': {'$lt': datetime.utcnow()}
        })
