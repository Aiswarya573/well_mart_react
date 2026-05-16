# Well Mart — Full-Stack E-Commerce

React (JS) + Flask + MySQL.

## Folder structure

```
wellmart/
├── backend/
│   ├── app.py
│   ├── routes.py
│   ├── models.py
│   ├── config.py
│   ├── schema.sql
│   └── requirements.txt
└── frontend/
    ├── package.json
    ├── public/index.html
    └── src/
        ├── index.js
        ├── App.js
        ├── components/ (Navbar, Footer, ProductCard)
        ├── pages/ (Home, Products, ProductDetails, Cart, Checkout, Login, Signup, Wishlist, AdminDashboard)
        ├── services/ (api.js, AuthContext.js, CartContext.js)
        └── styles/index.css
```

## Setup

### 1. Database (MySQL)
```bash
mysql -u root -p < backend/schema.sql
```
Or simply create a database named `wellmart` — Flask-SQLAlchemy creates the tables automatically on first run and seeds sample data.

### 2. Backend
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate    Mac/Linux: source venv/bin/activate
pip install -r requirements.txt

# set env vars (or edit config.py)
# Windows PowerShell:
$env:MYSQL_USER="root"; $env:MYSQL_PASSWORD="yourpass"; $env:MYSQL_DB="wellmart"
# Mac/Linux:
export MYSQL_USER=root MYSQL_PASSWORD=yourpass MYSQL_DB=wellmart

python app.py
```
Backend runs on http://localhost:5000

Default admin: `admin@wellmart.com` / `admin123`

### 3. Frontend
```bash
cd frontend
npm install
npm start
```
Frontend runs on http://localhost:3000

## Running in VS Code
1. Open the `wellmart` folder in VS Code.
2. Open two integrated terminals (Terminal → New Terminal, then split).
3. In one terminal: run the backend steps above.
4. In the other: run the frontend steps above.
5. Visit http://localhost:3000 in your browser.

## API Endpoints
- `POST /api/auth/signup` `/login`
- `GET /api/products?q=&category=&featured=`
- `GET /api/products/:id`
- `POST/PUT/DELETE /api/products` (admin)
- `GET /api/categories`
- `GET/POST /api/cart`, `PUT/DELETE /api/cart/:id`
- `GET/POST /api/wishlist`, `DELETE /api/wishlist/:id`
- `POST/GET /api/orders`
- `GET /api/admin/stats`, `/admin/orders`
