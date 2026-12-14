
from django.db.models import Count, Q
from rest_framework import viewsets
from .models import Category
from .serializers import CategorySerializer
from .permissions import IsAdminOrReadOnly


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Category.objects.annotate(
            product_count=Count(
                "products",
                filter=Q(products__is_active=True),
                distinct=True,
            )
        )

        if self.request.user.is_authenticated:
            if self.request.user.role in ["ADMIN", "SUPER_ADMIN"]:
                return queryset

        return queryset.filter(is_active=True)
