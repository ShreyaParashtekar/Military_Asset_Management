# Military Asset Management System

## 1. Project Overview
### Description
A comprehensive system for tracking and managing military assets with role-based access control.

### Key Features
- User authentication and authorization
- Asset tracking and management
- Role-based access control
- Real-time status updates

### Assumptions
- Users have proper training
- Regular system backups are performed
- Used in a secure network environment

### Limitations
- No offline functionality
- Basic reporting capabilities
- Single organization support

## 2. Tech Stack & Architecture
### Backend
- **Node.js with Express.js**
  - Fast development cycle
  - Large ecosystem
  - Great for real-time features

### Frontend
- **Vanilla JavaScript**
  - No framework overhead
  - Full control over the DOM
  - Better performance

- **Tailwind CSS**
  - Utility-first CSS framework
  - Responsive design
  - Rapid UI development

### Database
- **MySQL with Sequelize ORM**
  - ACID compliance
  - Data integrity
  - Easy query building

## 3. Data Models
### Users Table
\\\javascript
{
  id: { type: INTEGER, primaryKey: true, autoIncrement: true },
  username: { type: STRING, unique: true, allowNull: false },
  email: { type: STRING, unique: true, allowNull: false },
  password: { type: STRING, allowNull: false },
  role: { type: ENUM('admin', 'officer', 'staff'), defaultValue: 'staff' },
  isActive: { type: BOOLEAN, defaultValue: true }
}
\\\

### Assets Table
\\\javascript
{
  id: { type: INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: STRING, allowNull: false },
  type: { type: STRING, allowNull: false },
  status: { 
    type: ENUM('available', 'in_use', 'maintenance', 'retired'),
    defaultValue: 'available'
  },
  serialNumber: { type: STRING, unique: true },
  userId: { 
    type: INTEGER,
    references: { model: 'Users', key: 'id' }
  }
}
\\\

## 4. RBAC Implementation
### Roles
1. **Admin**
   - Full system access
   - User management
   - System configuration

2. **Officer**
   - View all assets
   - Check in/out equipment
   - Generate reports

3. **Staff**
   - View assigned assets
   - Request maintenance
   - Update status

### Enforcement
- JWT-based authentication
- Protected routes
- Role-based middleware

## 5. API Logging
### Implementation
- Winston logger for server-side logging
- Morgan for HTTP request logging
- Error tracking

### Log Levels
- \error\: System errors
- \warn\: Potential issues
- \info\: Important events
- \http\: HTTP requests

## 6. Setup Instructions
### Prerequisites
- Node.js v14+
- MySQL 8.0+
- npm v6+

### Backend Setup
\\\ash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npx sequelize-cli db:migrate
npm start
\\\

### Frontend Setup
\\\ash
cd frontend
npm install
npm start
\\\

## 7. API Endpoints
### Authentication
- \POST /api/auth/register\
  - Register new user
  - Required fields: username, email, password

- \POST /api/auth/login\
  - User login
  - Returns JWT token

### Assets
- \GET /api/assets\
  - List all assets
  - Requires authentication

- \POST /api/assets\
  - Create new asset
  - Required fields: name, type

- \GET /api/assets/:id\
  - Get asset details
  - Requires authentication

## Support
For assistance, contact: support@militaryassets.com
