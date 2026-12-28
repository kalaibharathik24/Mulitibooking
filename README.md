# WanderStay — Dynamic Multi-Service Booking Website

A clean starter project based on your uploaded `multi-service-bookin.zip` and the visual reference.
The old archive already contained a partial Django REST API and React screens, but it also included
an unrelated Express server, duplicated frontend files, `node_modules`, and placeholder database
credentials. This package keeps the requested stack only:

- React + Vite frontend
- Django + Django REST Framework backend
- MySQL database
- JWT registration/login
- Dynamic Barber Shop, Hotels, Function Halls catalogue
- Booking/reservation flow
- Admin dashboard for service CRUD and booking status management
- Django Admin as an additional admin interface

## 1. Requirements

Install:
- Python 3.11 or 3.12
- Node.js LTS (Node 20 or 22 recommended)
- MySQL Server 8.x
- MySQL Workbench (optional GUI)

## 2. Create the MySQL database

Open MySQL Workbench, connect to your local MySQL server, open a SQL tab and run:

```sql
CREATE DATABASE wanderstay_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER 'wanderstay_user'@'localhost' IDENTIFIED BY 'ChangeThis_WanderStay_123!';
GRANT ALL PRIVILEGES ON wanderstay_db.* TO 'wanderstay_user'@'localhost';
FLUSH PRIVILEGES;
```

You may instead use your existing MySQL `root` user. If so, update `backend/.env`.

## 3. Backend setup — PowerShell (VS Code terminal)

Open the extracted `WanderStay_Dynamic_Multi_Service_Booking` folder in VS Code.
Open Terminal → New Terminal, then run each command separately:

```powershell
cd backend
py -3.12 -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

If PowerShell blocks activation, run this once in that terminal:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

Copy `backend/.env.example` to `backend/.env`, then edit the MySQL name/user/password.
Example:

```env
DB_NAME=wanderstay_db
DB_USER=wanderstay_user
DB_PASSWORD=ChangeThis_WanderStay_123!
DB_HOST=127.0.0.1
DB_PORT=3306
DJANGO_SECRET_KEY=replace-this-with-a-long-random-secret
```

Run migrations and create the admin account:

```powershell
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py seed_services
python manage.py runserver 8000
```

Backend API: http://127.0.0.1:8000/api/
Django admin: http://127.0.0.1:8000/admin/

Keep this terminal running.

### If `py -3.12` is not available
Use `python -m venv venv` instead.

### If `mysqlclient` fails to install on Windows
Install the Microsoft C++ Build Tools and retry, or use Python 3.12 with the matching wheel.
Do not install or run the old Express `server.js`; this project is Django-only.

## 4. Frontend setup — open a SECOND terminal

From the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL Vite prints, normally http://localhost:5173.

## 5. Admin dashboard

1. Start the Django backend.
2. Log in to the frontend with the superuser username/password created using `createsuperuser`.
3. The Admin link appears for staff accounts.
4. Admin can add, edit, delete services and update booking status.
5. The built-in Django admin is also available at `/admin/`.

## 6. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register/` | Create customer account |
| POST | `/api/auth/login/` | Obtain JWT tokens |
| GET | `/api/auth/me/` | Current logged-in user |
| GET | `/api/services/` | List active services |
| GET | `/api/services/?category=hotel` | Filter services |
| POST/PUT/PATCH/DELETE | `/api/services/` | Admin service management |
| GET/POST | `/api/bookings/` | View own bookings / create booking |
| PATCH | `/api/bookings/{id}/` | Cancel own booking or admin status update |

## 7. Notes

- The frontend sends JWT access tokens to protected API endpoints.
- Customers can see only their own bookings.
- Staff users can manage all bookings and services.
- The service catalogue is loaded from MySQL through Django; the sample seed command inserts demo listings.
- Replace sample descriptions and image URLs with your real business data.
- For production deployment, set `DEBUG=False`, configure allowed hosts, HTTPS, secure secrets, email verification, payment gateway, rate limiting, and backups.
