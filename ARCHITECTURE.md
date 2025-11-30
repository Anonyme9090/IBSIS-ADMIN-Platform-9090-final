# IBSIS System Architecture

## 🏗️ System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
│                      http://localhost:3000                       │
├─────────────────────────────────────────────────────────────────┤
│  • Dashboard Page       • Login Page        • Settings Page     │
│  • Alerts Management    • Worker Profiles   • Reports Page      │
│  • KPI Monitoring       • Audit Logs        • Digital Twin Map  │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ HTTP/REST + WebSocket
                 │ CORS: http://localhost:3000
                 │
┌────────────────▼────────────────────────────────────────────────┐
│                      BACKEND (Flask API)                         │
│                      http://localhost:5000                       │
├─────────────────────────────────────────────────────────────────┤
│                      API ROUTES                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ /api/auth     • Login, Logout, Refresh Token            │  │
│  │ /api/alerts   • CRUD, Acknowledge, Resolve, Command      │  │
│  │ /api/workers  • Profiles, Scores, History, Top Performers│  │
│  │ /api/kpis     • Current, History, Trends                 │  │
│  │ /api/reports  • Generate, List, Download                 │  │
│  │ /api/audit-logs  • Listing, Filtering, Export           │  │
│  │ /api/settings • Thresholds, Users, System Config         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│                    MIDDLEWARE LAYER                              │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ • JWT Authentication    • Role-Based Authorization       │  │
│  │ • Audit Logging         • Error Handling                 │  │
│  │ • Request Validation    • CORS Configuration             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│                    BUSINESS LOGIC                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ User Model    │ Worker Model  │ Alert Model              │  │
│  │ KPI Model     │ Report Model  │ AuditLog Model           │  │
│  │ Settings Model│               │                          │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ PyMongo
                 │
┌────────────────▼────────────────────────────────────────────────┐
│                      DATABASE (MongoDB)                          │
│                   mongodb://localhost:27017                      │
├─────────────────────────────────────────────────────────────────┤
│  COLLECTIONS:                                                    │
│  • users            • workers         • worker_history           │
│  • alerts           • kpi_metrics     • reports                  │
│  • audit_logs       • settings        • sessions                 │
│  • badges                                                        │
└─────────────────────────────────────────────────────────────────┘
```

## 📊 Data Flow Diagrams

### 1. Authentication Flow

```
User                Frontend              Backend              MongoDB
 │                     │                     │                    │
 │  Login (email/pwd)  │                     │                    │
 ├────────────────────>│                     │                    │
 │                     │  POST /api/auth/login                    │
 │                     ├────────────────────>│                    │
 │                     │                     │  Find user         │
 │                     │                     ├───────────────────>│
 │                     │                     │<───────────────────┤
 │                     │                     │  Verify password   │
 │                     │                     │  Generate JWT      │
 │                     │                     │  Create session    │
 │                     │                     ├───────────────────>│
 │                     │  JWT + User + Perms │                    │
 │                     │<────────────────────┤                    │
 │  Store JWT token    │                     │                    │
 │<────────────────────┤                     │                    │
 │                     │                     │                    │
 │  Dashboard request  │                     │                    │
 ├────────────────────>│  GET /api/kpis      │                    │
 │                     │  Authorization: Bearer JWT               │
 │                     ├────────────────────>│                    │
 │                     │                     │  Verify JWT        │
 │                     │                     │  Get KPI data      │
 │                     │                     ├───────────────────>│
 │                     │  KPI Data           │<───────────────────┤
 │  Display dashboard  │<────────────────────┤                    │
 │<────────────────────┤                     │                    │
```

### 2. Alert Management Flow

```
Supervisor          Frontend              Backend              MongoDB
    │                  │                     │                    │
    │  View Alerts     │                     │                    │
    ├─────────────────>│  GET /api/alerts    │                    │
    │                  ├────────────────────>│                    │
    │                  │                     │  Query alerts      │
    │                  │                     ├───────────────────>│
    │                  │  Alert list         │<───────────────────┤
    │  Display alerts  │<────────────────────┤                    │
    │<─────────────────┤                     │                    │
    │                  │                     │                    │
    │  ACK Alert #123  │                     │                    │
    ├─────────────────>│ POST /api/alerts/123/acknowledge         │
    │                  ├────────────────────>│                    │
    │                  │                     │  Check permission  │
    │                  │                     │  Update alert      │
    │                  │                     ├───────────────────>│
    │                  │                     │  Log audit trail   │
    │                  │                     ├───────────────────>│
    │                  │  Updated alert      │<───────────────────┤
    │  Show confirmed  │<────────────────────┤                    │
    │<─────────────────┤                     │                    │
