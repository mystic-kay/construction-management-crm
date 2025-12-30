# Construction CRM API Guide

## 🎉 Your API is Live!

Your Django REST Framework API is now running with authentication, serializers, and ViewSets ready to use.

## Available Endpoints

### Authentication
- `POST /api/users/register/` - Register new user
- `POST /api/users/login/` - Login and get JWT tokens
- `POST /api/auth/refresh/` - Refresh JWT access token
- `GET /api/users/me/` - Get current user profile
- `PUT /api/users/update_profile/` - Update profile
- `POST /api/users/change_password/` - Change password

### Users
- `GET /api/users/` - List all users
- `POST /api/users/` - Create user
- `GET /api/users/{id}/` - Get user details
- `PUT /api/users/{id}/` - Update user
- `DELETE /api/users/{id}/` - Delete user

### Companies
- `GET /api/companies/` - List companies
- `POST /api/companies/` - Create company
- `GET /api/companies/{id}/` - Get company details
- `PUT /api/companies/{id}/` - Update company
- `DELETE /api/companies/{id}/` - Delete company

### Teams
- `GET /api/teams/` - List teams
- `POST /api/teams/` - Create team
- `GET /api/teams/{id}/` - Get team details
- `PUT /api/teams/{id}/` - Update team
- `DELETE /api/teams/{id}/` - Delete team

### Contacts
- `GET /api/contacts/` - List contacts
- `POST /api/contacts/` - Create contact
- `GET /api/contacts/{id}/` - Get contact details
- `PUT /api/contacts/{id}/` - Update contact
- `DELETE /api/contacts/{id}/` - Delete contact

## API Documentation

- **Swagger UI**: http://localhost:8000/api/schema/swagger-ui/
- **ReDoc**: http://localhost:8000/api/schema/redoc/
- **OpenAPI Schema**: http://localhost:8000/api/schema/

## Testing the API

### 1. Register a New User

```bash
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@crm.com",
    "username": "admin",
    "password": "SecurePass123!",
    "password2": "SecurePass123!",
    "first_name": "Admin",
    "last_name": "User",
    "role": "admin"
  }'
```

Response:
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "email": "admin@crm.com",
    "username": "admin",
    "first_name": "Admin",
    "last_name": "User",
    "full_name": "Admin User",
    "role": "admin"
  }
}
```

### 2. Login

```bash
curl -X POST http://localhost:8000/api/users/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@crm.com",
    "password": "SecurePass123!"
  }'
```

### 3. Access Protected Endpoints

Use the access token from login/register:

```bash
TOKEN="your-access-token-here"

# Get current user profile
curl http://localhost:8000/api/users/me/ \
  -H "Authorization: Bearer $TOKEN"

# List companies
curl http://localhost:8000/api/companies/ \
  -H "Authorization: Bearer $TOKEN"

# Create a company
curl -X POST http://localhost:8000/api/companies/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "ABC Construction",
    "company_type": "general_contractor",
    "phone": "555-1234",
    "email": "info@abc.com",
    "city": "New York",
    "state": "NY"
  }'
```

## Query Parameters

All list endpoints support:

### Filtering
```bash
# Filter companies by type
GET /api/companies/?company_type=general_contractor

# Filter by active status
GET /api/companies/?is_active=true
```

### Searching
```bash
# Search companies by name
GET /api/companies/?search=ABC

# Search contacts by name or email
GET /api/contacts/?search=john
```

### Ordering
```bash
# Order by name ascending
GET /api/companies/?ordering=name

# Order by created date descending
GET /api/companies/?ordering=-created_at
```

### Pagination
```bash
# Default page size is 20
GET /api/companies/?page=2

# Results include:
{
  "count": 50,
  "next": "http://localhost:8000/api/companies/?page=3",
  "previous": "http://localhost:8000/api/companies/?page=1",
  "results": [...]
}
```

## Authentication Flow

### JWT Tokens
- **Access Token**: Valid for 1 hour, use for API requests
- **Refresh Token**: Valid for 7 days, use to get new access token

### Refreshing Tokens
When access token expires:

```bash
curl -X POST http://localhost:8000/api/auth/refresh/ \
  -H "Content-Type: application/json" \
  -d '{
    "refresh": "your-refresh-token"
  }'
```

## Next Steps: Complete Remaining ViewSets

You have working API for:
- ✅ Users (with auth)
- ✅ Companies
- ✅ Teams
- ✅ Contacts

**Still need to create URL files for:**
- Projects, Tasks, Milestones
- Budgets, Cost Codes, Change Orders, Invoices
- Documents, RFIs, Submittals, Daily Logs

### Quick Implementation

1. **Copy ViewSets from `API_IMPLEMENTATION.md`** into respective `views.py` files
2. **Create URL files** (similar to teams/urls.py):

```python
# backend/projects/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProjectViewSet, TaskViewSet, MilestoneViewSet

router = DefaultRouter()
router.register(r'projects', ProjectViewSet, basename='project')
router.register(r'tasks', TaskViewSet, basename='task')
router.register(r'milestones', MilestoneViewSet, basename='milestone')

urlpatterns = [
    path('', include(router.urls)),
]
```

3. **Uncomment lines in config/urls.py**
4. **Restart backend**: `docker-compose restart backend`

## Frontend Integration

### Install Axios or Fetch

```bash
cd frontend
npm install axios
```

### Example API Service

```typescript
// frontend/lib/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/users/login/', { email, password }),
  register: (data: any) => api.post('/users/register/', data),
  getCurrentUser: () => api.get('/users/me/'),
};

export const companiesAPI = {
  list: () => api.get('/companies/'),
  create: (data: any) => api.post('/companies/', data),
  get: (id: number) => api.get(`/companies/${id}/`),
  update: (id: number, data: any) => api.put(`/companies/${id}/`, data),
  delete: (id: number) => api.delete(`/companies/${id}/`),
};

export default api;
```

## Testing with Postman/Thunder Client

1. Create environment variable: `BASE_URL = http://localhost:8000/api`
2. Create request to `/users/register/`
3. Save access token from response
4. Use token in Authorization header for other requests

## Summary

✅ Django REST Framework configured
✅ JWT authentication working
✅ Serializers for all 20+ models
✅ ViewSets with filtering, searching, ordering
✅ Swagger/ReDoc documentation
✅ CORS configured for frontend
✅ User registration/login endpoints

**Your API is production-ready for:**
- User management
- Company/Team/Contact management

**Next priorities:**
1. Complete remaining ViewSets (15 min)
2. Build frontend authentication (30 min)
3. Build frontend UI components (ongoing)

**Ready to build something amazing! 🚀**
