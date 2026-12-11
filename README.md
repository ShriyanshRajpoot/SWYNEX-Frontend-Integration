# 📦 StockWise – Inventory Management System

A full-stack inventory management application designed to help businesses manage products, monitor stock levels, track inventory value, and identify low-stock items through a clean and modern dashboard.

## 🌐 Live Demo

- **Frontend:** [StockWise Live App](https://swynex-frontend-integration-nu.vercel.app/)
- **Backend API:** https://swynex-backend-api-and-database-hbdv.onrender.com
- **GitHub Repository:** [StockWise Source Code](https://github.com/ShriyanshRajpoot/SWYNEX-Frontend-Integration)

## ✨ Features

- 📊 Interactive inventory dashboard
- 📦 Add and manage products
- 📈 Monitor total products and stock units
- 💰 Track inventory value
- ⚠️ Identify low-stock products
- 🔄 Persistent product storage using MongoDB
- 📱 Responsive user interface
- 🌙 Dark mode support
- 📋 Stock adjustment and inventory reports
- 🛒 Smart order management interface

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- REST API

### Database
- MongoDB Atlas

### Deployment
- Vercel – Frontend Hosting
- Render – Backend Hosting
- MongoDB Atlas – Cloud Database

## 📸 Screenshots

### Dashboard
![StockWise Dashboard](screenshots/dashboard.png.png)

### Product Management
![Product Management](screenshots/products.png.png)

### Add Product
![Add Product](screenshots/add-product.png.png)

## ⚙️ Local Setup Instructions

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd SWYNEX-Frontend-Integration
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the frontend project root.

```env
VITE_API_URL=https://swynex-backend-api-and-database-hbdv.onrender.com/api/products
```

### 5. Start the Frontend

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

### 6. Backend Setup

Clone or navigate to the backend repository and install dependencies:

```bash
npm install
```

Configure the backend environment variables:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Start the backend:

```bash
npm start
```

Ensure MongoDB Atlas Network Access and database credentials are configured correctly.

## 🎯 Project Objective

The objective of StockWise is to provide a simple and efficient inventory management solution that helps users organize products, monitor stock availability, and maintain inventory records through a web-based application.

## 👨‍💻 Developer

Developed as a full-stack application project.

## 📄 License

This project is intended for educational and portfolio purposes.
