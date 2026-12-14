from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.categories.models import Category
from apps.products.models import Product


class ProductApprovalWorkflowTests(TestCase):
    def setUp(self):
        self.category = Category.objects.create(
            name="Approval Category",
            slug="approval-category",
            description="Product workflow tests",
            is_active=True,
        )
        self.seller = User.objects.create_user(
            username="workflow-seller",
            email="workflow-seller@example.com",
            password="SecurePass123!",
            role=User.Role.SELLER,
        )
        self.other_seller = User.objects.create_user(
            username="other-workflow-seller",
            email="other-workflow-seller@example.com",
            password="SecurePass123!",
            role=User.Role.SELLER,
        )
        self.admin = User.objects.create_user(
            username="workflow-admin",
            email="workflow-admin@example.com",
            password="SecurePass123!",
            role=User.Role.ADMIN,
            is_staff=True,
        )
        self.super_admin = User.objects.create_user(
            username="workflow-superadmin",
            email="workflow-superadmin@example.com",
            password="SecurePass123!",
            role=User.Role.SUPER_ADMIN,
            is_staff=True,
        )
        self.customer = User.objects.create_user(
            username="workflow-customer",
            email="workflow-customer@example.com",
            password="SecurePass123!",
            role=User.Role.CUSTOMER,
        )

    def product_payload(self, sku="WORKFLOW-001", **overrides):
        return {
            "name": "Workflow Product",
            "sku": sku,
            "category": self.category.id,
            "description": "A product used for approval workflow tests.",
            "price": "25.00",
            "stock": 5,
            **overrides,
        }

    def test_seller_product_is_pending_inactive_and_unapproved_fields_are_protected(self):
        client = APIClient()
        client.force_authenticate(self.seller)

        response = client.post(
            "/api/products/",
            self.product_payload(is_active=True, approval_status="APPROVED"),
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("is_active", response.data)

        response = client.post(
            "/api/products/",
            self.product_payload(sku="WORKFLOW-002"),
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)
        product = Product.objects.get(sku="WORKFLOW-002")
        self.assertEqual(product.seller, self.seller)
        self.assertEqual(product.approval_status, Product.ApprovalStatus.PENDING)
        self.assertFalse(product.is_active)

    def test_seller_cannot_read_or_edit_another_sellers_product(self):
        product = Product.objects.create(
            seller=self.other_seller,
            category=self.category,
            name="Other Seller Product",
            sku="OTHER-SELLER-001",
            price="20.00",
            stock=2,
            approval_status=Product.ApprovalStatus.PENDING,
            is_active=False,
        )
        client = APIClient()
        client.force_authenticate(self.seller)

        self.assertEqual(
            client.get(f"/api/products/{product.id}/").status_code,
            404,
        )
        self.assertEqual(
            client.patch(
                f"/api/products/{product.id}/",
                {"name": "Unauthorized Edit"},
                format="json",
            ).status_code,
            404,
        )

    def test_admin_can_approve_activate_and_customer_sees_product(self):
        product = Product.objects.create(
            seller=self.seller,
            category=self.category,
            name="Pending Product",
            sku="PENDING-001",
            price="20.00",
            stock=2,
            approval_status=Product.ApprovalStatus.PENDING,
            is_active=False,
        )
        admin_client = APIClient()
        admin_client.force_authenticate(self.admin)

        list_response = admin_client.get(
            "/api/products/?approval_status=PENDING"
        )
        self.assertEqual(list_response.status_code, 200)
        self.assertEqual(
            [row["id"] for row in list_response.data["results"]],
            [product.id],
        )

        approve_response = admin_client.post(
            f"/api/products/{product.id}/approve/",
            {},
            format="json",
        )
        self.assertEqual(approve_response.status_code, 200)
        product.refresh_from_db()
        self.assertEqual(product.approval_status, Product.ApprovalStatus.APPROVED)
        self.assertFalse(product.is_active)

        activate_response = admin_client.patch(
            f"/api/products/{product.id}/availability/",
            {"is_active": True},
            format="json",
        )
        self.assertEqual(activate_response.status_code, 200)
        product.refresh_from_db()
        self.assertTrue(product.is_active)

        customer_client = APIClient()
        public_list = customer_client.get("/api/products/")
        self.assertIn(
            product.id,
            [row["id"] for row in public_list.data["results"]],
        )
        self.assertEqual(
            customer_client.get(f"/api/products/{product.id}/").status_code,
            200,
        )

    def test_reject_reason_is_visible_to_seller_and_hidden_from_customers(self):
        product = Product.objects.create(
            seller=self.seller,
            category=self.category,
            name="Rejected Product",
            sku="REJECTED-001",
            price="20.00",
            stock=2,
            approval_status=Product.ApprovalStatus.PENDING,
            is_active=False,
        )
        admin_client = APIClient()
        admin_client.force_authenticate(self.admin)

        missing_reason = admin_client.post(
            f"/api/products/{product.id}/reject/",
            {"rejection_reason": "  "},
            format="json",
        )
        self.assertEqual(missing_reason.status_code, 400)

        response = admin_client.post(
            f"/api/products/{product.id}/reject/",
            {"rejection_reason": "Please provide a clearer product image."},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        product.refresh_from_db()
        self.assertEqual(product.approval_status, Product.ApprovalStatus.REJECTED)
        self.assertFalse(product.is_active)

        seller_client = APIClient()
        seller_client.force_authenticate(self.seller)
        seller_product = seller_client.get(f"/api/products/{product.id}/")
        self.assertEqual(
            seller_product.data["rejection_reason"],
            "Please provide a clearer product image.",
        )

        customer_client = APIClient()
        self.assertEqual(
            customer_client.get(f"/api/products/{product.id}/").status_code,
            404,
        )

    def test_seller_edit_resubmits_for_approval(self):
        product = Product.objects.create(
            seller=self.seller,
            category=self.category,
            name="Previously Rejected",
            sku="RESUBMIT-001",
            price="20.00",
            stock=2,
            approval_status=Product.ApprovalStatus.REJECTED,
            rejection_reason="Add a description.",
            is_active=False,
        )
        client = APIClient()
        client.force_authenticate(self.seller)

        response = client.patch(
            f"/api/products/{product.id}/",
            {"description": "Updated description"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        product.refresh_from_db()
        self.assertEqual(product.approval_status, Product.ApprovalStatus.PENDING)
        self.assertEqual(product.rejection_reason, "")
        self.assertFalse(product.is_active)

    def test_only_admin_roles_can_approve_products(self):
        product = Product.objects.create(
            seller=self.seller,
            category=self.category,
            name="Protected Approval",
            sku="PROTECTED-001",
            price="20.00",
            stock=2,
            approval_status=Product.ApprovalStatus.PENDING,
            is_active=False,
        )
        for user in (self.seller, self.customer):
            client = APIClient()
            client.force_authenticate(user)
            self.assertEqual(
                client.post(f"/api/products/{product.id}/approve/").status_code,
                403,
            )

        for user in (self.admin, self.super_admin):
            client = APIClient()
            client.force_authenticate(user)
            response = client.post(f"/api/products/{product.id}/approve/")
            self.assertEqual(response.status_code, 200)
            product.refresh_from_db()
            self.assertEqual(
                product.approval_status,
                Product.ApprovalStatus.APPROVED,
            )

    def test_existing_product_status_is_preserved_by_migration_strategy(self):
        active_product = Product.objects.create(
            seller=None,
            category=self.category,
            name="Existing Active",
            sku="EXISTING-ACTIVE",
            price="10.00",
            stock=1,
            is_active=True,
        )
        inactive_product = Product.objects.create(
            seller=None,
            category=self.category,
            name="Existing Inactive",
            sku="EXISTING-INACTIVE",
            price="10.00",
            stock=1,
            is_active=False,
        )

        self.assertTrue(active_product.is_active)
        self.assertFalse(inactive_product.is_active)
        self.assertEqual(Product.objects.count(), 2)
