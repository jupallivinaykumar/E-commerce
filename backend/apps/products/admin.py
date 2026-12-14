
from django.contrib import admin
from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "sku",
        "category",
        "seller",
        "price",
        "stock",
        "is_active",
    )

    search_fields = ("name", "sku")
    list_filter = ("category", "is_active", "is_featured")
    readonly_fields = ("slug", "created_at", "updated_at")
