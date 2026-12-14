from decimal import Decimal

from django.db import transaction
from rest_framework.exceptions import ValidationError

from apps.cart.models import Cart, CartItem
from apps.inventory.models import StockMovement
from apps.orders.models import Order, OrderItem
from apps.payments.models import Payment
from apps.products.models import Product


@transaction.atomic
def create_order_from_cart(
    user,
    shipping_address,
    payment_method,
    gateway,
    payment_status,
    idempotency_key=None,
):
    cart = Cart.objects.select_for_update().filter(user=user).first()
    if not cart:
        raise ValidationError("Your cart is empty.")

    cart_items = list(
        CartItem.objects.filter(cart=cart).order_by("product_id")
    )
    if not cart_items:
        raise ValidationError("Your cart is empty.")

    products = Product.objects.select_for_update().filter(
        pk__in=[item.product_id for item in cart_items]
    ).select_related("category").in_bulk()

    subtotal = Decimal("0.00")
    for item in cart_items:
        product = products.get(item.product_id)
        if (
            not product
            or not product.is_active
            or product.approval_status != Product.ApprovalStatus.APPROVED
            or not product.category.is_active
        ):
            raise ValidationError(
                "A product in your cart is no longer available."
            )
        if item.quantity > product.stock:
            raise ValidationError(
                f"Only {product.stock} units of {product.name} are available."
            )
        subtotal += product.price * item.quantity

    order = Order.objects.create(
        user=user,
        subtotal=subtotal,
        shipping_fee=Decimal("0.00"),
        total_amount=subtotal,
        shipping_address=shipping_address,
    )

    for item in cart_items:
        product = products[item.product_id]
        OrderItem.objects.create(
            order=order,
            product=product,
            product_name=product.name,
            unit_price=product.price,
            quantity=item.quantity,
        )
        product.stock -= item.quantity
        product.save(update_fields=["stock", "updated_at"])
        StockMovement.objects.create(
            product=product,
            movement_type=StockMovement.MovementType.STOCK_OUT,
            quantity=item.quantity,
            reference=order.order_number,
            notes="Stock reserved for a customer order.",
            created_by=user,
        )

    payment = Payment.objects.create(
        order=order,
        amount=order.total_amount,
        method=payment_method,
        gateway=gateway,
        status=payment_status,
        idempotency_key=idempotency_key,
    )
    cart.items.all().delete()
    return order, payment
