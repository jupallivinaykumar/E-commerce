from django.urls import path

from .views import (
    SupportTicketDetailView,
    SupportTicketListCreateView,
    SupportCustomerListView,
    TicketMessageListCreateView,
)

urlpatterns = [
    path("customers/", SupportCustomerListView.as_view(), name="support-customer-list"),
    path("tickets/", SupportTicketListCreateView.as_view(), name="ticket-list"),
    path(
        "tickets/<int:pk>/",
        SupportTicketDetailView.as_view(),
        name="ticket-detail",
    ),
    path(
        "tickets/<int:ticket_id>/messages/",
        TicketMessageListCreateView.as_view(),
        name="ticket-messages",
    ),
]