```

### 3. Worker Score Update Flow

```
Admin              Frontend              Backend              MongoDB
  │                   │                     │                    │
  │  Update scores    │                     │                    │
  ├──────────────────>│ PUT /api/workers/123/scores             │
  │                   ├────────────────────>│                    │
  │                   │                     │  Verify role       │
  │                   │                     │  Update scores     │
  │                   │                     ├───────────────────>│
  │                   │                     │  Create history    │
  │                   │                     ├───────────────────>│
  │                   │                     │  Trigger KPI calc  │
  │                   │                     │  Log audit         │
  │                   │                     ├───────────────────>│
  │                   │  Updated worker     │<───────────────────┤
  │  Confirm update   │<────────────────────┤                    │
  │<──────────────────┤                     │                    │
```

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         SECURITY LAYERS                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Layer 1: Network Security                                       │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ • HTTPS (Production)                                    │    │
│  │ • CORS Policy (Whitelist origins)                       │    │
│  │ • Rate Limiting (Prevent DDoS)                          │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  Layer 2: Authentication                                         │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ • JWT Tokens (Stateless auth)                           │    │
│  │ • Token Expiration (1 hour)                             │    │
│  │ • Refresh Tokens (7 days)                               │    │
│  │ • Session Management                                     │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  Layer 3: Authorization                                          │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ • Role-Based Access Control (RBAC)                      │    │
│  │ • Permission Decorators (@permission_required)          │    │
│  │ • Resource-level permissions                            │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  Layer 4: Data Security                                          │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ • Password Hashing (bcrypt)                             │    │
│  │ • Input Validation                                       │    │
│  │ • SQL Injection Prevention (NoSQL)                       │    │
│  │ • XSS Protection                                         │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  Layer 5: Audit & Monitoring                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ • Comprehensive Audit Logs                              │    │
│  │ • Action Tracking                                        │    │
│  │ • IP Address Logging                                     │    │
│  │ • Anomaly Detection                                      │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## 🎯 Role-Based Access Matrix

```
┌─────────────────┬────────┬────────────┬────────┐
│   Resource      │ Admin  │ Supervisor │ Viewer │
├─────────────────┼────────┼────────────┼────────┤
│ View Dashboard  │   ✓    │     ✓      │   ✓    │
│ View Alerts     │   ✓    │     ✓      │   ✓    │
│ ACK Alerts      │   ✓    │     ✓      │   ✗    │
│ Resolve Alerts  │   ✓    │     ✓      │   ✗    │
│ Send Commands   │   ✓    │     ✓      │   ✗    │
│ View Workers    │   ✓    │     ✓      │   ✓    │
│ Edit Workers    │   ✓    │     ✓      │   ✗    │
│ View KPIs       │   ✓    │     ✓      │   ✓    │
│ Generate Reports│   ✓    │     ✓      │   ✗    │
│ View Audit Logs │   ✓    │     ✓      │   ✗    │
│ Manage Users    │   ✓    │     ✗      │   ✗    │
│ Manage Settings │   ✓    │     ✗      │   ✗    │
└─────────────────┴────────┴────────────┴────────┘
```

## 📦 Technology Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND STACK                           │
├─────────────────────────────────────────────────────────────────┤
│ • React 18.3.1              • Vite 6.3.5                         │
│ • TypeScript                • Tailwind CSS                       │
│ • Radix UI Components       • Recharts (Charts)                  │
│ • Lucide React (Icons)      • React Hook Form                    │
│ • Sonner (Toasts)           • Vaul (Drawers)                     │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND STACK                            │
├─────────────────────────────────────────────────────────────────┤
│ • Flask 3.0.0               • Python 3.8+                        │
│ • PyMongo 4.6.1             • Flask-CORS 4.0.0                   │
│ • PyJWT 2.8.0               • bcrypt 4.1.2                       │
│ • Flask-SocketIO 5.3.5      • Gunicorn 21.2.0                    │
│ • Marshmallow 3.20.1        • python-dotenv 1.0.0                │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         DATABASE                                 │
├─────────────────────────────────────────────────────────────────┤
│ • MongoDB 4.4+                                                   │
│ • Compound Indexes for Performance                               │
│ • Document-based NoSQL                                           │
│ • Collections: 10 main collections                               │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Real-Time Features (WebSocket)

```
┌──────────────┐         WebSocket          ┌──────────────┐
│   Frontend   │<─────────────────────────>│   Backend    │
│              │                             │              │
│  Socket.IO   │    Real-time events:       │  Flask-      │
│  Client      │    • New alerts            │  SocketIO    │
│              │    • KPI updates           │              │
│              │    • Worker score changes  │              │
│              │    • System notifications  │              │
└──────────────┘                             └──────────────┘
```

## 📈 Scalability Considerations

### Horizontal Scaling
```
                    Load Balancer
                         │
         ┌───────────────┼───────────────┐
         │               │               │
    Backend 1       Backend 2       Backend 3
         │               │               │
         └───────────────┼───────────────┘
                         │
                   MongoDB Cluster
                   (Replica Set)
