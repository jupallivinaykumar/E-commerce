from decimal import Decimal
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.db.models import Count, F, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone

from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.delivery.models import DeliveryAssignment
from apps.inventory.models import StockMovement
from apps.orders.models import Order, OrderItem
from apps.payments.models import Payment
from apps.products.models import Product
from apps.sellers.models import SellerProfile
from apps.support.models import SupportTicket

User = get_user_model()


class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        role = user.role

        if role not in [
            "ADMIN",
            "SUPER_ADMIN",
            "SELLER",
            "DELIVERY",
            "SUPPORT",
        ]:
            raise PermissionDenied("This account has no staff dashboard.")

        products = Product.objects.all()
        orders = Order.objects.all()
        payments = Payment.objects.all()
        deliveries = DeliveryAssignment.objects.all()
        tickets = SupportTicket.objects.all()

        if role == "SELLER":
            products = products.filter(seller=user)
            orders = orders.filter(items__product__seller=user).distinct()
            payments = payments.filter(
                order__items__product__seller=user
            ).distinct()
            deliveries = deliveries.none()
            tickets = tickets.none()
        elif role == "DELIVERY":
            deliveries = deliveries.filter(delivery_partner=user)
            orders = orders.filter(delivery__delivery_partner=user)
            products = products.none()
            payments = payments.none()
            tickets = tickets.none()
        elif role == "SUPPORT":
            products = products.none()
            orders = orders.none()
            payments = payments.none()
            deliveries = deliveries.none()

        if role == "SELLER":
            revenue = OrderItem.objects.filter(
                product__seller=user,
                order__payment_status=Order.PaymentStatus.PAID,
            ).aggregate(total=Sum("line_total"))["total"] or Decimal("0.00")
            pending_revenue = OrderItem.objects.filter(
                product__seller=user,
                order__payment_status=Order.PaymentStatus.PENDING,
            ).aggregate(total=Sum("line_total"))["total"] or Decimal("0.00")
        else:
            revenue = payments.filter(
                status=Payment.Status.SUCCESS
            ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
            pending_revenue = payments.filter(
                status=Payment.Status.INITIATED
            ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
        successful_payments = payments.filter(status=Payment.Status.SUCCESS)

        total_customers = User.objects.filter(role=User.Role.CUSTOMER).count()
        total_sellers = SellerProfile.objects.filter(
            status=SellerProfile.Status.APPROVED
        ).count()

        if role == "SELLER":
            total_customers = orders.values("user_id").distinct().count()
            total_sellers = 1
        elif role == "DELIVERY":
            total_customers = orders.values("user_id").distinct().count()
            total_sellers = 0
        elif role == "SUPPORT":
            total_customers = tickets.values("user_id").distinct().count()
            total_sellers = 0

        is_admin = role in ["ADMIN", "SUPER_ADMIN"]
        if role == "SELLER":
            sales_rows = (
                OrderItem.objects.filter(
                    product__seller=user,
                    order__payment_status=Order.PaymentStatus.PAID,
                    order__created_at__date__gte=timezone.localdate() - timedelta(days=6),
                )
                .annotate(day=TruncDate("order__created_at"))
                .values("day")
                .annotate(total=Sum("line_total"))
            )
        else:
            sales_rows = (
                payments.filter(
                    status=Payment.Status.SUCCESS,
                    order__created_at__date__gte=timezone.localdate() - timedelta(days=6),
                )
                .annotate(day=TruncDate("order__created_at"))
                .values("day")
                .annotate(total=Sum("amount"))
            )

        sales_by_day = {row["day"]: row["total"] for row in sales_rows}
        today = timezone.localdate()
        daily_sales = [
            {
                "day": (today - timedelta(days=offset)).strftime("%a"),
                "amount": str(
                    sales_by_day.get(
                        today - timedelta(days=offset),
                        Decimal("0.00"),
                    )
                ),
            }
            for offset in range(6, -1, -1)
        ]

        if role == "SELLER":
            products_sold = (
                OrderItem.objects.filter(
                    order__payment_status=Order.PaymentStatus.PAID,
                    product__seller=user,
                ).aggregate(total=Sum("quantity"))["total"]
                or 0
            )
        elif is_admin:
            products_sold = (
                OrderItem.objects.filter(
                    order__payment_status=Order.PaymentStatus.PAID
                ).aggregate(total=Sum("quantity"))["total"]
                or 0
            )
        else:
            products_sold = 0

        if is_admin:
            category_performance = list(
                OrderItem.objects.filter(
                    order__payment_status=Order.PaymentStatus.PAID
                )
                .values(category=F("product__category__name"))
                .annotate(
                    orders=Count("order", distinct=True),
                    sales=Sum("line_total"),
                )
                .order_by("-sales")
            )
            for row in category_performance:
                row["sales"] = str(row["sales"] or Decimal("0.00"))
        else:
            category_performance = []

        return Response({
            "total_products": products.count(),
            "total_customers": total_customers,
            "total_sellers": total_sellers,
            "total_users": User.objects.count() if is_admin else 0,
            "total_admins": (
                User.objects.filter(role=User.Role.ADMIN).count()
                if role == "SUPER_ADMIN"
                else 0
            ),
            "total_delivery_partners": (
                User.objects.filter(
                    role=User.Role.DELIVERY,
                    is_active=True,
                ).count()
                if is_admin
                else 0
            ),
            "total_support_agents": (
                User.objects.filter(
                    role=User.Role.SUPPORT,
                    is_active=True,
                ).count()
                if is_admin
                else 0
            ),
            "pending_approvals": (
                SellerProfile.objects.filter(
                    status=SellerProfile.Status.PENDING
                ).count()
                if is_admin
                else 0
            ),
            "total_orders": orders.count(),
            "pending_orders": orders.filter(
                status=Order.Status.PENDING
            ).count(),
            "completed_orders": orders.filter(
                status=Order.Status.DELIVERED
            ).count(),
            "revenue": revenue,
            "pending_revenue": pending_revenue,
            "payments_count": payments.count(),
            "successful_payments_count": successful_payments.count(),
            "products_sold": products_sold,
            "low_stock_products": products.filter(
                is_active=True,
                stock__lte=5,
            ).count(),
            "stock_movements": StockMovement.objects.filter(
                product__in=products
            ).count() if role in ["ADMIN", "SUPER_ADMIN", "SELLER"] else 0,
            "assigned_deliveries": deliveries.count(),
            "pending_deliveries": deliveries.filter(
                status__in=[
                    DeliveryAssignment.Status.ASSIGNED,
                    DeliveryAssignment.Status.PICKED_UP,
                    DeliveryAssignment.Status.IN_TRANSIT,
                ]
            ).count(),
            "open_support_tickets": tickets.filter(
                status__in=[
                    SupportTicket.Status.OPEN,
                    SupportTicket.Status.IN_PROGRESS,
                ]
            ).count(),
            "in_progress_support_tickets": tickets.filter(
                status=SupportTicket.Status.IN_PROGRESS
            ).count(),
            "total_support_tickets": tickets.count(),
            "resolved_support_tickets": tickets.filter(
                status=SupportTicket.Status.RESOLVED
            ).count(),
            "daily_sales": daily_sales,
            "category_performance": category_performance,
        })
