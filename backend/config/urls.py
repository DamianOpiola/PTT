"""
URL configuration for PTT (Powerful Text Transformer) project.
"""

from django.conf import settings
from django.contrib import admin
from django.urls import path, include

from users.views import HealthView, LoginView, LogoutView, RefreshView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", HealthView.as_view(), name="health"),

    # JWT Authentication
    path("api/token/", LoginView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", RefreshView.as_view(), name="token_refresh"),
    path("api/token/blacklist/", LogoutView.as_view(), name="token_blacklist"),

    # API endpoints
    path("api/users/", include("users.urls")),
    path("api/history/", include("history.urls")),
]

if settings.ENABLE_LEGACY_TRANSFORM_API:
    urlpatterns += [path("api/transform/", include("transformer.urls"))]
