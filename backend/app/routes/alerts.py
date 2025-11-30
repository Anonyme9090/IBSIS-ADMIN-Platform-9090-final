from flask import Blueprint, request, jsonify
from app.models.alert import Alert
from app.middleware.auth import token_required, permission_required
from app.middleware.logging import audit_log
from datetime import datetime

alerts_bp = Blueprint('alerts', __name__, url_prefix='/api/alerts')

@alerts_bp.route('', methods=['GET'])
@token_required
def get_alerts():
    """Get all alerts with filtering and pagination"""
    try:
        # Get query parameters
        status = request.args.get('status')
        severity = request.args.get('severity')
        alert_type = request.args.get('alert_type')
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        location = request.args.get('location')
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 50))
        
        # Build filters
        filters = {}
        if status:
            filters['status'] = status
        if severity:
            filters['severity'] = severity
        if alert_type:
            filters['alert_type'] = alert_type
        if location:
            filters['location'] = {'$regex': location, '$options': 'i'}
        if date_from:
            filters['date_from'] = datetime.fromisoformat(date_from)
        if date_to:
            filters['date_to'] = datetime.fromisoformat(date_to)
        
        skip = (page - 1) * limit
        result = Alert.get_all(filters, skip, limit)
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@alerts_bp.route('/<id>', methods=['GET'])
@token_required
def get_alert(id):
    """Get alert details by ID"""
    try:
        alert = Alert.find_by_id(id)
        if not alert:
            return jsonify({'error': 'Alert not found'}), 404
        
        return jsonify(alert), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@alerts_bp.route('', methods=['POST'])
@token_required
@permission_required('canCommand')
@audit_log('Alert Created', 'alert')
def create_alert():
    """Create a new alert"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required = ['alert_type', 'severity', 'description']
        if not all(field in data for field in required):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Validate enum values
        if data['alert_type'] not in Alert.TYPES:
            return jsonify({'error': 'Invalid alert type'}), 400
        if data['severity'] not in Alert.SEVERITIES:
            return jsonify({'error': 'Invalid severity'}), 400
        
        alert_id = Alert.create(data)
        alert = Alert.find_by_id(alert_id)
        
        return jsonify(alert), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@alerts_bp.route('/<id>/acknowledge', methods=['POST'])
@token_required
@permission_required('canAcknowledge')
@audit_log('ACK Alert', 'alert')
def acknowledge_alert(id):
    """Acknowledge an alert"""
    try:
        user_id = request.current_user['_id']
        
        success = Alert.acknowledge(id, user_id)
        if not success:
            return jsonify({'error': 'Alert not found or already acknowledged'}), 404
        
        alert = Alert.find_by_id(id)
        return jsonify(alert), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@alerts_bp.route('/<id>/resolve', methods=['POST'])
@token_required
@permission_required('canAcknowledge')
@audit_log('Resolve Alert', 'alert')
def resolve_alert(id):
    """Resolve an alert"""
    try:
        success = Alert.resolve(id)
        if not success:
            return jsonify({'error': 'Alert not found'}), 404
        
        alert = Alert.find_by_id(id)
        return jsonify(alert), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@alerts_bp.route('/<id>/command', methods=['POST'])
@token_required
@permission_required('canCommand')
@audit_log('Command Sent', 'alert')
def send_command(id):
    """Send command for an alert"""
    try:
        data = request.get_json()
        command = data.get('command')
        
        if not command:
            return jsonify({'error': 'Command is required'}), 400
        
        # Get alert
        alert = Alert.find_by_id(id)
        if not alert:
            return jsonify({'error': 'Alert not found'}), 404
        
        # In a real system, this would send the command to the appropriate system
        # For now, we'll just log it
        
        return jsonify({
            'message': 'Command sent successfully',
            'alert_id': id,
            'command': command
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@alerts_bp.route('/statistics', methods=['GET'])
@token_required
def get_statistics():
    """Get alert statistics"""
    try:
        stats = Alert.get_statistics()
        return jsonify(stats), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
