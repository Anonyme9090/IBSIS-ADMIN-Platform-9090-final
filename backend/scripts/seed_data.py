"""
Seed script to populate the database with test data
"""
import os
import sys
from datetime import datetime, timedelta
import random

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app
from app.models.user import User
from app.models.worker import Worker
from app.models.alert import Alert
from app.models.kpi import KPI
from app.models.report import Report, AuditLog
from app.utils.auth import AuthService

def clear_database():
    """Clear all collections"""
    print("Clearing database...")
    from app.config.database import Database
    db = Database.get_db()
    
    collections = ['users', 'workers', 'worker_history', 'alerts', 'kpi_metrics', 'reports', 'audit_logs', 'settings', 'sessions', 'badges']
    for collection in collections:
        db[collection].delete_many({})
        print(f"Cleared {collection}")
    
    print("Database cleared")

def seed_users():
    """Seed users"""
    print("Seeding users...")
    
    users = [
        {
            'username': 'admin',
            'email': 'admin@ibsis.com',
            'password_hash': AuthService.hash_password('admin123'),
            'role': 'Admin',
            'department': 'IT'
        },
        {
            'username': 'supervisor1',
            'email': 'supervisor@ibsis.com',
            'password_hash': AuthService.hash_password('super123'),
            'role': 'Supervisor',
            'department': 'Operations'
        },
        {
            'username': 'viewer1',
            'email': 'viewer@ibsis.com',
            'password_hash': AuthService.hash_password('view123'),
            'role': 'Viewer',
            'department': 'Safety'
        }
    ]
    
    for user_data in users:
        try:
            if not User.find_by_email(user_data['email']):
                User.create(user_data)
                print(f"Created user: {user_data['email']}")
        except Exception as e:
            print(f"Error creating user {user_data['email']}: {e}")

def seed_workers():
    """Seed workers"""
    print("Seeding workers...")
    
    departments = ['Manufacturing', 'Maintenance', 'Quality Control', 'Logistics', 'Safety']
    positions = ['Operator', 'Technician', 'Engineer', 'Supervisor', 'Manager']
    statuses = ['Active', 'Active', 'Active', 'On Leave']
    
    # Worker identifiers
    worker_names = [
        'Worker 1', 'Worker 2', 'Worker 3', 'Worker 4', 'Worker 5',
        'Worker 6', 'Worker 7', 'Worker 8', 'Worker 9', 'Worker 10',
        'Worker 11', 'Worker 12', 'Worker 13', 'Worker 14', 'Worker 15',
        'Worker 16', 'Worker 17', 'Worker 18', 'Worker 19', 'Worker 20'
    ]
    
    for i in range(1, 21):
        worker_data = {
            'name': worker_names[i-1] if i <= len(worker_names) else f'Worker {i}',
            'employee_id': f'EMP{1000 + i}',
            'department': random.choice(departments),
            'position': random.choice(positions),
            'bri_score': round(random.uniform(60, 95), 2),
            'safety_score': round(random.uniform(65, 98), 2),
            'cyber_score': round(random.uniform(60, 95), 2),
            'energy_score': round(random.uniform(70, 95), 2),
            'status': random.choice(statuses),
            'avatar_url': f'https://api.dicebear.com/7.x/avataaars/svg?seed={worker_names[i-1].replace(" ", "")}' if i <= len(worker_names) else f'https://api.dicebear.com/7.x/avataaars/svg?seed=Worker{i}'
        }
        
        try:
            if not Worker.find_by_employee_id(worker_data['employee_id']):
                worker_id = Worker.create(worker_data)
                print(f"Created worker: {worker_data['name']}")
                
                # Add some history for each worker
                for days_ago in range(30, 0, -3):
                    timestamp = datetime.utcnow() - timedelta(days=days_ago)
                    history_scores = {
                        'bri_score': round(random.uniform(60, 95), 2),
                        'safety_score': round(random.uniform(65, 98), 2),
                        'cyber_score': round(random.uniform(60, 95), 2),
                        'energy_score': round(random.uniform(70, 95), 2)
                    }
                    
                    from app.config.database import Database
                    db = Database.get_db()
                    db.worker_history.insert_one({
                        'worker_id': worker_id,
                        'timestamp': timestamp,
                        **history_scores
                    })
        except Exception as e:
            print(f"Error creating worker {worker_data['name']}: {e}")

