from datetime import datetime, timedelta
from bson import ObjectId
from app.config.database import Database

class KPI:
    """KPI model for tracking key performance indicators"""
    
    METRICS = ['Safety Risk Index', 'Cyber Behaviour Score', 'Energy Efficiency Index', 'Global BRI']
    
    @staticmethod
    def create(data):
        """Create a new KPI metric entry"""
        db = Database.get_db()
        kpi_data = {
            'metric_type': data['metric_type'],
            'value': data['value'],
            'timestamp': data.get('timestamp', datetime.utcnow())
        }
        result = db.kpi_metrics.insert_one(kpi_data)
        return str(result.inserted_id)
    
    @staticmethod
    def get_current():
        """Get current values for all KPIs"""
        db = Database.get_db()
        kpis = {}
        
        for metric in KPI.METRICS:
            latest = db.kpi_metrics.find_one(
                {'metric_type': metric},
                sort=[('timestamp', -1)]
            )
            if latest:
                kpis[metric] = {
                    'value': latest['value'],
                    'timestamp': latest['timestamp']
                }
            else:
                kpis[metric] = {
                    'value': 0,
                    'timestamp': datetime.utcnow()
                }
        
        return kpis
    
    @staticmethod
    def get_history(metric_type=None, hours=24):
        """Get historical KPI data"""
        db = Database.get_db()
        start_time = datetime.utcnow() - timedelta(hours=hours)
        
        query = {'timestamp': {'$gte': start_time}}
        if metric_type:
            query['metric_type'] = metric_type
        
        history = list(db.kpi_metrics.find(query).sort('timestamp', 1))
        
        for entry in history:
            entry['_id'] = str(entry['_id'])
        
        return history
    
    @staticmethod
    def get_trends():
        """Calculate KPI trends (percentage change)"""
        db = Database.get_db()
        trends = {}
        
        for metric in KPI.METRICS:
            # Get current value
            current = db.kpi_metrics.find_one(
                {'metric_type': metric},
                sort=[('timestamp', -1)]
            )
            
            # Get value from 24 hours ago
            yesterday = datetime.utcnow() - timedelta(hours=24)
            previous = db.kpi_metrics.find_one(
                {
                    'metric_type': metric,
                    'timestamp': {'$lte': yesterday}
                },
                sort=[('timestamp', -1)]
            )
            
            if current and previous:
                current_value = current['value']
                previous_value = previous['value']
                
                if previous_value != 0:
                    change = ((current_value - previous_value) / previous_value) * 100
                else:
                    change = 0
                
                trends[metric] = {
                    'current': current_value,
                    'previous': previous_value,
                    'change': round(change, 2),
                    'direction': 'up' if change > 0 else 'down' if change < 0 else 'stable'
                }
            else:
                trends[metric] = {
                    'current': current['value'] if current else 0,
                    'previous': 0,
                    'change': 0,
                    'direction': 'stable'
                }
        
        return trends
    
    @staticmethod
    def update_kpis():
        """Calculate and update all KPIs based on current data"""
        db = Database.get_db()
        timestamp = datetime.utcnow()
        
        # Calculate Safety Risk Index
        active_safety_alerts = db.alerts.count_documents({
            'alert_type': 'Safety',
            'status': {'$in': ['Active', 'Acknowledged']}
        })
        safety_score = max(0, 100 - (active_safety_alerts * 5))
        
        # Calculate Cyber Behaviour Score
        workers = list(db.workers.find({'status': 'Active'}))
        if workers:
            avg_cyber = sum(w.get('cyber_score', 0) for w in workers) / len(workers)
        else:
            avg_cyber = 0
        
        # Calculate Energy Efficiency Index
        if workers:
            avg_energy = sum(w.get('energy_score', 0) for w in workers) / len(workers)
        else:
            avg_energy = 0
        
        # Calculate Global BRI
        if workers:
            avg_bri = sum(w.get('bri_score', 0) for w in workers) / len(workers)
        else:
            avg_bri = 0
        
        # Insert new KPI values
        kpis = [
            {'metric_type': 'Safety Risk Index', 'value': round(safety_score, 2), 'timestamp': timestamp},
            {'metric_type': 'Cyber Behaviour Score', 'value': round(avg_cyber, 2), 'timestamp': timestamp},
            {'metric_type': 'Energy Efficiency Index', 'value': round(avg_energy, 2), 'timestamp': timestamp},
            {'metric_type': 'Global BRI', 'value': round(avg_bri, 2), 'timestamp': timestamp}
        ]
        
        db.kpi_metrics.insert_many(kpis)
        return kpis
