# Orvanta Web Studio

### Full-Stack Dynamic Business Website & Content Management System

Orvanta Web Studio is a full-stack web application designed to provide a modern business website with a custom Content Management System (CMS). It consists of a customer-facing website, an admin dashboard, and a RESTful backend API.

The platform enables administrators to manage website content, pages, layouts, portfolio items, media, design settings, and SEO configurations through a centralized dashboard without directly modifying the application source code.


🌐 **Live Website:** https://www.orvantabd.com  
🌐 **Admin dashboard:** https://admin.orvantabd.com
📂 **GitHub Repository:** https://github.com/Fahim-Ahmeed/orvanta-web-studio
---

## 🚀 Project Overview

Orvanta Web Studio follows a monorepo architecture containing three independent applications:

- **Customer Website:** A responsive public-facing business website.
- **Admin Dashboard:** A centralized interface for managing website content and configurations.
- **Backend API:** A RESTful API responsible for authentication, authorization, database operations, and content delivery.

## 🛠️ Technology Stack

### Frontend
- Next.js
- React.js
- TypeScript
- JavaScript
- CSS / Tailwind CSS (where implemented)

### Backend
- Node.js
- Express.js
- RESTful APIs

### Database & Media
- MongoDB
- Mongoose
- Cloudinary

### Security
- Admin Authentication & Authorization
- CORS Configuration
- CSRF Origin Verification
- Login Rate Limiting
- Protected API Routes

### Development & Deployment
- Git & GitHub
- Vercel (Frontend Deployment)
- Render (Backend Deployment)

---

## ✨ Key Features

### 1. Customer Website
- Modern and responsive user interface.
- <img width="467" height="598" alt="image" src="https://github.com/user-attachments/assets/e76c6af2-3dd4-4a53-946e-0a3db398c287" />
- Dynamic website content rendering.
- Reusable and section-based components.
- Dynamic Navbar and Footer.
- Portfolio and business content presentation.
- SEO-friendly page structure.
- Responsive layouts for desktop, tablet, and mobile devices.

### 2. Admin Dashboard
-<img width="936" height="5229" alt="image" src="https://github.com/user-attachments/assets/17af6541-8033-4e0b-89e6-21d7eabc1339" />
- Centralized website management.
- Dynamic content management.
- Portfolio management.
- Client and partner management.
- Page Builder and layout management.
- Global design settings.
- Theme customization.
- SEO configuration.
- Website content publishing.

### 3. Custom Page Builder
- Section-based page architecture.
- Support for 14 customer website section renderers.
- Reusable React components.
- Dynamic page rendering.
- Section-based content management.
- Flexible page layout configuration.

### 4. Backend & API
- RESTful API architecture.
- Admin authentication and authorization.
- Protected administrative endpoints.
- Public content delivery endpoints.
- MongoDB database integration.
- Structured data management.
- API request validation and security controls.

### 5. Media Management
- Cloudinary integration.
- Image and media management.
- Dynamic media resolution.
- Reusable media components.

### 6. SEO Management
- Dynamic meta titles and descriptions.
- Canonical URL configuration.
- Open Graph metadata.
- Social sharing image configuration.
- Indexing controls.

---

## 🏗️ Project Architecture

The project uses a monorepo structure to maintain multiple applications within a single repository.

```text
orvanta-web-studio/
│
├── apps/
│   │
│   ├── customer/
│   │   └── Customer Website (Next.js)
│   │
│   ├── admin/
│   │   └── Admin Dashboard (Next.js)
│   │
│   └── api/
│       └── Backend API (Node.js + Express.js)
│
├── package.json
├── package-lock.json
└── README.md
```

### Application Communication

```text
       Customer Website
          (Next.js)
              |
              |
         REST API
              |
              |
        Backend Server
         (Express.js)
              |
       ----------------
       |              |
    MongoDB        Cloudinary
    Database       Media Storage


       Admin Dashboard
          (Next.js)
              |
              |
         REST API
              |
        Backend Server
```

---

## ⚙️ Installation & Setup

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
https://github.com/Fahim-Ahmeed/orvanta-web-studio.git
```

### 2. Navigate to the Project Directory

```bash
cd orvanta-web-studio
```

### 3. Install Dependencies

Install the dependencies according to the workspace configuration.

```bash
npm install
```

### 4. Configure Environment Variables

Create the required `.env` files for the Customer, Admin, and API applications.

Example configuration:

**Backend API (.env)**

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string

ADMIN_ORIGINS=your_admin_website_origin

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

**Customer Application (.env.local)**

```env
NEXT_PUBLIC_API_URL=your_backend_api_url
```

**Admin Application (.env.local)**

```env
NEXT_PUBLIC_API_URL=your_backend_api_url
```

Note: Environment variable names may vary depending on the actual application configuration. Refer to the application's environment configuration before running the project.

### 5. Run the Applications

Start each application using the development scripts defined in its respective `package.json`.

```bash
# Customer Website
cd apps/customer
npm run dev
```

```bash
# Admin Dashboard
cd apps/admin
npm run dev
```

```bash
# Backend API
cd apps/api
npm run dev
```

The local development ports are configured as follows:

| Application | Local URL |
|---|---|
| Customer Website | http://localhost:3000 |
| Admin Dashboard | http://localhost:3001 |
| Backend API | http://localhost:5000 |

---

## 🔐 Security Implementation

Security is an important part of the application.

Implemented security measures include:

- Admin authentication and authorization.
- Protected administrative API routes.
- CORS origin validation.
- CSRF request-origin verification.
- Login rate limiting.
- Environment-based configuration.
- Separation of public and administrative API access.

---

## 🌐 Deployment

The applications are deployed independently.

| Application | Platform |
|---|---|
| Customer Website | Vercel |
| Admin Dashboard | Vercel |
| Backend API | Render |
| Database | MongoDB Atlas / Configured MongoDB Instance |

### Production Configuration

- Configured production API endpoints.
- Managed environment variables.
- Configured allowed admin origins.
- Connected frontend applications with the production backend.
- Implemented backend health-check endpoint.

---

## 💡 Key Technical Highlights

- Monorepo architecture for managing multiple applications.
- Custom section-based Page Builder.
- Dynamic content publishing workflow.
- Reusable React component architecture.
- RESTful API integration.
- MongoDB database management.
- Secure administrative access.
- Centralized website design and SEO management.
- Independent frontend and backend deployment.

---

## 👨‍💻 Developer Contributions

Worked on full-stack development, including:

- Frontend architecture and responsive UI development.
- Admin dashboard development.
- Backend API development and integration.
- Database modeling and management.
- Dynamic page and content management.
- Authentication and security implementation.
- Media and SEO management.
- Deployment configuration and production debugging.

---

## 📌 Future Improvements

- Advanced drag-and-drop Page Builder.
- Extended analytics and reporting.
- Enhanced role-based access control.
- Automated testing and CI/CD integration.
- Additional website customization features.
- Performance monitoring and optimization.

---

## 📄 License

This project is maintained by Orvanta Web Studio.

All rights reserved unless otherwise specified.

---

**Built with modern web technologies to simplify dynamic website management.**
