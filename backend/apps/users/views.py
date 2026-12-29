from django.contrib.auth.models import User
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.views import (
    TokenBlacklistView,
    TokenObtainPairView,
    TokenRefreshView,
)
from .account import revoke_refresh_tokens
from .serializers import RegisterSerializer, UserSerializer


class LoginView(TokenObtainPairView):
    """Log in. Limited per visitor so passwords cannot be guessed at speed."""
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'login'


class RefreshView(TokenRefreshView):
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'token_refresh'


class LogoutView(TokenBlacklistView):
    """Log out: the refresh token sent here stops working immediately."""
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'token_refresh'


class HealthView(APIView):
    """Answers container health checks without touching user data."""
    permission_classes = (permissions.AllowAny,)
    authentication_classes = ()

    def get(self, request):
        return Response({'status': 'ok'})


class RegisterView(generics.CreateAPIView):
    """
    API endpoint for user registration
    """
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'register'

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {
                "user": UserSerializer(user).data,
                "message": "User created successfully"
            },
            status=status.HTTP_201_CREATED
        )


class UserProfileView(generics.RetrieveUpdateAPIView):
    """
    API endpoint for viewing and updating user profile, and for deleting the account
    """
    serializer_class = UserSerializer
    permission_classes = (permissions.IsAuthenticated,)
    throttle_scope = 'account_delete'

    def get_throttles(self):
        # Deleting asks for the password, so limit how often it can be tried.
        return [ScopedRateThrottle()] if self.request.method == 'DELETE' else []

    def get_object(self):
        return self.request.user

    def delete(self, request):
        """Delete the account with everything saved on it. Requires the current password."""
        user = request.user
        password = request.data.get('password')
        if not isinstance(password, str) or not user.check_password(password):
            return Response({'password': ['Nieprawidłowe hasło.']}, status=status.HTTP_400_BAD_REQUEST)
        revoke_refresh_tokens(user)
        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
