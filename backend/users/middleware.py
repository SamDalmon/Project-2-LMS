from django.conf import settings

SESSION_HINT_VALUE = "1"


class SessionHintCookieMiddleware:
    def __init__(self, getResponse):
        self.getResponse = getResponse

    def __call__(self, request):
        response = self.getResponse(request)

        refreshCookieName = settings.REST_AUTH["JWT_AUTH_REFRESH_COOKIE"]
        refreshCookie = response.cookies.get(refreshCookieName)
        if refreshCookie is None:
            return response

        if refreshCookie.value:
            self._setHintCookie(response, refreshCookie)
        else:
            self._deleteHintCookie(response)

        return response

    @staticmethod
    def _setHintCookie(response, refreshCookie):
        response.set_cookie(
            settings.AUTH_SESSION_HINT_COOKIE,
            SESSION_HINT_VALUE,
            expires=refreshCookie["expires"] or None,
            httponly=False,
            samesite=settings.REST_AUTH["JWT_AUTH_SAMESITE"],
            secure=settings.REST_AUTH["JWT_AUTH_SECURE"],
            domain=settings.REST_AUTH.get("JWT_AUTH_COOKIE_DOMAIN"),
        )

    @staticmethod
    def _deleteHintCookie(response):
        response.delete_cookie(
            settings.AUTH_SESSION_HINT_COOKIE,
            samesite=settings.REST_AUTH["JWT_AUTH_SAMESITE"],
            domain=settings.REST_AUTH.get("JWT_AUTH_COOKIE_DOMAIN"),
        )
