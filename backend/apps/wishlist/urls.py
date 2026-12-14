
from django.urls import path

from .views import (
    WishlistListCreateView,
    RemoveWishlistItemView,
    ClearWishlistView,
)


urlpatterns = [
    path(
        "",
        WishlistListCreateView.as_view(),
        name="wishlist-list-create"
    ),

    path(
        "<int:item_id>/",
        RemoveWishlistItemView.as_view(),
        name="wishlist-remove"
    ),

    path(
        "clear/",
        ClearWishlistView.as_view(),
        name="wishlist-clear"
    ),
]
