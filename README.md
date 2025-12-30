# Construction Management CRM

A modern, full-stack Construction Management CRM built to rival industry leaders like Procore, Buildertrend, and CoConstruct. Designed for general contractors with comprehensive features for project management, document control, budget tracking, and team collaboration.

## Features

### Core Modules

- **Project Management**
  - Project tracking with Gantt charts and milestones
  - Task management with dependencies
  - Progress tracking and completion percentages
  - Multi-project dashboard

- **Document Management**
  - RFIs (Requests for Information)
  - Submittals with approval workflows
  - Document versioning and categorization
  - Daily construction logs with photo support

- **Budget & Cost Tracking**
  - CSI MasterFormat compatible cost codes
  - Budget vs. actual tracking
  - Change order management
  - Invoice generation and tracking

- **Team & Subcontractor Management**
  - Company and contact management
  - Team/crew organization
  - Role-based access control
  - Multi-company collaboration

## Tech Stack

### Frontend
- **Next.js 14** (App Router, TypeScript)
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Beautiful, accessible components
- **React Query** - Server state management
- **Zustand** - Client state management

### Backend
- **Django 6.0** - Robust web framework
- **Django REST Framework** - RESTful API
- **PostgreSQL** - Relational database
- **Redis** - Caching and message broker
- **Celery** - Background task processing
- **JWT Authentication** - Secure token-based auth

### DevOps
- **Docker & Docker Compose** - Containerization
- **PostgreSQL 16** - Production database
- **Redis 7** - Cache and task queue

## Project Structure

```
crm/
├── frontend/               # Next.js application
│   ├── app/               # Next.js app directory
│   ├── components/        # React components
│   │   └── ui/           # shadcn/ui components
│   ├── lib/              # Utility functions
│   └── public/           # Static assets
│
├── backend/               # Django application
│   ├── config/           # Django settings
│   ├── core/             # User model and base classes
│   ├── projects/         # Project & task management
│   ├── documents/        # Document, RFI, submittal management
│   ├── budget/           # Budget, cost codes, invoices
│   ├── teams/            # Companies, teams, contacts
│   ├── media/            # User-uploaded files
│   └── staticfiles/      # Collected static files
│
└── docker-compose.yml     # Docker orchestration
```

## Getting Started

### Prerequisites

- Docker and Docker Compose
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd crm
   ```

2. **Start the services**
   ```bash
   docker-compose up -d
   ```

   This will start:
   - PostgreSQL database (port 5432)
   - Redis (port 6379)
   - Django backend (port 8000)
   - Next.js frontend (port 3000)
   - Celery worker

3. **Run database migrations**
   ```bash
   docker-compose exec backend python manage.py migrate
   ```

4. **Create a superuser**
   ```bash
   docker-compose exec backend python manage.py createsuperuser
   ```

5. **Access the applications**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000/api/
   - Django Admin: http://localhost:8000/admin/

### Development Setup (Without Docker)

#### Backend Setup

1. **Create virtual environment**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Run migrations**
   ```bash
   python manage.py migrate
   ```

5. **Create superuser**
   ```bash
   python manage.py createsuperuser
   ```

6. **Start development server**
   ```bash
   python manage.py runserver
   ```

#### Frontend Setup

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

## Database Models

### Core Models
- **User** - Custom user model with roles (Admin, PM, Supervisor, Contractor, etc.)
- **BaseModel** - Abstract base with timestamps and audit fields

### Teams Module
- **Company** - General contractors, subcontractors, suppliers, clients
- **Team** - Crew organization with members
- **Contact** - Individual contacts within companies

### Projects Module
- **Project** - Main project entity with status, budget, location
- **Task** - Project tasks with dependencies, assignments, progress
- **Milestone** - Key project milestones

### Budget Module
- **CostCode** - CSI MasterFormat compatible cost codes
- **Budget** - Project budget with contingency
- **BudgetItem** - Line items with actual vs. estimated costs
- **ChangeOrder** - Scope change tracking with approvals
- **Invoice** - Billing and payment tracking

### Documents Module
- **DocumentCategory** - Hierarchical document organization
- **Document** - File uploads with versioning
- **RFI** - Request for Information workflow
- **Submittal** - Material/equipment submittal process
- **DailyLog** - Daily construction logs with weather, labor, photos

## API Documentation

Once the backend is running, access the auto-generated API documentation:
- Swagger UI: http://localhost:8000/api/schema/swagger-ui/
- ReDoc: http://localhost:8000/api/schema/redoc/

## Environment Variables

### Backend (.env)
```env
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=construction_crm
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://localhost:3000

CELERY_BROKER_URL=redis://localhost:6379/0
REDIS_URL=redis://localhost:6379/1
```

### Frontend
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Key Features & Differentiators

### vs. Procore
- **Simpler UX** - Modern, intuitive interface
- **Affordable pricing** - No enterprise lock-in
- **Faster performance** - Built on modern stack

### vs. Buildertrend
- **Better mobile experience** - PWA support
- **Real-time collaboration** - Live updates
- **Open architecture** - API-first design

### vs. CoConstruct
- **More powerful** - Enterprise-grade features
- **Flexible workflows** - Customizable to your process
- **Better reporting** - Advanced analytics

## Development Roadmap

### Phase 1 (Current)
- [x] Project structure
- [x] Database models
- [x] Django admin
- [ ] REST API endpoints
- [ ] JWT authentication
- [ ] Basic frontend layout

### Phase 2
- [ ] Project management UI
- [ ] Document upload/management
- [ ] Budget tracking interface
- [ ] Team management UI

### Phase 3
- [ ] Gantt chart visualization
- [ ] Real-time notifications
- [ ] Mobile app (React Native)
- [ ] Advanced reporting

### Phase 4
- [ ] AI-powered insights
- [ ] Automated workflows
- [ ] Integration marketplace
- [ ] White-label options

## Contributing

This is a private project, but contributions are welcome.

## License

Proprietary - All rights reserved

## Support

For issues and questions, please open an issue in the repository.

---

Built with ❤️ for the construction industry
