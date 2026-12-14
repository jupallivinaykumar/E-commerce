
from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.validators import UnicodeUsernameValidator
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils.text import slugify
from django.db import transaction
from apps.sellers.models import SellerProfile

User = get_user_model()


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        style={"input_type": "password"}
    )

    class Meta:
        model = User
        extra_kwargs = {
            "username": {"required": False, "allow_blank": True},
        }
        fields = [
            "id",
            "username",
            "email",
            "password",
            "first_name",
            "last_name",
            "phone",
        ]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value.strip()).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )
        return value.strip()

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        username = validated_data.pop("username", "").strip()

        if not username:
            base_username = slugify(validated_data["email"].split("@", 1)[0])
            base_username = (base_username or "customer")[:140]
            username = base_username
            suffix = 1

            while User.objects.filter(username__iexact=username).exists():
                username = f"{base_username[:140 - len(str(suffix))]}-{suffix}"
                suffix += 1

        # Public registration always creates a customer.
        return User.objects.create_user(
            username=username,
            password=password,
            role=User.Role.CUSTOMER,
            **validated_data,
        )


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "phone",
            "role",
            "is_verified",
            "date_joined",
        ]
        read_only_fields = [
            "id",
            "username",
            "email",
            "role",
            "is_verified",
            "date_joined",
        ]


class AdminUserSerializer(serializers.ModelSerializer):
    total_orders = serializers.IntegerField(read_only=True, default=0)
    total_order_value = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True,
        default=0,
    )
    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8,
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "phone",
            "role",
            "is_active",
            "is_verified",
            "total_orders",
            "total_order_value",
            "password",
            "date_joined",
        ]
        read_only_fields = ["id", "date_joined"]

    def validate_password(self, value):
        validate_password(value)
        return value

    def validate(self, attrs):
        if self.instance is None and not attrs.get("password"):
            raise serializers.ValidationError(
                {"password": "A password is required when creating an account."}
            )
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        role = validated_data.get("role", User.Role.CUSTOMER)
        is_active = validated_data.get("is_active", True)
        validated_data["is_staff"] = role in [
            User.Role.ADMIN,
            User.Role.SUPER_ADMIN,
        ]
        validated_data["is_superuser"] = role == User.Role.SUPER_ADMIN
        validated_data["account_status"] = (
            User.AccountStatus.ACTIVE
            if is_active
            else User.AccountStatus.INACTIVE
        )
        return User.objects.create_user(password=password, **validated_data)

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        role = validated_data.get("role")
        if role:
            if role == User.Role.SELLER:
                raise serializers.ValidationError(
                    {"role": "Seller accounts must be created through approval."}
                )
            instance.is_staff = role in [
                User.Role.ADMIN,
                User.Role.SUPER_ADMIN,
            ]
            instance.is_superuser = role == User.Role.SUPER_ADMIN

        for field, value in validated_data.items():
            setattr(instance, field, value)
        if "is_active" in validated_data:
            instance.account_status = (
                User.AccountStatus.ACTIVE
                if instance.is_active
                else User.AccountStatus.INACTIVE
            )
        if password:
            instance.set_password(password)
        instance.save()
        return instance


MANAGED_ROLE_CHOICES = [
    (User.Role.ADMIN, User.Role.ADMIN.label),
    (User.Role.SELLER, User.Role.SELLER.label),
    (User.Role.CUSTOMER, User.Role.CUSTOMER.label),
    (User.Role.DELIVERY, User.Role.DELIVERY.label),
    (User.Role.SUPPORT, User.Role.SUPPORT.label),
]


