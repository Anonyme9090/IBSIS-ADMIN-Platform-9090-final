from flask import Blueprint, request, jsonify
from app.models.worker import Worker
from app.middleware.auth import token_required, role_required
from app.middleware.logging import audit_log

workers_bp = Blueprint('workers', __name__, url_prefix='/api/workers')

@workers_bp.route('', methods=['GET'])
@token_required
def get_workers():
    """Get all workers with filtering and pagination"""
    try:
        # Get query parameters
        search = request.args.get('search')
        department = request.args.get('department')
        status = request.args.get('status')
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 50))
        
        # Build filters
        filters = {}
        if department:
            filters['department'] = department
        if status:
            filters['status'] = status
        
        skip = (page - 1) * limit
        
        # If search query, use search method
        if search:
            workers = Worker.search(search)
            result = {
                'workers': workers[skip:skip+limit],
                'total': len(workers),
                'page': page,
                'pages': (len(workers) + limit - 1) // limit
            }
        else:
            result = Worker.get_all(filters, skip, limit)
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@workers_bp.route('/<id>', methods=['GET'])
@token_required
def get_worker(id):
    """Get worker details by ID"""
    try:
        worker = Worker.find_by_id(id)
        if not worker:
            return jsonify({'error': 'Worker not found'}), 404
        
        return jsonify(worker), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@workers_bp.route('', methods=['POST'])
@token_required
@role_required('Admin')
@audit_log('Worker Created', 'worker')
def create_worker():
    """Create a new worker"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required = ['name', 'employee_id', 'department', 'position']
        if not all(field in data for field in required):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Check if employee_id already exists
        existing = Worker.find_by_employee_id(data['employee_id'])
        if existing:
            return jsonify({'error': 'Employee ID already exists'}), 400
        
        worker_id = Worker.create(data)
        worker = Worker.find_by_id(worker_id)
        
        return jsonify(worker), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@workers_bp.route('/<id>', methods=['PUT'])
@token_required
@role_required('Admin', 'Supervisor')
@audit_log('Worker Updated', 'worker')
def update_worker(id):
    """Update worker information"""
    try:
        data = request.get_json()
        
        # Don't allow updating employee_id
        data.pop('employee_id', None)
        data.pop('_id', None)
        data.pop('created_at', None)
        
        success = Worker.update(id, data)
        if not success:
            return jsonify({'error': 'Worker not found'}), 404
        
        worker = Worker.find_by_id(id)
        return jsonify(worker), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@workers_bp.route('/<id>/history', methods=['GET'])
@token_required
def get_worker_history(id):
    """Get worker score history"""
    try:
        days = int(request.args.get('days', 30))
        history = Worker.get_history(id, days)
        
        return jsonify({
            'worker_id': id,
            'history': history
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@workers_bp.route('/<id>/scores', methods=['PUT'])
@token_required
@role_required('Admin', 'Supervisor')
@audit_log('Worker Scores Updated', 'worker')
def update_worker_scores(id):
    """Update worker scores"""
    try:
        data = request.get_json()
        
        # Extract scores
        scores = {}
        if 'bri_score' in data:
            scores['bri_score'] = data['bri_score']
        if 'safety_score' in data:
            scores['safety_score'] = data['safety_score']
        if 'cyber_score' in data:
            scores['cyber_score'] = data['cyber_score']
        if 'energy_score' in data:
            scores['energy_score'] = data['energy_score']
        
        if not scores:
            return jsonify({'error': 'No scores provided'}), 400
        
        success = Worker.update_scores(id, scores)
        if not success:
            return jsonify({'error': 'Worker not found'}), 404
        
        worker = Worker.find_by_id(id)
        return jsonify(worker), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@workers_bp.route('/top-performers', methods=['GET'])
@token_required
def get_top_performers():
    """Get top performing workers"""
    try:
        limit = int(request.args.get('limit', 10))
        workers = Worker.get_top_performers(limit)
        
        return jsonify({
            'workers': workers,
            'total': len(workers)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@workers_bp.route('/<id>/badges', methods=['GET'])
@token_required
def get_worker_badges(id):
    """Get worker achievement badges"""
    try:
        from app.config.database import Database
        db = Database.get_db()
        
        badges = list(db.badges.find({'worker_id': id}).sort('earned_at', -1))
        
        for badge in badges:
            badge['_id'] = str(badge['_id'])
        
        return jsonify({
            'worker_id': id,
            'badges': badges
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
