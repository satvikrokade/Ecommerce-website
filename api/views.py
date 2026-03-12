from rest_framework import viewsets, status, response
from rest_framework.decorators import action
from django.db import transaction
from .models import Product, CartItem, Order, OrderItem
from .serializers import ProductSerializer, CartItemSerializer, OrderSerializer

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer

class CartViewSet(viewsets.ModelViewSet):
    queryset = CartItem.objects.all()
    serializer_class = CartItemSerializer

    def get_queryset(self):
        user_id = self.request.query_params.get('user_id')
        if user_id:
            return self.queryset.filter(user_id=user_id)
        return self.queryset

    @action(detail=False, methods=['post'])
    def add_to_cart(self, request):
        user_id = request.data.get('user_id')
        product_id = request.data.get('product_id')
        quantity = int(request.data.get('quantity', 1))

        if not user_id or not product_id:
            return response.Response({"error": "user_id and product_id are required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return response.Response({"error": "Product not found"}, status=status.HTTP_404_NOT_FOUND)

        if product.stock_quantity < quantity:
            return response.Response({"error": f"Only {product.stock_quantity} items in stock"}, status=status.HTTP_400_BAD_REQUEST)

        cart_item, created = CartItem.objects.get_or_create(
            user_id=user_id, product=product,
            defaults={'quantity': quantity}
        )

        if not created:
            cart_item.quantity += quantity
            cart_item.save()

        return response.Response(CartItemSerializer(cart_item).data, status=status.HTTP_201_CREATED)

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer

    def get_queryset(self):
        user_id = self.request.query_params.get('user_id')
        if user_id:
            return self.queryset.filter(user_id=user_id)
        return self.queryset

    @action(detail=False, methods=['post'])
    def place_order(self, request):
        user_id = request.data.get('user_id')
        if not user_id:
            return response.Response({"error": "user_id is required"}, status=status.HTTP_400_BAD_REQUEST)

        cart_items = CartItem.objects.filter(user_id=user_id)
        if not cart_items.exists():
            return response.Response({"error": "Cart is empty"}, status=status.HTTP_400_BAD_REQUEST)

        total_amount = 0
        order_items_data = []

        for item in cart_items:
            if item.product.stock_quantity < item.quantity:
                return response.Response(
                    {"error": f"Insufficient stock for {item.product.name}. Available: {item.product.stock_quantity}"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            total_amount += item.product.price * item.quantity
            order_items_data.append(item)

        with transaction.atomic():
            order = Order.objects.create(user_id=user_id, total_amount=total_amount)

            for item in order_items_data:
                OrderItem.objects.create(
                    order=order,
                    product=item.product,
                    quantity=item.quantity,
                    price=item.product.price
                )
                item.product.stock_quantity -= item.quantity
                item.product.save()

            cart_items.delete()
            return response.Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        order = self.get_object()
        if order.status != 'Pending':
            return response.Response({"error": "Only pending orders can be approved"}, status=status.HTTP_400_BAD_REQUEST)
        
        order.status = 'Completed'
        order.save()
        return response.Response(OrderSerializer(order).data)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        order = self.get_object()
        if order.status != 'Pending':
            return response.Response({"error": "Only pending orders can be cancelled"}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            for item in order.items.all():
                item.product.stock_quantity += item.quantity
                item.product.save()
            
            order.status = 'Cancelled'
            order.save()
        
        return response.Response(OrderSerializer(order).data)
