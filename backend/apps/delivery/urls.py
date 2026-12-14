from django.urls import path

from .views import (
    DeliveryAssignmentDetailView,
    DeliveryAssignmentListView,
    DeliveryProfileView,
)

urlpatterns = [
    path("assignments/", DeliveryAssignmentListView.as_view(), name="delivery-list"),
    path(
        "assignments/<int:pk>/",
        DeliveryAssignmentDetailView.as_view(),
        name="delivery-detail",
    ),
    path("profile/", DeliveryProfileView.as_view(), name="delivery-profile"),
]
