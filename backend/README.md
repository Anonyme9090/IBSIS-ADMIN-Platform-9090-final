# IBSIS Backend API

Flask-based REST API backend for the Intelligent Behavioural & Safety Insight System (IBSIS).

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control (Admin, Supervisor, Viewer)
- **Real-Time Alerts**: Manage safety, cyber, and energy alerts with acknowledgment and resolution tracking
- **Worker Management**: Track worker profiles, scores, and performance history
- **KPI Dashboard**: Monitor Safety Risk Index, Cyber Behaviour Score, Energy Efficiency Index, and Global BRI
- **Reports & Analytics**: Generate and manage reports in PDF/CSV formats
- **Audit Logging**: Comprehensive audit trail for all system actions
- **Settings Management**: Configure thresholds, user management, and system parameters
- **WebSocket Support**: Real-time updates for alerts and KPIs

## Tech Stack

- **Backend**: Flask 3.0
- **Database**: MongoDB
- **Authentication**: JWT with bcrypt password hashing
- **WebSocket**: Flask-SocketIO
- **CORS**: Flask-CORS

## Prerequisites

- Python 3.8+
- MongoDB 4.4+ (running on localhost:27017 or configure connection string)
- pip (Python package manager)

## Installation

### 1. Clone the repository

```bash
cd "c:\Users\DELL\Desktop\IBSIS Admin Dashboard Prototype\backend"
```

### 2. Create virtual environment

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```powershell
pip install -r requirements.txt
```

### 4. Configure environment variables

Copy `.env.example` to `.env` and update the values:

```powershell
Copy-Item .env.example .env
```

Edit `.env` file:
```
MONGO_URI=mongodb://localhost:27017/ibsis_db
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-here
CORS_ORIGINS=http://localhost:3000
```

### 5. Start MongoDB

Make sure MongoDB is running on your system. If using Docker:

```powershell
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 6. Seed the database (optional)

Populate the database with test data:

```powershell
python scripts/seed_data.py
```

This creates:
- 3 test users (Admin, Supervisor, Viewer)
- 20 workers with historical data
- 50 alerts in various states
- 72 hours of KPI metrics

**Test Credentials:**
- Admin: `admin@ibsis.com` / `admin123`
- Supervisor: `supervisor@ibsis.com` / `super123`
- Viewer: `viewer@ibsis.com` / `view123`

### 7. Run the application

```powershell
python run.py
```

The API will be available at `http://localhost:5000`

## API Documentation

### Authentication

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@ibsis.com",
  "password": "admin123"
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Alerts

#### List Alerts
```http
GET /api/alerts?status=Active&severity=Critical&page=1&limit=50
Authorization: Bearer <token>
```

#### Get Alert Details
```http
GET /api/alerts/:id
Authorization: Bearer <token>
```

#### Acknowledge Alert (requires ACK permission)
```http
POST /api/alerts/:id/acknowledge
Authorization: Bearer <token>
```

#### Resolve Alert
```http
POST /api/alerts/:id/resolve
Authorization: Bearer <token>
```

#### Send Command (requires COMMAND permission)
```http
POST /api/alerts/:id/command
Authorization: Bearer <token>
Content-Type: application/json

{
  "command": "SHUTDOWN_SYSTEM"
}
```

### Workers

#### List Workers
```http
GET /api/workers?search=john&department=Manufacturing&page=1
Authorization: Bearer <token>
```

#### Get Worker Profile
```http
GET /api/workers/:id
Authorization: Bearer <token>
```

#### Get Worker History
```http
GET /api/workers/:id/history?days=30
Authorization: Bearer <token>
```

#### Update Worker (Admin/Supervisor only)
```http
PUT /api/workers/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "position": "Senior Engineer",
  "department": "Quality Control"
}
```

#### Get Top Performers
```http
GET /api/workers/top-performers?limit=10
Authorization: Bearer <token>
```

### KPIs

#### Get Current KPIs
```http
GET /api/kpis/current
Authorization: Bearer <token>
```

#### Get KPI History
```http
GET /api/kpis/history?metric_type=Safety Risk Index&hours=24
Authorization: Bearer <token>
```

#### Get KPI Trends
```http
GET /api/kpis/trends
Authorization: Bearer <token>
```

### Reports

#### Generate Report
```http
POST /api/reports/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "report_type": "Safety",
  "date_range_start": "2024-01-01T00:00:00",
  "date_range_end": "2024-01-31T23:59:59",
  "format": "PDF"
}
```

