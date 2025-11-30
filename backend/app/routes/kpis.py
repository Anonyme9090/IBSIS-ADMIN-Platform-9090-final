from flask import Blueprint, request, jsonify
from app.models.kpi import KPI
from app.middleware.auth import token_required

kpis_bp = Blueprint('kpis', __name__, url_prefix='/api/kpis')

@kpis_bp.route('/current', methods=['GET'])
@token_required
def get_current_kpis():
    """Get current values for all KPIs"""
    try:
        kpis = KPI.get_current()
        return jsonify(kpis), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@kpis_bp.route('/history', methods=['GET'])
@token_required
def get_kpi_history():
    """Get historical KPI data"""
    try:
        metric_type = request.args.get('metric_type')
        hours = int(request.args.get('hours', 24))
        
        history = KPI.get_history(metric_type, hours)
        
        return jsonify({
            'metric_type': metric_type,
            'hours': hours,
            'history': history
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@kpis_bp.route('/trends', methods=['GET'])
@token_required
def get_kpi_trends():
    """Get KPI trends (percentage changes)"""
    try:
        trends = KPI.get_trends()
        return jsonify(trends), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@kpis_bp.route('/update', methods=['POST'])
@token_required
def update_kpis():
    """Manually trigger KPI calculation and update"""
    try:
        # This would typically be called by a scheduled job
        kpis = KPI.update_kpis()
        
        return jsonify({
            'message': 'KPIs updated successfully',
            'kpis': kpis
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