```

### Caching Strategy
```
Frontend → CDN (Static Assets)
Backend → Redis (Session, KPI Cache)
Database → MongoDB (With Indexes)
```

## 🔍 Monitoring & Logging

```
┌─────────────────────────────────────────────────────────────────┐
│                      OBSERVABILITY STACK                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Application Logs                                                │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ • Flask Request Logs                                    │    │
│  │ • Error Tracking                                        │    │
│  │ • Performance Metrics                                    │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  Audit Trail                                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ • All user actions logged                               │    │
│  │ • IP address tracking                                   │    │
│  │ • Timestamp recording                                   │    │
│  │ • Change tracking (old/new values)                      │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  Database Monitoring                                             │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ • Query performance                                     │    │
│  │ • Connection pool status                                │    │
│  │ • Index usage statistics                                │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Deployment Architecture (Production)

```
┌─────────────────────────────────────────────────────────────────┐
│                         PRODUCTION SETUP                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────┐                                         │
│  │   DNS / CDN        │  (Cloudflare, AWS CloudFront)           │
│  └─────────┬──────────┘                                         │
│            │                                                     │
│  ┌─────────▼──────────┐                                         │
│  │   Reverse Proxy    │  (Nginx with SSL)                       │
│  │   • SSL/TLS        │                                         │
│  │   • Rate Limiting  │                                         │
│  └─────────┬──────────┘                                         │
│            │                                                     │
│  ┌─────────▼──────────┐                                         │
│  │   Load Balancer    │  (AWS ALB, nginx)                       │
│  └─────────┬──────────┘                                         │
│            │                                                     │
│  ┌─────────┴──────────┐                                         │
│  │                    │                                         │
│  │  App Servers       │  (Gunicorn workers)                     │
│  │  • Instance 1      │                                         │
│  │  • Instance 2      │                                         │
│  │  • Instance N      │                                         │
│  └─────────┬──────────┘                                         │
│            │                                                     │
│  ┌─────────▼──────────┐                                         │
│  │   MongoDB Atlas    │  (Managed MongoDB)                      │
│  │   • Replica Set    │                                         │
│  │   • Auto Backup    │                                         │
│  │   • Monitoring     │                                         │
│  └────────────────────┘                                         │
└─────────────────────────────────────────────────────────────────┘
```

## 📋 Deployment Checklist

- [ ] Set strong SECRET_KEY and JWT_SECRET_KEY
- [ ] Configure MongoDB Atlas or production database
- [ ] Set up SSL certificates (Let's Encrypt)
- [ ] Configure environment variables
- [ ] Set up nginx reverse proxy
- [ ] Configure firewall rules
- [ ] Set up monitoring (Prometheus, Grafana)
- [ ] Configure log aggregation (ELK Stack)
- [ ] Set up automated backups
- [ ] Configure CI/CD pipeline
- [ ] Set up error tracking (Sentry)
- [ ] Load testing
- [ ] Security audit

---

This architecture supports:
✅ Scalability
✅ High Availability
✅ Security
✅ Real-time Updates
✅ Comprehensive Monitoring
✅ Easy Maintenance
