import os
from flask import Flask, render_template, request, jsonify, redirect, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)

if 'DATABASE_URL' in os.environ:
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ['DATABASE_URL'].replace(
        'postgres://', 'postgresql://')
else:
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///menu.db'

app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Модели
class Category(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name_ru = db.Column(db.String(100), nullable=False)
    name_en = db.Column(db.String(100), nullable=False)
    image_url = db.Column(db.String(200), nullable=False)
    items = db.relationship('MenuItem', backref='category', lazy=True)

class MenuItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    category_id = db.Column(db.Integer, db.ForeignKey('category.id'), nullable=False)
    name_ru = db.Column(db.String(100), nullable=False)
    name_en = db.Column(db.String(100), nullable=False)
    description_ru = db.Column(db.Text)
    description_en = db.Column(db.Text)
    price = db.Column(db.Float, nullable=False)
    image_url = db.Column(db.String(200), nullable=False)

with app.app_context():
    db.create_all()

def format_price(price):
    return f"{price:.0f}⃀"

@app.context_processor
def utility_processor():
    return dict(format_price=format_price)

@app.route('/')
def index():
    return redirect('/menu/ru')

@app.route('/menu/<lang>')
def categories(lang):
    categories = Category.query.all()
    return render_template('categories.html', categories=categories, lang=lang)

@app.route('/menu/<lang>/category/<int:category_id>')
def category_items(lang, category_id):
    items = MenuItem.query.filter_by(category_id=category_id).all()
    category = Category.query.get(category_id)
    return render_template('items.html', items=items, category=category, lang=lang)

@app.route('/switch_language/<lang>')
def switch_language(lang):
    # Получаем текущий URL и меняем в нем язык
    referrer = request.referrer or '/'
    if '/menu/ru' in referrer:
        new_url = referrer.replace('/menu/ru', f'/menu/{lang}')
    elif '/menu/en' in referrer:
        new_url = referrer.replace('/menu/en', f'/menu/{lang}')
    else:
        new_url = f'/menu/{lang}'
    return redirect(new_url)

# Aдмин
@app.route('/admin')
def admin():
    return render_template('admin.html')

@app.route('/api/categories', methods=['GET', 'POST'])
def handle_categories():
    if request.method == 'POST':
        data = request.json
        new_category = Category(
            name_ru=data['name_ru'],
            name_en=data['name_en'],
            image_url=data['image_url']
        )
        db.session.add(new_category)
        db.session.commit()
        return jsonify({'message': 'Category created'}), 201
    
    categories = Category.query.all()
    return jsonify([{
        'id': cat.id,
        'name_ru': cat.name_ru,
        'name_en': cat.name_en,
        'image_url': cat.image_url
    } for cat in categories])

@app.route('/api/categories/<int:category_id>', methods=['DELETE'])
def delete_category(category_id):
    category = Category.query.get(category_id)
    if category:
        db.session.delete(category)
        db.session.commit()
        return jsonify({'message': 'Category deleted'})
    return jsonify({'error': 'Category not found'}), 404

@app.route('/api/items', methods=['GET', 'POST'])
def handle_items():
    if request.method == 'POST':
        data = request.json
        new_item = MenuItem(
            category_id=data['category_id'],
            name_ru=data['name_ru'],
            name_en=data['name_en'],
            description_ru=data['description_ru'],
            description_en=data['description_en'],
            price=data['price'],
            image_url=data['image_url']
        )
        db.session.add(new_item)
        db.session.commit()
        return jsonify({'message': 'Item created'}), 201
    
    items = MenuItem.query.all()
    return jsonify([{
        'id': item.id,
        'category_id': item.category_id,
        'name_ru': item.name_ru,
        'name_en': item.name_en,
        'description_ru': item.description_ru,
        'description_en': item.description_en,
        'price': item.price,
        'image_url': item.image_url
    } for item in items])

@app.route('/api/items/<int:item_id>', methods=['DELETE'])
def delete_item(item_id):
    item = MenuItem.query.get(item_id)
    if item:
        db.session.delete(item)
        db.session.commit()
        return jsonify({'message': 'Item deleted'})
    return jsonify({'error': 'Item not found'}), 404

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)