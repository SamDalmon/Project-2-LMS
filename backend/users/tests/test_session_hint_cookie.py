from django.conf import settings
from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rolepermissions.roles import assign_role

from ..roles import Student

User = get_user_model()

PASSWORD = "SecurePass123!"


class SessionHintCookieTests(TestCase):
    """The hint cookie must track the refresh cookie so the front end can determine
    if the user could be logged in"""

    def setUp(self):
        self.hintCookieName = settings.AUTH_SESSION_HINT_COOKIE
        self.refreshCookieName = settings.REST_AUTH["JWT_AUTH_REFRESH_COOKIE"]
        self.user = User.objects.create_user(
            username="testuser", email="testuser@example.com", password=PASSWORD
        )
        assign_role(self.user, Student)

    def login(self, password=PASSWORD):
        return self.client.post(
            reverse("users:rest_login"),
            {"username": self.user.username, "password": password},
            format="json",
        )

    def test_login_sets_readable_hint_cookie_matching_refresh_expiry(self):
        response = self.login()

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        hintCookie = response.cookies[self.hintCookieName]
        self.assertTrue(hintCookie.value)
        self.assertFalse(hintCookie["httponly"])
        self.assertEqual(
            hintCookie["expires"], response.cookies[self.refreshCookieName]["expires"]
        )

    def test_hint_cookie_has_same_security_flags_as_auth_cookies(self):
        response = self.login()

        hintCookie = response.cookies[self.hintCookieName]
        self.assertEqual(
            bool(hintCookie["secure"]), settings.REST_AUTH["JWT_AUTH_SECURE"]
        )
        self.assertEqual(
            hintCookie["samesite"], settings.REST_AUTH["JWT_AUTH_SAMESITE"]
        )

    def test_failed_login_does_not_set_hint_cookie(self):
        response = self.login(password="wrong password")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertNotIn(self.hintCookieName, response.cookies)

    def test_signup_sets_hint_cookie(self):
        response = self.client.post(
            reverse("users:student-register"),
            {
                "username": "testuser2",
                "email": "testuser2@example.com",
                "password1": PASSWORD,
                "password2": PASSWORD,
                "first_name": "Frosted",
                "last_name": "Lamington",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.cookies[self.hintCookieName].value)

    def test_logout_deletes_hint_cookie(self):
        self.login()

        response = self.client.post(reverse("users:rest_logout"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        hintCookie = response.cookies[self.hintCookieName]
        self.assertEqual(hintCookie.value, "")
        self.assertEqual(hintCookie["max-age"], 0)
