# WSL2 Docker Setup Guide for Construction CRM

## Prerequisites Check

Run these commands to verify your environment:

```bash
# Check WSL version
wsl --list --verbose

# Check you're in WSL2
uname -a
```

## Option 1: Docker Desktop (Easiest)

### 1. Install Docker Desktop for Windows
- Download: https://www.docker.com/products/docker-desktop
- Run installer
- Enable "Use WSL 2 instead of Hyper-V"
- Restart computer if prompted

### 2. Enable WSL Integration
- Open Docker Desktop
- Settings → Resources → WSL Integration
- Enable for your distro
- Apply & Restart

### 3. Verify in WSL2
```bash
docker --version
docker-compose --version
```

## Option 2: Docker Engine in WSL2 (No Docker Desktop)

### 1. Update packages
```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg lsb-release
```

### 2. Add Docker's official GPG key
```bash
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
```

### 3. Set up repository
```bash
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
```

### 4. Install Docker Engine
```bash
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

### 5. Start Docker service
```bash
sudo service docker start
```

### 6. Add your user to docker group (optional, to avoid sudo)
```bash
sudo usermod -aG docker $USER
```

Log out and back in for group changes to take effect.

---

## Starting the Construction CRM

Once Docker is installed, follow these steps:

### 1. Navigate to project directory
```bash
cd /home/kenneth/crm
```

### 2. Check Docker is running
```bash
docker ps
```

### 3. Build and start all services
```bash
# Build images (first time only)
docker-compose build

# Start all services in background
docker-compose up -d
```

This starts:
- PostgreSQL (database)
- Redis (cache/message broker)
- Django backend
- Celery worker
- Next.js frontend

### 4. Check service status
```bash
# View running containers
docker-compose ps

# View logs
docker-compose logs

# View logs for specific service
docker-compose logs backend
docker-compose logs frontend
```

### 5. Run database migrations
```bash
docker-compose exec backend python manage.py migrate
```

### 6. Create superuser for Django admin
```bash
docker-compose exec backend python manage.py createsuperuser
```

Follow prompts to set:
- Email (username)
- Username
- First name
- Last name
- Password

### 7. Access the applications

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Django Admin**: http://localhost:8000/admin
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

### 8. Verify everything works

```bash
# Check backend health
curl http://localhost:8000/admin/

# Check database connection
docker-compose exec backend python manage.py dbshell
# Type \dt to see tables, \q to quit
```

---

## Common Commands

### Service Management
```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# Restart a service
docker-compose restart backend

# View logs (follow mode)
docker-compose logs -f

# Execute commands in container
docker-compose exec backend python manage.py shell
```

### Database Operations
```bash
# Run migrations
docker-compose exec backend python manage.py migrate

# Create migrations
docker-compose exec backend python manage.py makemigrations

# Access PostgreSQL shell
docker-compose exec db psql -U postgres -d construction_crm

# Backup database
docker-compose exec db pg_dump -U postgres construction_crm > backup.sql
```

### Development Workflow
```bash
# Install new Python package
docker-compose exec backend pip install package-name
docker-compose exec backend pip freeze > requirements.txt

# Install new npm package in frontend
docker-compose exec frontend npm install package-name

# Rebuild after requirements change
docker-compose up -d --build
```

---

## Troubleshooting

### Port already in use
```bash
# Check what's using a port
sudo lsof -i :8000

# Kill process
sudo kill -9 <PID>
```

### Docker service not starting in WSL2
```bash
# Start Docker service manually
sudo service docker start

# Check status
sudo service docker status
```

### Permission denied errors
```bash
# Fix Docker socket permissions
sudo chmod 666 /var/run/docker.sock
```

### Database connection errors
```bash
# Check PostgreSQL is running
docker-compose ps db

# View database logs
docker-compose logs db

# Restart database
docker-compose restart db
```

### Frontend not hot-reloading
```bash
# Restart frontend with logs
docker-compose restart frontend
docker-compose logs -f frontend
```

### Clear everything and start fresh
```bash
# Stop and remove containers, networks, volumes
docker-compose down -v

# Remove images
docker-compose down --rmi all

# Start fresh
docker-compose up -d --build
```

---

## Next Steps After Setup

1. ✅ Verify all containers are running
2. ✅ Access Django admin and login
3. ✅ Create test data (Company, Project, Tasks)
4. 📝 Start building API endpoints
5. 📝 Build frontend UI components

---

## Tips for WSL2 Development

### Performance
- Keep project files in WSL2 filesystem (`/home/kenneth/`), not Windows (`/mnt/c/`)
- This is much faster for Docker

### VS Code Integration
```bash
# Open project in VS Code from WSL
code .
```

Install VS Code extensions:
- Remote - WSL
- Docker
- Python
- ES7+ React/Redux/React-Native snippets

### Resource Limits
Docker Desktop Settings → Resources:
- CPUs: 4+ recommended
- Memory: 8GB+ recommended
- Swap: 2GB

---

## Quick Reference

```bash
# Start everything
docker-compose up -d

# Stop everything
docker-compose down

# View status
docker-compose ps

# View logs
docker-compose logs -f

# Run migrations
docker-compose exec backend python manage.py migrate

# Access Django shell
docker-compose exec backend python manage.py shell

# Access database
docker-compose exec db psql -U postgres construction_crm
```
