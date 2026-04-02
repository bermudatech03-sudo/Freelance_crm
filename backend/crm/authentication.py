from rest_framework.authentication import SessionAuthentication


class CsrfExemptSessionAuthentication(SessionAuthentication):
    """
    SessionAuthentication with CSRF check disabled.
    Safe for local dev where frontend and backend run on different ports.
    """
    def enforce_csrf(self, request):
        return  # skip CSRF check completely