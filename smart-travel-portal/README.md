
# Pravasio – Smart Travel & Tourism Portal

Pravasio is a full-stack travel and tourism web application designed to help users explore destinations, discover tour packages, and manage their travel bookings through a simple and user-friendly platform.

The project was developed as part of my **3-month Python Full Stack Development Internship at Technosigia**, during the first month of the internship.

## 🌐 Live Demo

- **Frontend:** https://pravasio.onrender.com
- **Backend:** https://pravasio-backend.onrender.com

## ✨ Features

- **Destination Exploration:** Explore different travel destinations.
- **Tour Packages:** Browse available tour packages with details.
- **User Authentication:** Register and log in to the platform.
- **Booking Management:** Submit and manage travel bookings.
- **Demo Payment System:** Simulated payment workflow for demonstration.
- **Favorites:** Save preferred destinations.
- **Admin Dashboard:** Manage destinations, packages, bookings, and other platform data.
- **REST API Integration:** Connect the React frontend with the Django backend.
- **Android App:** Android package created using Trusted Web Activity (TWA).

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, HTML5, CSS3 |
| Backend | Python, Django, Django REST Framework |
| Database | PostgreSQL, Neon PostgreSQL |
| Database Tool | pgAdmin |
| Version Control | Git, GitHub |
| Deployment | Render |
| Android | Trusted Web Activity (TWA) |

## 🏗️ Application Architecture

```text
              PRAVASIO
                  |
          React.js Frontend
                  |
             REST APIs
                  |
          Django Backend
                  |
             PostgreSQL
```

## ⚙️ Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sarthakjejurkar7038-lab/Technosigia-internship.git
```

### 2. Navigate to the Project Folder

```bash
cd Technosigia-internship/smart-travel-portal
```

### 3. Frontend Setup

Navigate to the frontend directory, install dependencies, and start the development server.

```bash
npm install
npm run dev
```

### 4. Backend Setup

Navigate to the backend directory and create a virtual environment.

```bash
python -m venv venv
```

Activate the virtual environment.

**Windows:**
```bash
venv\Scripts\activate
```

Install dependencies if a `requirements.txt` file is available.

```bash
pip install -r requirements.txt
```

Run database migrations and start the Django development server.

```bash
python manage.py migrate
python manage.py runserver
```

*Note: Configure the required database settings and environment variables before running the backend.*

## 🔮 Future Enhancements

The following features are planned for future development:

- Smart Trip Planner
- Travel Budget Estimator
- Smart Destination Recommendations
- Route Optimization
- Intelligent Packing Assistant
- Group Expense Splitter
- Travel Safety Companion

## 🎓 Learning Outcomes

Through this project, I gained practical experience in:

- Building responsive frontend interfaces using React.js.
- Developing backend applications using Python and Django.
- Creating and integrating REST APIs.
- Working with PostgreSQL databases.
- Managing code using Git and GitHub.
- Deploying full-stack applications.

## 👨‍💻 Developer

**Sarthak Jejurkar**

[GitHub Profile](https://github.com/sarthakjejurkar7038-lab)

---

*Developed as part of my Python Full Stack Development Internship at Technosigia.*
