from django.urls import path

from .admin_views import (
    SuperAdminUserDetailView,
    SuperAdminUserListCreateView,
    SuperAdminUserPasswordView,
    SuperAdminUserStatusView,
)

urlpatterns = [
    path("users/", SuperAdminUserListCreateView.as_view(), name="superadmin-user-list"),
    path(
        "users/<int:pk>/",
        SuperAdminUserDetailView.as_view(),
        name="superadmin-user-detail",
    ),
    path(
        "users/<int:pk>/status/",
        SuperAdminUserStatusView.as_view(),
        name="superadmin-user-status",
    ),
    path(
        "users/<int:pk>/password/",
        SuperAdminUserPasswordView.as_view(),
        name="superadmin-user-password",
    ),
]
