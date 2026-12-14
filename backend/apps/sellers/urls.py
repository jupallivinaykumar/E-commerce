from django.urls import path

from .views import (
    SellerAdminDetailView,
    SellerAdminListView,
    SellerApplicationView,
    SellerProfileView,
)

urlpatterns = [
    path("profile/", SellerProfileView.as_view(), name="seller-profile"),
    path(
        "applications/",
        SellerApplicationView.as_view(),
        name="seller-application",
    ),
    path("", SellerAdminListView.as_view(), name="seller-list"),
    path("<int:pk>/", SellerAdminDetailView.as_view(), name="seller-detail"),
]
