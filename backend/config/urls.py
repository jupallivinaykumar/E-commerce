
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static


urlpatterns = [
    path("admin/", admin.site.urls),

    # Authentication
    path("api/accounts/", include("apps.accounts.urls")),
    path("api/superadmin/", include("apps.accounts.superadmin_urls")),

    # Categories
    path("api/", include("apps.categories.urls")),

    # Products
    path("api/", include("apps.products.urls")),

    path("api/cart/", include("apps.cart.urls")),

    path("api/wishlist/", include("apps.wishlist.urls")),

    path("api/orders/", include("apps.orders.urls")),
    path("api/payments/", include("apps.payments.urls")),
    path("api/inventory/", include("apps.inventory.urls")),
    path("api/reports/", include("apps.reports.urls")),
    path("api/sellers/", include("apps.sellers.urls")),
    path("api/delivery/", include("apps.delivery.urls")),
    path("api/support/", include("apps.support.urls")),
]


if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )
