from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User

from .models import SellerProfile
from .serializers import (
    AdminSellerProfileSerializer,
    SellerApplicationSerializer,
    SellerProfileSerializer,
    SellerStatusSerializer,
)


class SellerProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get_profile(self, request):
        if request.user.role != User.Role.SELLER:
            raise PermissionDenied("Only approved sellers can view this profile.")
        return get_object_or_404(SellerProfile, user=request.user)

    def get(self, request):
        profile = self.get_profile(request)
        return Response(SellerProfileSerializer(profile).data)

    def patch(self, request):
        profile = self.get_profile(request)
        serializer = SellerProfileSerializer(
            profile,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class SellerApplicationView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != User.Role.CUSTOMER:
            raise PermissionDenied("Only customers may submit a seller application.")
        if SellerProfile.objects.filter(user=request.user).exists():
            return Response(
                {"detail": "A seller application already exists for this account."},
                status=status.HTTP_409_CONFLICT,
            )

        serializer = SellerApplicationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        profile = serializer.save(user=request.user)
        return Response(
            AdminSellerProfileSerializer(profile).data,
            status=status.HTTP_201_CREATED,
        )


class SellerAdminListView(ListAPIView):
    serializer_class = AdminSellerProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role not in [
            User.Role.ADMIN,
            User.Role.SUPER_ADMIN,
        ]:
            raise PermissionDenied("Only administrators can manage sellers.")
        return SellerProfile.objects.select_related("user")


class SellerAdminDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role not in [User.Role.ADMIN, User.Role.SUPER_ADMIN]:
            raise PermissionDenied("Only administrators can approve sellers.")

        profile = get_object_or_404(
            SellerProfile.objects.select_related("user"),
            pk=pk,
        )
        serializer = SellerStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            profile.status = serializer.validated_data["status"]
            profile.save(update_fields=["status", "updated_at"])
            if profile.status == SellerProfile.Status.APPROVED:
                profile.user.role = User.Role.SELLER
                profile.user.save(update_fields=["role", "updated_at"])

        return Response(AdminSellerProfileSerializer(profile).data)