def seed_alerts():
    """Seed alerts"""
    print("Seeding alerts...")
    
    alert_types = ['Safety', 'Cyber', 'Energy']
    severities = ['Critical', 'High', 'Medium', 'Low']
    statuses = ['Active', 'Active', 'Acknowledged', 'Resolved']
    locations = ['Building A', 'Building B', 'Warehouse', 'Production Floor', 'Office']
    
    # Get some worker IDs
    workers = Worker.get_all(limit=10)['workers']
    worker_ids = [w['_id'] for w in workers]
    
    descriptions = {
        'Safety': [
            'Personal protective equipment not worn',
            'Unsafe work practice detected',
            'Emergency exit blocked',
            'Hazardous material spill',
            'Equipment malfunction'
        ],
        'Cyber': [
            'Unauthorized access attempt',
            'Suspicious network activity',
            'Failed login attempts',
            'Malware detected',
            'Data breach attempt'
        ],
        'Energy': [
            'Excessive energy consumption',
            'Equipment running inefficiently',
            'HVAC system malfunction',
            'Power surge detected',
            'Lighting system fault'
        ]
    }
    
    for i in range(50):
        alert_type = random.choice(alert_types)
        alert_data = {
            'alert_type': alert_type,
            'severity': random.choice(severities),
            'location': random.choice(locations),
            'worker_id': random.choice(worker_ids) if random.random() > 0.3 else None,
            'description': random.choice(descriptions[alert_type])
        }
        
        try:
            alert_id = Alert.create(alert_data)
            
            # Randomly acknowledge or resolve some alerts
            status = random.choice(statuses)
            if status == 'Acknowledged' and workers:
                Alert.acknowledge(alert_id, workers[0]['_id'])
            elif status == 'Resolved':
                if random.random() > 0.5 and workers:
                    Alert.acknowledge(alert_id, workers[0]['_id'])
                Alert.resolve(alert_id)
            
            print(f"Created alert: {alert_type} - {alert_data['severity']}")
        except Exception as e:
            print(f"Error creating alert: {e}")

def seed_kpis():
    """Seed KPI metrics"""
    print("Seeding KPIs...")
    
    # Generate historical KPI data
    for hours_ago in range(72, 0, -1):
        timestamp = datetime.utcnow() - timedelta(hours=hours_ago)
        
        kpis = [
            {
                'metric_type': 'Safety Risk Index',
                'value': round(random.uniform(70, 95), 2),
                'timestamp': timestamp
            },
            {
                'metric_type': 'Cyber Behaviour Score',
                'value': round(random.uniform(75, 92), 2),
                'timestamp': timestamp
            },
            {
                'metric_type': 'Energy Efficiency Index',
                'value': round(random.uniform(78, 94), 2),
                'timestamp': timestamp
            },
            {
                'metric_type': 'Global BRI',
                'value': round(random.uniform(72, 90), 2),
                'timestamp': timestamp
            }
        ]
        
        for kpi_data in kpis:
            try:
                KPI.create(kpi_data)
            except Exception as e:
                print(f"Error creating KPI: {e}")
    
    print("KPI metrics seeded")

