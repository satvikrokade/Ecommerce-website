import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ecommerce_project.settings')
django.setup()

from api.models import Product

def populate():
    products = [
        {"name": "Laptop", "description": "High performance laptop", "price": 999.99, "stock_quantity": 10, "category": "Electronics"},
        {"name": "Smartphone", "description": "Latest smartphone", "price": 699.99, "stock_quantity": 25, "category": "Electronics"},
        {"name": "Headphones", "description": "Noise cancelling headphones", "price": 199.99, "stock_quantity": 50, "category": "Accessories"},
        {"name": "Coffee Maker", "description": "Programmable coffee maker", "price": 49.99, "stock_quantity": 15, "category": "Home"},
    ]

    for prod in products:
        Product.objects.get_or_create(**prod)
        print(f"Added {prod['name']}")

if __name__ == "__main__":
    populate()