class SuperAdminUserSerializer(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    username = serializers.CharField(
        max_length=150,
        validators=[UnicodeUsernameValidator()],
    )
    email = serializers.EmailField(allow_blank=True)
    phone = serializers.CharField(
        max_length=15,
        allow_blank=True,
        allow_null=True,
    )
    role = serializers.ChoiceField(choices=MANAGED_ROLE_CHOICES)
    account_status = serializers.ChoiceField(
        choices=User.AccountStatus.choices,
        default=User.AccountStatus.ACTIVE,
    )
    date_joined = serializers.DateTimeField(read_only=True)
    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8,
        validators=[validate_password],
    )
    confirm_password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8,
    )
    store_name = serializers.SerializerMethodField()
    business_address = serializers.SerializerMethodField()
    store_name_input = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
        max_length=200,
    )
    business_address_input = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
    )

    def validate_username(self, value):
        value = value.strip()
        queryset = User.objects.filter(username__iexact=value)
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)
        if not value or queryset.exists():
            raise serializers.ValidationError(
                "A user with this username already exists or it is invalid."
            )
        return value

    def validate_email(self, value):
        value = value.strip()
        queryset = User.objects.filter(email__iexact=value)
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)
        if not value or queryset.exists():
            raise serializers.ValidationError(
                "A user with this email already exists or it is invalid."
            )
        return value

    def validate(self, attrs):
        for field in ("first_name", "last_name"):
            if field in attrs:
                attrs[field] = attrs[field].strip()
                if not attrs[field]:
                    raise serializers.ValidationError({
                        field: "This field may not be blank."
                    })

        for field in ("store_name_input", "business_address_input"):
            if field in attrs:
                attrs[field] = attrs[field].strip()

        if self.instance is None:
            required_fields = [
                "first_name",
                "last_name",
                "username",
                "email",
                "phone",
                "password",
                "confirm_password",
                "role",
            ]
            missing = [
                field for field in required_fields
                if not attrs.get(field)
            ]
            if missing:
                raise serializers.ValidationError({
                    field: "This field is required."
                    for field in missing
                })
            if attrs["password"] != attrs["confirm_password"]:
                raise serializers.ValidationError({
                    "confirm_password": "Passwords do not match."
                })
        elif "password" in attrs or "confirm_password" in attrs:
            raise serializers.ValidationError({
                "password": "Use the dedicated password reset endpoint."
            })

        role = attrs.get("role", self.instance.role if self.instance else None)
        if role == User.Role.SELLER:
            profile = None
            if self.instance:
                profile = getattr(self.instance, "seller_profile", None)
            for field, label in (
                ("store_name_input", "A store name is required for sellers."),
                (
                    "business_address_input",
                    "A business address is required for sellers.",
                ),
            ):
                if field in attrs and not attrs[field]:
                    raise serializers.ValidationError({field: label})
            if not attrs.get("store_name_input") and not (
                profile and profile.store_name
            ):
                raise serializers.ValidationError({
                    "store_name_input": "A store name is required for sellers."
                })
            if not attrs.get("business_address_input") and not (
                profile and profile.business_address
            ):
                raise serializers.ValidationError({
                    "business_address_input":
                        "A business address is required for sellers."
                })

        if "phone" in attrs and attrs["phone"] is not None:
            attrs["phone"] = attrs["phone"].strip()
            if not attrs["phone"]:
                raise serializers.ValidationError({
                    "phone": "A phone number is required."
                })
        if self.instance is None and not attrs.get("phone"):
            raise serializers.ValidationError({
                "phone": "A phone number is required."
            })
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        validated_data.pop("confirm_password")
        store_name = validated_data.pop("store_name_input", "")
        business_address = validated_data.pop("business_address_input", "")
        role = validated_data["role"]
        account_status = validated_data["account_status"]
        validated_data["is_active"] = (
            account_status == User.AccountStatus.ACTIVE
        )
        validated_data["is_staff"] = role == User.Role.ADMIN

        with transaction.atomic():
            user = User.objects.create_user(
                password=password,
                **validated_data,
            )
            if role == User.Role.SELLER:
                SellerProfile.objects.create(
                    user=user,
                    store_name=store_name.strip(),
                    business_email=user.email,
                    phone=user.phone or "",
                    business_address=business_address.strip(),
                    status=SellerProfile.Status.APPROVED,
                )
        return user

    def update(self, instance, validated_data):
        store_name = validated_data.pop("store_name_input", None)
        business_address = validated_data.pop("business_address_input", None)
        new_role = validated_data.get("role", instance.role)
        account_status = validated_data.get(
            "account_status",
            instance.account_status,
        )
        previous_role = instance.role

        for field in [
            "first_name",
            "last_name",
            "username",
            "email",
            "phone",
        ]:
            if field in validated_data:
                setattr(instance, field, validated_data[field])

        instance.role = new_role
        instance.account_status = account_status
        instance.is_active = account_status == User.AccountStatus.ACTIVE
        instance.is_staff = new_role == User.Role.ADMIN

        with transaction.atomic():
            instance.save()
            profile = SellerProfile.objects.filter(user=instance).first()
            if previous_role == User.Role.SELLER and new_role != User.Role.SELLER:
                if profile:
                    profile.status = SellerProfile.Status.SUSPENDED
                    profile.save(update_fields=["status", "updated_at"])
            elif new_role == User.Role.SELLER:
                if profile:
                    if store_name is not None:
                        profile.store_name = store_name.strip()
                    if business_address is not None:
                        profile.business_address = business_address.strip()
                    profile.business_email = instance.email
                    profile.phone = instance.phone or ""
                    profile.status = SellerProfile.Status.APPROVED
                    profile.save()
                else:
                    SellerProfile.objects.create(
                        user=instance,
                        store_name=(store_name or "").strip(),
                        business_email=instance.email,
                        phone=instance.phone or "",
                        business_address=(business_address or "").strip(),
                        status=SellerProfile.Status.APPROVED,
                    )
        return instance

    def get_store_name(self, user):
        return getattr(getattr(user, "seller_profile", None), "store_name", "")

    def get_business_address(self, user):
        return getattr(
            getattr(user, "seller_profile", None),
            "business_address",
            "",
        )


class SuperAdminAccountStatusSerializer(serializers.Serializer):
    account_status = serializers.ChoiceField(
        choices=User.AccountStatus.choices,
    )


class SuperAdminPasswordResetSerializer(serializers.Serializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        validators=[validate_password],
    )
    confirm_password = serializers.CharField(
        write_only=True,
        min_length=8,
    )

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })
        validate_password(attrs["password"], self.context.get("user"))
        return attrs


class EmailTokenSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs["email"].strip()
        password = attrs["password"]

        users = User.objects.filter(email__iexact=email)

        if users.count() != 1:
            raise AuthenticationFailed(
                "Invalid email or password."
            )

        user = users.first()

        if not user.check_password(password) or not user.is_active:
            raise AuthenticationFailed(
                "Invalid email or password."
            )

        refresh = RefreshToken.for_user(user)

        return {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": {
                "id": user.pk,
                "username": user.username,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "role": user.role,
            },
        }
