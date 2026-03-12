# 🌊 VIBE | Premium E-commerce Experience

Welcome to **VIBE**, a sleek, high-performance e-commerce platform built with a focus on aesthetics, smooth interactions, and a dual-role management system. This project combines a robust Django backend with a modern, glassmorphic frontend.

---

## 🚀 Getting Started

### 1. Setup the Environment
Make sure you have Python installed. First, clone the project and navigate to the root directory.

### 2. Install Dependencies
Install the required packages using pip:
```bash
pip install django djangorestframework django-cors-headers
```

### 3. Initialize the Database
Run the migrations to set up your product, cart, and order tables:
```bash
python manage.py makemigrations
python manage.py migrate
```

### 4. Launch the Store
Start the development server:
```bash
python manage.py runserver
```
Visit **`http://127.0.0.1:8000/`** in your browser to start shopping!

---

## 🎭 Dual-Login System

VIBE features a seamless role-based experience:

*   **Store Admin (Owner)**:
    *   Full inventory control (Add/Delete products).
    *   Real-time stock monitoring.
    *   Order Management: Approve or Cancel customer orders with automatic stock adjustments.
*   **Customer**:
    *   Premium shopping experience with smart category filters.
    *   Dynamic cart system.
    *   Live order tracking (Watch your status change from Pending to Completed in real-time).

---

## 💎 Features at a Glance

*   **Glassmorphic Design**: A modern UI with mesh gradients and smooth animations.
*   **Real-Time Sync**: Every 3 seconds, the dashboard polls for updates so you never miss a new order or a status change.
*   **Inventory Integrity**: Order cancellations automatically "refund" stock back to the catalog.
*   **Clean API**: Built on Django REST Framework for lightning-fast data handling.

---

## 🛠️ Built With

*   **Backend**: Django & Django REST Framework
*   **Frontend**: Vanilla JavaScript, HTML5, CSS3
*   **Icons**: Font Awesome 6
*   **Typography**: Google Fonts (Outfit & Inter)

Enjoy the VIBE! 🚀
