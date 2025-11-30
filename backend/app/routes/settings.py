from flask import Blueprint, request, jsonify, send_file
from app.models.report import Report, AuditLog, Settings
from app.middleware.auth import token_required, role_required, permission_required
from app.middleware.logging import audit_log
from datetime import datetime
import os

reports_bp = Blueprint('reports', __name__, url_prefix='/api/reports')

@reports_bp.route('/generate', methods=['POST'])
@token_required
@permission_required('canGenerateReports')
@audit_log('Report Generated', 'report')
def generate_report():
    """Generate a new report"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required = ['report_type', 'date_range_start', 'date_range_end', 'format']
        if not all(field in data for field in required):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Validate enum values
        if data['report_type'] not in Report.TYPES:
            return jsonify({'error': 'Invalid report type'}), 400
        if data['format'] not in Report.FORMATS:
            return jsonify({'error': 'Invalid format'}), 400
        
        # Parse dates
        try:
            data['date_range_start'] = datetime.fromisoformat(data['date_range_start'])
            data['date_range_end'] = datetime.fromisoformat(data['date_range_end'])
        except:
            return jsonify({'error': 'Invalid date format'}), 400
        
        data['generated_by'] = request.current_user['_id']
        data['status'] = 'Processing'
        
        report_id = Report.create(data)
        
        # In a real system, this would trigger a background job to generate the report
        # For now, we'll just mark it as completed with a dummy file path
        Report.update_status(report_id, 'Completed', f'/reports/{report_id}.{data["format"].lower()}')
        
        report = Report.find_by_id(report_id)
        
        return jsonify(report), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@reports_bp.route('', methods=['GET'])
@token_required
def get_reports():
    """Get all reports with pagination"""
    try:
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 50))
        report_type = request.args.get('report_type')
        
        filters = {}
        if report_type:
            filters['report_type'] = report_type
        
        skip = (page - 1) * limit
        result = Report.get_all(filters, skip, limit)
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@reports_bp.route('/<id>', methods=['GET'])
@token_required
def get_report(id):
    """Get report details"""
    try:
        report = Report.find_by_id(id)
        if not report:
            return jsonify({'error': 'Report not found'}), 404
        
        return jsonify(report), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@reports_bp.route('/<id>/download', methods=['GET'])
@token_required
def download_report(id):
    """Download report file"""
    try:
        report = Report.find_by_id(id)
        if not report:
            return jsonify({'error': 'Report not found'}), 404
        
        if report['status'] != 'Completed':
            return jsonify({'error': 'Report is not ready for download'}), 400
        
        # In a real system, this would serve the actual file
        return jsonify({
            'message': 'Download endpoint',
            'file_path': report['file_path']
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Audit Logs Routes
audit_bp = Blueprint('audit', __name__, url_prefix='/api/audit-logs')

@audit_bp.route('', methods=['GET'])
@token_required
@permission_required('canViewAuditLogs')
def get_audit_logs():
    """Get audit logs with filtering and pagination"""
    try:
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 100))
        user_id = request.args.get('user_id')
        action_type = request.args.get('action_type')
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        
        filters = {}
        if user_id:
            filters['user_id'] = user_id
        if action_type:
            filters['action_type'] = action_type
        if date_from:
            filters['date_from'] = datetime.fromisoformat(date_from)
        if date_to:
            filters['date_to'] = datetime.fromisoformat(date_to)
        
        skip = (page - 1) * limit
        result = AuditLog.get_all(filters, skip, limit)
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@audit_bp.route('/export', methods=['GET'])
@token_required
@permission_required('canViewAuditLogs')
def export_audit_logs():
    """Export audit logs"""
    try:
        # Get all logs (with reasonable limit)
        result = AuditLog.get_all(skip=0, limit=10000)
        
        return jsonify({
            'message': 'Export endpoint',
            'total_logs': result['total']
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Settings Routes
settings_bp = Blueprint('settings', __name__, url_prefix='/api/settings')

@settings_bp.route('/thresholds', methods=['GET'])
@token_required
def get_thresholds():
    """Get alert thresholds"""
    try:
        thresholds = Settings.get_thresholds()
        return jsonify(thresholds), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@settings_bp.route('/thresholds', methods=['PUT'])
@token_required
@role_required('Admin')
@audit_log('Settings Changed', 'settings')
def update_thresholds():
    """Update alert thresholds"""
    try:
        data = request.get_json()
        user_id = request.current_user['_id']
        
        success = Settings.update('thresholds', data, user_id)
        if not success:
            return jsonify({'error': 'Failed to update thresholds'}), 500
        
        return jsonify({
            'message': 'Thresholds updated successfully',
            'data': data
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@settings_bp.route('/users', methods=['GET'])
@token_required
@role_required('Admin')
def get_users():
    """Get all users (admin only)"""
    try:
        from app.models.user import User
        users = User.get_all()
        
        return jsonify({'users': users}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@settings_bp.route('/users', methods=['POST'])
@token_required
@role_required('Admin')
@audit_log('User Created', 'user')
def create_user():
    """Create a new user"""
    try:
        from app.models.user import User
        from app.utils.auth import AuthService
        
        data = request.get_json()
        
        # Validate required fields
        required = ['username', 'email', 'password', 'role']
        if not all(field in data for field in required):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Check if user exists
        if User.find_by_email(data['email']):
            return jsonify({'error': 'Email already exists'}), 400
        if User.find_by_username(data['username']):
            return jsonify({'error': 'Username already exists'}), 400
        
        # Hash password
        data['password_hash'] = AuthService.hash_password(data.pop('password'))
        
        user_id = User.create(data)
        user = User.find_by_id(user_id)
        user.pop('password_hash', None)
        
        return jsonify(user), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@settings_bp.route('/users/<id>/role', methods=['PUT'])
@token_required
@role_required('Admin')
@audit_log('User Role Changed', 'user')
def change_user_role(id):
    """Change user role"""
    try:
        from app.models.user import User
        
        data = request.get_json()
        role = data.get('role')
        
        if role not in User.ROLES:
            return jsonify({'error': 'Invalid role'}), 400
        
        success = User.update(id, {'role': role})
        if not success:
            return jsonify({'error': 'User not found'}), 404
        
        user = User.find_by_id(id)
        user.pop('password_hash', None)
        
        return jsonify(user), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@settings_bp.route('/system', methods=['GET'])
@token_required
@role_required('Admin')
def get_system_config():
    """Get system configuration"""
    try:
        config = Settings.get('system')
        if not config:
            config = {
                'setting_type': 'system',
                'data': {
                    'maintenance_mode': False,
                    'alert_retention_days': 90,
                    'session_timeout_minutes': 60
                }
            }
        
        return jsonify(config), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
