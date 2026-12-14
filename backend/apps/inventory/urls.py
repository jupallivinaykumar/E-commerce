from django.urls import path

from .views import (
    InventoryProductListView,
    StockChangeView,
    StockMovementListView,
)

urlpatterns = [
    path("", InventoryProductListView.as_view(), name="inventory-products"),
    path("movements/", StockMovementListView.as_view(), name="stock-movements"),
    path("adjust/", StockChangeView.as_view(), name="stock-adjust"),
]
