from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
import jwt
import datetime
from models import db, User, Product, Category, CartItem, WishlistItem, Order, OrderItem
from config import Config

api = Blueprint("api", __name__)

def make_token(user):
    payload = {
        "id": user.id,
        "email": user.email,
        "is_admin": user.is_admin,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7),
    }
    return jwt.encode(payload, Config.JWT_SECRET, algorithm="HS256")

def auth_required(admin=False):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            token = request.headers.get("Authorization", "").replace("Bearer ", "")
            if not token:
                return jsonify({"error": "Token missing"}), 401
            try:
                data = jwt.decode(token, Config.JWT_SECRET, algorithms=["HS256"])
            except Exception:
                return jsonify({"error": "Invalid token"}), 401
            if admin and not data.get("is_admin"):
                return jsonify({"error": "Admin required"}), 403
            request.user = data
            return fn(*args, **kwargs)
        return wrapper
    return decorator

@api.route("/auth/signup", methods=["POST"])
def signup():
    data = request.json
    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"error": "Email already registered"}), 400
    user = User(
        name=data["name"],
        email=data["email"],
        password=generate_password_hash(data["password"]),
    )
    db.session.add(user)
    db.session.commit()
    return jsonify({"token": make_token(user), "user": {"id": user.id, "name": user.name, "email": user.email, "is_admin": user.is_admin}})

@api.route("/auth/login", methods=["POST"])
def login():
    data = request.json
    user = User.query.filter_by(email=data["email"]).first()
    if not user or not check_password_hash(user.password, data["password"]):
        return jsonify({"error": "Invalid credentials"}), 401
    return jsonify({"token": make_token(user), "user": {"id": user.id, "name": user.name, "email": user.email, "is_admin": user.is_admin}})

@api.route("/categories", methods=["GET"])
def list_categories():
    cats = Category.query.all()
    return jsonify([{"id": c.id, "name": c.name, "image": c.image} for c in cats])

@api.route("/products", methods=["GET"])
def list_products():
    q = request.args.get("q", "")
    cat = request.args.get("category")
    featured = request.args.get("featured")
    query = Product.query
    if q:
        query = query.filter(Product.name.ilike(f"%{q}%"))
    if cat:
        query = query.filter_by(category_id=cat)
    if featured:
        query = query.filter_by(featured=True)
    return jsonify([p.to_dict() for p in query.all()])

@api.route("/products/<int:pid>", methods=["GET"])
def product_detail(pid):
    p = Product.query.get_or_404(pid)
    return jsonify(p.to_dict())

@api.route("/products", methods=["POST"])
@auth_required(admin=True)
def create_product():
    d = request.json
    p = Product(
        name=d["name"], description=d.get("description"), price=d["price"],
        stock=d.get("stock", 0), image=d.get("image"),
        featured=d.get("featured", False), category_id=d.get("category_id"),
    )
    db.session.add(p)
    db.session.commit()
    return jsonify(p.to_dict())

@api.route("/products/<int:pid>", methods=["PUT"])
@auth_required(admin=True)
def update_product(pid):
    p = Product.query.get_or_404(pid)
    d = request.json
    for f in ["name", "description", "price", "stock", "image", "featured", "category_id"]:
        if f in d:
            setattr(p, f, d[f])
    db.session.commit()
    return jsonify(p.to_dict())

@api.route("/products/<int:pid>", methods=["DELETE"])
@auth_required(admin=True)
def delete_product(pid):
    p = Product.query.get_or_404(pid)
    db.session.delete(p)
    db.session.commit()
    return jsonify({"ok": True})

@api.route("/cart", methods=["GET"])
@auth_required()
def get_cart():
    items = CartItem.query.filter_by(user_id=request.user["id"]).all()
    return jsonify([{"id": i.id, "quantity": i.quantity, "product": i.product.to_dict()} for i in items])