def seed_audit_logs():
    """Seed audit logs with detailed entries"""
    print("Seeding audit logs...")
    
    # Get users
    users = User.get_all()
    if not users or len(users) < 3:
        print("Not enough users to seed audit logs")
        return
    
    admin_user = next((u for u in users if u['role'] == 'Admin'), users[0])
    supervisor_user = next((u for u in users if u['role'] == 'Supervisor'), users[1] if len(users) > 1 else users[0])
    viewer_user = next((u for u in users if u['role'] == 'Viewer'), users[2] if len(users) > 2 else users[0])
    
    # Get some alerts and workers for reference
    alerts = Alert.get_all(limit=10)['alerts']
    workers = Worker.get_all(limit=10)['workers']
    
    audit_entries = [
        {
            'user_id': admin_user['_id'],
            'action_type': 'COMMAND',
            'entity_type': 'alert',
            'entity_id': alerts[0]['_id'] if alerts else None,
            'ip_address': '192.168.1.45',
            'details': {
                'description': f"Sent corrective action to {workers[0]['name']} - Safety Alert #001" if workers and alerts else "Sent corrective action",
                'method': 'POST',
                'path': '/api/alerts/command'
            }
        },
        {
            'user_id': supervisor_user['_id'],
            'action_type': 'ACK Alert',
            'entity_type': 'alert',
            'entity_id': alerts[1]['_id'] if len(alerts) > 1 else None,
            'ip_address': '192.168.1.67',
            'details': {
                'description': 'Acknowledged alert INC-2024-004 - PPE violation',
                'method': 'POST',
                'path': '/api/alerts/acknowledge'
            }
        },
        {
            'user_id': admin_user['_id'],
            'action_type': 'Report Generated',
            'entity_type': 'report',
            'ip_address': '192.168.1.45',
            'details': {
                'description': 'Generated PDF report for last 7 days',
                'report_type': 'Safety',
                'method': 'POST',
                'path': '/api/reports/generate'
            }
        },
        {
            'user_id': supervisor_user['_id'],
            'action_type': 'ACK Alert',
            'entity_type': 'alert',
            'entity_id': alerts[2]['_id'] if len(alerts) > 2 else None,
            'ip_address': '192.168.1.67',
            'details': {
                'description': 'Acknowledged alert INC-2024-002 - Unauthorized access',
                'method': 'POST',
                'path': '/api/alerts/acknowledge'
            }
        },
        {
            'user_id': viewer_user['_id'],
            'action_type': 'VIEW',
            'entity_type': 'worker',
            'entity_id': workers[1]['_id'] if len(workers) > 1 else None,
            'ip_address': '192.168.1.89',
            'details': {
                'description': f"Accessed worker detail page - {workers[1]['name']}" if len(workers) > 1 else "Accessed worker detail page",
                'method': 'GET',
                'path': '/api/workers/detail'
            }
        },
        {
            'user_id': admin_user['_id'],
            'action_type': 'Settings Changed',
            'entity_type': 'settings',
            'ip_address': '192.168.1.45',
            'details': {
                'description': 'Modified BRI threshold values for Safety category',
                'old_value': '75',
                'new_value': '80',
                'method': 'PUT',
                'path': '/api/settings/thresholds'
            }
        },
        {
            'user_id': supervisor_user['_id'],
            'action_type': 'Command Sent',
            'entity_type': 'alert',
            'entity_id': alerts[3]['_id'] if len(alerts) > 3 else None,
            'ip_address': '192.168.1.67',
            'details': {
                'description': 'Attempted command without proper authorization',
                'error': 'Permission denied',
                'method': 'POST',
                'path': '/api/alerts/command'
            }
        },
        {
            'user_id': admin_user['_id'],
            'action_type': 'Report Generated',
            'entity_type': 'report',
            'ip_address': '192.168.1.45',
            'details': {
                'description': 'Exported CSV data for incident analysis',
                'report_type': 'Compliance',
                'format': 'CSV',
                'method': 'POST',
                'path': '/api/reports/export'
            }
        },
        {
            'user_id': viewer_user['_id'],
            'action_type': 'VIEW',
            'entity_type': 'dashboard',
            'ip_address': '192.168.1.89',
            'details': {
                'description': 'Viewed dashboard analytics',
                'method': 'GET',
                'path': '/api/dashboard'
            }
        },
        {
            'user_id': admin_user['_id'],
            'action_type': 'User Created',
            'entity_type': 'user',
            'ip_address': '192.168.1.45',
            'details': {
                'description': 'Created new supervisor account - User 1',
                'new_user_email': 'supervisor1@ibsis.com',
                'new_user_role': 'Supervisor',
                'method': 'POST',
                'path': '/api/settings/users'
            }
        }
    ]
    
    # Create entries with timestamps spread over the last 2 days
    for i, entry in enumerate(audit_entries):
        # Create timestamps going backwards from now
        hours_ago = (len(audit_entries) - i) * 2 + random.randint(0, 30) / 60
        entry['timestamp'] = datetime.utcnow() - timedelta(hours=hours_ago)
        
        try:
            AuditLog.create(entry)
            print(f"Created audit log: {entry['action_type']}")
        except Exception as e:
            print(f"Error creating audit log: {e}")
    
    print("Audit logs seeded")

def main():
    """Main seed function"""
    print("Starting database seeding...")
    
    # Create app context
    app = create_app('development')
    
    with app.app_context():
        clear_database()
        seed_users()
        seed_workers()
        seed_alerts()
        seed_kpis()
        seed_audit_logs()
    
    print("\nDatabase seeding completed!")
    print("\nTest Credentials:")
    print("Admin - Email: admin@ibsis.com, Password: admin123")
    print("Supervisor - Email: supervisor@ibsis.com, Password: super123")
    print("Viewer - Email: viewer@ibsis.com, Password: view123")

if __name__ == '__main__':
    main()
