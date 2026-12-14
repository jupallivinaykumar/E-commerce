from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User


class AccountApiTests(TestCase):
    def test_super_admin_can_create_database_backed_admin(self):
        super_admin = User.objects.create_superuser(
            username="platform-root",
            email="platform-root@example.com",
            password="SecurePass123!",
            role=User.Role.SUPER_ADMIN,
        )
        client = APIClient()
        client.force_authenticate(super_admin)

        response = client.post(
            "/api/accounts/admin/users/",
            {
                "username": "store-admin",
                "email": "store-admin@example.com",
                "first_name": "Store",
                "last_name": "Admin",
                "role": User.Role.ADMIN,
                "password": "SecurePass123!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        created_user = User.objects.get(email="store-admin@example.com")
        self.assertEqual(created_user.role, User.Role.ADMIN)
        self.assertTrue(created_user.is_staff)
        self.assertTrue(created_user.check_password("SecurePass123!"))
        self.assertEqual(response.data["total_orders"], 0)

    def test_profile_update_cannot_change_user_role(self):
        customer = User.objects.create_user(
            username="profile-customer",
            email="profile-customer@example.com",
            password="SecurePass123!",
            role=User.Role.CUSTOMER,
        )
        client = APIClient()
        client.force_authenticate(customer)

        response = client.patch(
            "/api/accounts/me/",
            {
                "first_name": "Updated",
                "phone": "1234567890",
                "role": User.Role.ADMIN,
            },
            format="json",
        )

        customer.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(customer.first_name, "Updated")
        self.assertEqual(customer.phone, "1234567890")
        self.assertEqual(customer.role, User.Role.CUSTOMER)


class SuperAdminUserManagementApiTests(TestCase):
    def setUp(self):
        self.super_admin = User.objects.create_superuser(
            username="management-root",
            email="management-root@example.com",
            password="SecurePass123!",
            role=User.Role.SUPER_ADMIN,
        )
        self.client = APIClient()
        self.client.force_authenticate(self.super_admin)
        self.list_url = "/api/superadmin/users/"

    def user_payload(self, role, username=None):
        username = username or f"managed-{role.lower()}"
        payload = {
            "first_name": "Managed",
            "last_name": role.title(),
            "username": username,
            "email": f"{username}@example.com",
            "phone": "1234567890",
            "role": role,
            "account_status": "ACTIVE",
            "password": "SecurePass123!",
            "confirm_password": "SecurePass123!",
        }
        if role == User.Role.SELLER:
            payload.update({
                "store_name_input": "Managed Store",
                "business_address_input": "100 Market Street",
            })
        return payload

    def test_super_admin_can_create_all_managed_roles(self):
        for role in (
            User.Role.ADMIN,
            User.Role.SELLER,
            User.Role.CUSTOMER,
            User.Role.DELIVERY,
            User.Role.SUPPORT,
        ):
            response = self.client.post(
                self.list_url,
                self.user_payload(role),
                format="json",
            )

            self.assertEqual(response.status_code, 201, response.data)
            user = User.objects.get(username=f"managed-{role.lower()}")
            self.assertEqual(user.role, role)
            self.assertTrue(user.check_password("SecurePass123!"))
            self.assertNotEqual(user.password, "SecurePass123!")
            self.assertNotIn("password", response.data)
            if role == User.Role.SELLER:
                self.assertEqual(user.seller_profile.store_name, "Managed Store")

    def test_list_search_and_filters_return_real_users(self):
        first = User.objects.create_user(
            username="visible-customer",
            email="visible-customer@example.com",
            password="SecurePass123!",
            first_name="Visible",
            role=User.Role.CUSTOMER,
            account_status=User.AccountStatus.ACTIVE,
        )
        User.objects.create_user(
            username="hidden-customer",
            email="hidden-customer@example.com",
            password="SecurePass123!",
            role=User.Role.CUSTOMER,
            account_status=User.AccountStatus.INACTIVE,
            is_active=False,
        )

        response = self.client.get(
            self.list_url,
            {"role": User.Role.CUSTOMER, "account_status": "ACTIVE", "search": "Visible"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.data["results"]], [first.id])

    def test_duplicate_usernames_and_emails_are_rejected(self):
        created = self.client.post(
            self.list_url,
            self.user_payload(User.Role.CUSTOMER, "unique-customer"),
            format="json",
        )
        self.assertEqual(created.status_code, 201)

        duplicate_username = self.user_payload(
            User.Role.CUSTOMER,
            "unique-customer",
        )
        duplicate_username["email"] = "different@example.com"
        self.assertEqual(
            self.client.post(self.list_url, duplicate_username, format="json").status_code,
            400,
        )

        duplicate_email = self.user_payload(
            User.Role.CUSTOMER,
            "another-customer",
        )
        duplicate_email["email"] = "unique-customer@example.com"
        self.assertEqual(
            self.client.post(self.list_url, duplicate_email, format="json").status_code,
            400,
        )

        invalid_username = self.user_payload(
            User.Role.CUSTOMER,
            "invalid username",
        )
        invalid_username["email"] = "invalid@example.com"
        self.assertEqual(
            self.client.post(self.list_url, invalid_username, format="json").status_code,
            400,
        )

        other_user = User.objects.create_user(
            username="other-customer",
            email="other-customer@example.com",
            password="SecurePass123!",
            role=User.Role.CUSTOMER,
        )
        update_response = self.client.patch(
            f"{self.list_url}{other_user.id}/",
            {"email": "unique-customer@example.com"},
            format="json",
        )
        self.assertEqual(update_response.status_code, 400)

    def test_status_password_reset_and_delete_preserve_user_record(self):
        user = User.objects.create_user(
            username="managed-customer",
            email="managed-customer@example.com",
            password="SecurePass123!",
            role=User.Role.CUSTOMER,
        )
        status_response = self.client.patch(
            f"{self.list_url}{user.id}/status/",
            {"account_status": "SUSPENDED"},
            format="json",
        )
        user.refresh_from_db()
        self.assertEqual(status_response.status_code, 200)
        self.assertEqual(user.account_status, User.AccountStatus.SUSPENDED)
        self.assertFalse(user.is_active)

        password_response = self.client.post(
            f"{self.list_url}{user.id}/password/",
            {
                "password": "NewSecurePass456!",
                "confirm_password": "NewSecurePass456!",
            },
            format="json",
        )
        user.refresh_from_db()
        self.assertEqual(password_response.status_code, 200)
        self.assertTrue(user.check_password("NewSecurePass456!"))

        login_response = APIClient().post(
            "/api/accounts/token/",
            {
                "email": user.email,
                "password": "NewSecurePass456!",
            },
            format="json",
        )
        self.assertEqual(login_response.status_code, 401)

        reactivate_response = self.client.patch(
            f"{self.list_url}{user.id}/status/",
            {"account_status": "ACTIVE"},
            format="json",
        )
        user.refresh_from_db()
        self.assertEqual(reactivate_response.status_code, 200)
        self.assertTrue(user.is_active)

        delete_response = self.client.delete(f"{self.list_url}{user.id}/")
        user.refresh_from_db()
        self.assertEqual(delete_response.status_code, 200)
        self.assertFalse(user.is_active)
        self.assertEqual(user.account_status, User.AccountStatus.INACTIVE)
        self.assertTrue(User.objects.filter(pk=user.pk).exists())

    def test_non_super_admin_cannot_access_user_management(self):
        customer = User.objects.create_user(
            username="ordinary-customer",
            email="ordinary-customer@example.com",
            password="SecurePass123!",
            role=User.Role.CUSTOMER,
        )
        admin = User.objects.create_superuser(
            username="ordinary-admin",
            email="ordinary-admin@example.com",
            password="SecurePass123!",
            role=User.Role.ADMIN,
        )

        for user in (customer, admin):
            client = APIClient()
            client.force_authenticate(user)
            response = client.get(self.list_url)
            self.assertEqual(response.status_code, 403)

    def test_super_admin_cannot_delete_self_or_another_super_admin(self):
        response = self.client.delete(
            f"{self.list_url}{self.super_admin.id}/"
        )

        self.super_admin.refresh_from_db()
        self.assertEqual(response.status_code, 404)
        self.assertTrue(self.super_admin.is_active)
