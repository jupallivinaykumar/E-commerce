from decimal import Decimal

from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.categories.models import Category
from apps.orders.models import Order, OrderItem
from apps.payments.models import Payment
from apps.products.models import Product


class DashboardStatsTests(TestCase):
    def test_dashboard_aggregates_real_paid_order_data(self):
        admin = User.objects.create_user(
            username="report-admin",
            email="report-admin@example.com",
            password="SecurePass123!",
            role=User.Role.ADMIN,
        )
        customer = User.objects.create_user(
            username="report-customer",
            email="report-customer@example.com",
            password="SecurePass123!",
            role=User.Role.CUSTOMER,
        )
        category = Category.objects.create(name="Report Category")
        product = Product.objects.create(
            category=category,
            name="Reported Product",
            sku="REPORT-001",
            price=Decimal("25.00"),
            stock=3,
        )
        order = Order.objects.create(
            user=customer,
            status=Order.Status.DELIVERED,
            payment_status=Order.PaymentStatus.PAID,
            subtotal=Decimal("50.00"),
            total_amount=Decimal("50.00"),
            shipping_address="1 Report Street",
        )
        OrderItem.objects.create(
            order=order,
            product=product,
            product_name=product.name,
            unit_price=Decimal("25.00"),
            quantity=2,
        )
        Payment.objects.create(
            order=order,
            amount=Decimal("50.00"),
            method=Payment.Method.COD,
            status=Payment.Status.SUCCESS,
        )

        client = APIClient()
        client.force_authenticate(admin)
        response = client.get("/api/reports/dashboard/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["total_orders"], 1)
        self.assertEqual(response.data["completed_orders"], 1)
        self.assertEqual(response.data["products_sold"], 2)
        self.assertEqual(Decimal(str(response.data["revenue"])), Decimal("50.00"))
        self.assertEqual(response.data["successful_payments_count"], 1)
        self.assertEqual(response.data["category_performance"], [{
            "category": "Report Category",
            "orders": 1,
            "sales": "50.00",
        }])
        self.assertEqual(len(response.data["daily_sales"]), 7)
        self.assertTrue(
            any(item["amount"] == "50.00" for item in response.data["daily_sales"])
        )
