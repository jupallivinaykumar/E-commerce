
import django_filters
from .models import Product


class ProductFilter(django_filters.FilterSet):
    category = django_filters.NumberFilter(
        field_name="category__id"
    )

    category_slug = django_filters.CharFilter(
        field_name="category__slug",
        lookup_expr="iexact",
    )

    min_price = django_filters.NumberFilter(
        field_name="price",
        lookup_expr="gte",
    )

    max_price = django_filters.NumberFilter(
        field_name="price",
        lookup_expr="lte",
    )

    approval_status = django_filters.ChoiceFilter(
        choices=Product.ApprovalStatus.choices,
    )

    class Meta:
        model = Product
        fields = [
            "category",
            "category_slug",
            "min_price",
            "max_price",
            "is_featured",
            "approval_status",
        ]
