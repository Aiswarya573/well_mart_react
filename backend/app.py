from flask import Flask
from flask_cors import CORS
from config import Config
from models import db, Category, Product, User
from routes import api
from werkzeug.security import generate_password_hash

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app)
    db.init_app(app)
    app.register_blueprint(api, url_prefix="/api")
    with app.app_context():
        db.create_all()
        seed()
    return app

def seed():
    if Category.query.count() > 0:
        return
    cats = [
        Category(name="Electronics", image="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600"),
        Category(name="Fashion", image="https://images.unsplash.com/photo-1445205170230-053b83016050?w=600"),
        Category(name="Home", image="https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=600"),
        Category(name="Beauty", image="https://images.unsplash.com/photo-1522335789203-aaa6e3c97e4f?w=600"),
    ]
    db.session.add_all(cats)
    db.session.flush()
    products = [
        Product(name="Wireless Headphones", description="Premium noise-cancelling headphones", price=129.99, stock=50, image="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600", featured=True, category_id=cats[0].id),
        Product(name="Smart Watch", description="Fitness tracker with heart-rate monitor", price=199.99, stock=30, image="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600", featured=True, category_id=cats[0].id),
        Product(name="Laptop Pro", description="14-inch ultrabook with 16GB RAM", price=1299.0, stock=10, image="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600", featured=True, category_id=cats[0].id),
        Product(name="Leather Jacket", description="Genuine leather biker jacket", price=249.0, stock=20, image="https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600", featured=True, category_id=cats[1].id),
        Product(name="Running Shoes", description="Lightweight breathable runners", price=89.99, stock=40, image="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", category_id=cats[1].id),
        Product(name="Coffee Maker", description="12-cup programmable brewer", price=79.0, stock=25, image="https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600", category_id=cats[2].id),
        Product(name="Skincare Set", description="Complete day & night routine", price=59.0, stock=35, image="https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600", featured=True, category_id=cats[3].id),
        Product(name="Backpack", description="Travel backpack with USB port", price=49.0, stock=60, image="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600", category_id=cats[1].id),
    ]
    db.session.add_all(products)
    admin = User(name="Admin", email="admin@wellmart.com", password=generate_password_hash("admin123"), is_admin=True)
    db.session.add(admin)
    db.session.commit()

if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)