#### List Reports
```http
GET /api/reports?page=1&limit=50
Authorization: Bearer <token>
```

#### Download Report
```http
GET /api/reports/:id/download
Authorization: Bearer <token>
```

### Audit Logs (Admin only)

#### List Audit Logs
```http
GET /api/audit-logs?user_id=xxx&action_type=Login&page=1
Authorization: Bearer <token>
```

### Settings (Admin only)

#### Get Thresholds
```http
GET /api/settings/thresholds
Authorization: Bearer <token>
```

#### Update Thresholds
```http
PUT /api/settings/thresholds
Authorization: Bearer <token>
Content-Type: application/json

{
  "safety": {"warning": 70, "critical": 50},
  "cyber": {"warning": 70, "critical": 50}
}
```

#### List Users
```http
GET /api/settings/users
Authorization: Bearer <token>
```

#### Create User
```http
POST /api/settings/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "username": "newuser",
  "email": "newuser@ibsis.com",
  "password": "password123",
  "role": "Viewer",
  "department": "Operations"
}
```

## Project Structure

```
backend/
├── app/
│   ├── __init__.py           # Flask app factory
│   ├── config/
│   │   ├── config.py         # Configuration classes
│   │   └── database.py       # MongoDB connection
│   ├── models/
│   │   ├── user.py           # User model
│   │   ├── worker.py         # Worker model
│   │   ├── alert.py          # Alert model
│   │   ├── kpi.py            # KPI model
│   │   └── report.py         # Report & AuditLog models
│   ├── routes/
│   │   ├── auth.py           # Authentication routes
│   │   ├── alerts.py         # Alert routes
│   │   ├── workers.py        # Worker routes
│   │   ├── kpis.py           # KPI routes
│   │   └── settings.py       # Settings, Reports, Audit routes
│   ├── middleware/
│   │   ├── auth.py           # Auth decorators
│   │   └── logging.py        # Audit logging decorator
│   └── utils/
│       └── auth.py           # Auth utilities (JWT, bcrypt)
├── scripts/
│   └── seed_data.py          # Database seeding script
├── .env.example              # Example environment variables
├── requirements.txt          # Python dependencies
├── run.py                    # Application entry point
└── README.md                 # This file
```

## Role-Based Permissions

| Permission | Admin | Supervisor | Viewer |
|-----------|-------|------------|--------|
| View Dashboard | ✓ | ✓ | ✓ |
| Acknowledge Alerts | ✓ | ✓ | ✗ |
| Send Commands | ✓ | ✓ | ✗ |
| Generate Reports | ✓ | ✓ | ✗ |
| View Audit Logs | ✓ | ✓ | ✗ |
| Manage Users | ✓ | ✗ | ✗ |
| Manage Settings | ✓ | ✗ | ✗ |

## Database Schema

### Collections

- **users**: User accounts and authentication
- **workers**: Worker profiles and current scores
- **worker_history**: Historical score data for workers
- **alerts**: Safety, cyber, and energy alerts
- **kpi_metrics**: KPI measurements over time
- **reports**: Generated reports metadata
- **audit_logs**: System action audit trail
- **settings**: System configuration
- **sessions**: Active user sessions
- **badges**: Worker achievement badges

## Development

### Running Tests

```powershell
# Install test dependencies
pip install pytest pytest-cov

# Run tests
pytest

# Run with coverage
pytest --cov=app
```

### Code Formatting

```powershell
pip install black
black app/
```

## Deployment

### Production Considerations

1. **Environment Variables**: Set strong SECRET_KEY and JWT_SECRET_KEY
2. **MongoDB**: Use MongoDB Atlas or a production MongoDB instance
3. **CORS**: Configure CORS_ORIGINS to match your frontend domain
4. **HTTPS**: Use a reverse proxy (nginx) with SSL certificates
5. **Process Manager**: Use gunicorn with supervisor or systemd

### Using Gunicorn

```powershell
gunicorn -w 4 -b 0.0.0.0:5000 run:app
```

## Troubleshooting

### MongoDB Connection Issues

Ensure MongoDB is running:
```powershell
# Check if MongoDB is running
mongosh
```

### Port Already in Use

Change the PORT in `.env` file or kill the process using port 5000

### Import Errors

Make sure virtual environment is activated and dependencies are installed

## Contributing

1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Submit a pull request

## License

MIT License - see LICENSE file for details