@api.route("/cart", methods=["POST"])
@auth_required()
def add_cart():
    d = request.json
    existing = CartItem.query.filter_by(user_id=request.user["id"], product_id=d["product_id"]).first()
    if existing:
        existing.quantity += d.get("quantity", 1)
    else:
        db.session.add(CartItem(user_id=request.user["id"], product_id=d["product_id"], quantity=d.get("quantity", 1)))
    db.session.commit()
    return jsonify({"ok": True})

@api.route("/cart/<int:cid>", methods=["PUT"])
@auth_required()
def update_cart(cid):
    item = CartItem.query.get_or_404(cid)
    if item.user_id != request.user["id"]:
        return jsonify({"error": "Forbidden"}), 403
    item.quantity = request.json.get("quantity", item.quantity)
    db.session.commit()
    return jsonify({"ok": True})

@api.route("/cart/<int:cid>", methods=["DELETE"])
@auth_required()
def remove_cart(cid):
    item = CartItem.query.get_or_404(cid)
    if item.user_id != request.user["id"]:
        return jsonify({"error": "Forbidden"}), 403
    db.session.delete(item)
    db.session.commit()
    return jsonify({"ok": True})

@api.route("/wishlist", methods=["GET"])
@auth_required()
def get_wishlist():
    items = WishlistItem.query.filter_by(user_id=request.user["id"]).all()
    return jsonify([{"id": i.id, "product": i.product.to_dict()} for i in items])

@api.route("/wishlist", methods=["POST"])
@auth_required()
def add_wishlist():
    pid = request.json["product_id"]
    if not WishlistItem.query.filter_by(user_id=request.user["id"], product_id=pid).first():
        db.session.add(WishlistItem(user_id=request.user["id"], product_id=pid))
        db.session.commit()
    return jsonify({"ok": True})

@api.route("/wishlist/<int:wid>", methods=["DELETE"])
@auth_required()
def remove_wishlist(wid):
    item = WishlistItem.query.get_or_404(wid)
    if item.user_id != request.user["id"]:
        return jsonify({"error": "Forbidden"}), 403
    db.session.delete(item)
    db.session.commit()
    return jsonify({"ok": True})

@api.route("/orders", methods=["POST"])
@auth_required()
def place_order():
    d = request.json
    cart = CartItem.query.filter_by(user_id=request.user["id"]).all()
    if not cart:
        return jsonify({"error": "Cart empty"}), 400
    total = sum(i.product.price * i.quantity for i in cart)
    order = Order(user_id=request.user["id"], total=total, address=d.get("address"))
    db.session.add(order)
    db.session.flush()
    for i in cart:
        db.session.add(OrderItem(order_id=order.id, product_id=i.product_id, quantity=i.quantity, price=i.product.price))
        db.session.delete(i)
    db.session.commit()
    return jsonify({"id": order.id, "total": total})

@api.route("/orders", methods=["GET"])
@auth_required()
def my_orders():
    orders = Order.query.filter_by(user_id=request.user["id"]).order_by(Order.created_at.desc()).all()
    return jsonify([{
        "id": o.id, "total": o.total, "status": o.status, "address": o.address,
        "created_at": o.created_at.isoformat(),
        "items": [{"name": it.product.name, "quantity": it.quantity, "price": it.price} for it in o.items],
    } for o in orders])

@api.route("/admin/orders", methods=["GET"])
@auth_required(admin=True)
def all_orders():
    orders = Order.query.order_by(Order.created_at.desc()).all()
    return jsonify([{
        "id": o.id, "user_id": o.user_id, "total": o.total, "status": o.status,
        "created_at": o.created_at.isoformat(),
    } for o in orders])

@api.route("/admin/stats", methods=["GET"])
@auth_required(admin=True)
def stats():
    return jsonify({
        "users": User.query.count(),
        "products": Product.query.count(),
        "orders": Order.query.count(),
        "revenue": db.session.query(db.func.sum(Order.total)).scalar() or 0,
    })
