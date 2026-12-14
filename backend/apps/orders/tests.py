from decimal import Decimal

from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.cart.models import Cart, CartItem
from apps.categories.models import Category
from apps.inventory.models import StockMovement
from apps.orders.models import Order, OrderItem
from apps.payments.models import Payment
from apps.products.models import Product


class CustomerCheckoutTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="checkout-customer",
            email="checkout@example.com",
            password="SecurePass123!",
            role=User.Role.CUSTOMER,
        )
        self.category = Category.objects.create(name="Checkout Electronics")
        self.product = Product.objects.create(
            category=self.category,
            name="Checkout Test Product",
            sku="CHECKOUT-TEST-001",
            price=Decimal("12.50"),
            stock=10,
            approval_status=Product.ApprovalStatus.APPROVED,
        )
        self.cart = Cart.objects.create(user=self.user)
        CartItem.objects.create(
            cart=self.cart,
            product=self.product,
            quantity=3,
        )
        self.client = APIClient()
        self.client.force_authenticate(self.user)
        self.checkout_data = {
            "shipping_address": "10 Market Street, Test City",
            "payment_method": "COD",
        }

    def test_cod_checkout_persists_order_and_reserves_stock(self):
        response = self.client.post(
            "/api/orders/",
            self.checkout_data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total_amount"], "37.50")
        self.assertEqual(Product.objects.get(pk=self.product.pk).stock, 7)
        self.assertFalse(CartItem.objects.filter(cart=self.cart).exists())
        self.assertEqual(self.user.orders.count(), 1)
        self.assertEqual(
            Payment.objects.get().method,
            Payment.Method.COD,
        )
        self.assertEqual(
            StockMovement.objects.get().movement_type,
            StockMovement.MovementType.STOCK_OUT,
        )

    def test_online_payment_is_rejected_without_creating_order(self):
        response = self.client.post(
            "/api/orders/",
            {
                **self.checkout_data,
                "payment_method": "CARD",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.user.orders.count(), 0)
        self.assertEqual(Product.objects.get(pk=self.product.pk).stock, 10)
        self.assertTrue(CartItem.objects.filter(cart=self.cart).exists())


class SellerOrderVisibilityTests(TestCase):
    def test_seller_receives_only_their_order_items_and_value(self):
        customer = User.objects.create_user(
            username="order-customer",
            email="order-customer@example.com",
            password="SecurePass123!",
            role=User.Role.CUSTOMER,
        )
        seller = User.objects.create_user(
            username="seller-one",
            email="seller-one@example.com",
            password="SecurePass123!",
            role=User.Role.SELLER,
        )
        other_seller = User.objects.create_user(
            username="seller-two",
            email="seller-two@example.com",
            password="SecurePass123!",
            role=User.Role.SELLER,
        )
        category = Category.objects.create(name="Seller Order Category")
        own_product = Product.objects.create(
            seller=seller,
            category=category,
            name="Own Product",
            sku="SELLER-OWN-001",
            price=Decimal("10.00"),
            stock=5,
        )
        other_product = Product.objects.create(
            seller=other_seller,
            category=category,
            name="Other Product",
            sku="SELLER-OTHER-001",
            price=Decimal("20.00"),
            stock=5,
        )
        order = Order.objects.create(
            user=customer,
            subtotal=Decimal("30.00"),
            total_amount=Decimal("30.00"),
            shipping_address="12 Test Street",
        )
        OrderItem.objects.create(
            order=order,
            product=own_product,
            product_name=own_product.name,
            unit_price=Decimal("10.00"),
            quantity=1,
        )
        OrderItem.objects.create(
            order=order,
            product=other_product,
            product_name=other_product.name,
            unit_price=Decimal("20.00"),
            quantity=1,
        )

        client = APIClient()
        client.force_authenticate(seller)
        response = client.get("/api/orders/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["results"]), 1)
        visible_order = response.data["results"][0]
        self.assertEqual(visible_order["total_amount"], "10.00")
        self.assertEqual(
            [item["product_name"] for item in visible_order["items"]],
            ["Own Product"],
        )
