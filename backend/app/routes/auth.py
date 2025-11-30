from flask import Blueprint, request, jsonify
from app.models.user import User
from app.models.report import AuditLog
from app.utils.auth import AuthService

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@auth_bp.route('/login', methods=['POST'])
def login():
    """User login endpoint"""
    try:
        data = request.get_json()
        print(f"Login attempt - Email: {data.get('email') if data else 'None'}")
        
        if not data or not data.get('email') or not data.get('password'):
            print("Missing email or password")
            return jsonify({'error': 'Email and password are required'}), 400
        
        # Find user
        user = User.find_by_email(data['email'])
        if not user:
            print(f"User not found: {data['email']}")
            return jsonify({'error': 'Invalid credentials'}), 401
        
        print(f"User found: {user['email']}, Active: {user.get('is_active')}")
        
        # Check if user is active
        if not user.get('is_active'):
            print("User account is inactive")
            return jsonify({'error': 'Account is inactive'}), 401
        
        # Verify password
        print(f"Verifying password...")
        if not AuthService.verify_password(data['password'], user['password_hash']):
            print("Password verification failed")
            return jsonify({'error': 'Invalid credentials'}), 401
        
        print("Login successful!")
        
        # Generate tokens
        access_token = AuthService.generate_token(user['_id'], user['role'])
        refresh_token = AuthService.generate_refresh_token(user['_id'])
        
        # Update last login
        User.update_last_login(user['_id'])
        
        # Create session
        AuthService.create_session(user['_id'], access_token)
        
        # Log the action
        AuditLog.create({
            'user_id': user['_id'],
            'action_type': 'Login',
            'ip_address': request.remote_addr
        })
        
        # Get permissions
        permissions = User.get_permissions(user['role'])
        
        # Remove sensitive data
        user.pop('password_hash', None)
        
        return jsonify({
            'user': user,
            'permissions': permissions,
            'access_token': access_token,
            'refresh_token': refresh_token
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/logout', methods=['POST'])
def logout():
    """User logout endpoint"""
    try:
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            token = auth_header.split(' ')[1]
        
        if not token:
            return jsonify({'error': 'Token is missing'}), 401
        
        payload = AuthService.decode_token(token)
        if not payload:
            return jsonify({'error': 'Invalid token'}), 401
        
        # Invalidate session
        AuthService.invalidate_session(payload['user_id'], token)
        
        # Log the action
        AuditLog.create({
            'user_id': payload['user_id'],
            'action_type': 'Logout',
            'ip_address': request.remote_addr
        })
        
        return jsonify({'message': 'Logged out successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/refresh', methods=['POST'])
def refresh():
    """Refresh access token using refresh token"""
    try:
        data = request.get_json()
        refresh_token = data.get('refresh_token')
        
        if not refresh_token:
            return jsonify({'error': 'Refresh token is required'}), 400
        
        payload = AuthService.decode_token(refresh_token)
        if not payload or payload.get('type') != 'refresh':
            return jsonify({'error': 'Invalid refresh token'}), 401
        
        # Get user
        user = User.find_by_id(payload['user_id'])
        if not user or not user.get('is_active'):
            return jsonify({'error': 'User not found or inactive'}), 401
        
        # Generate new access token
        access_token = AuthService.generate_token(user['_id'], user['role'])
        
        return jsonify({'access_token': access_token}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/me', methods=['GET'])
def get_current_user():
    """Get current user profile"""
    try:
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            token = auth_header.split(' ')[1]
        
        if not token:
            return jsonify({'error': 'Token is missing'}), 401
        
        payload = AuthService.decode_token(token)
        if not payload:
            return jsonify({'error': 'Invalid token'}), 401
        
        user = User.find_by_id(payload['user_id'])
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        user.pop('password_hash', None)
        permissions = User.get_permissions(user['role'])
        
        return jsonify({
            'user': user,
            'permissions': permissions
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
