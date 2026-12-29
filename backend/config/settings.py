"""
Django settings for PTT (Powerful Text Transformer) project.

For more information on this file, see
https://docs.djangoproject.com/en/5.0/topics/settings/

For the full list of settings and their values, see
https://docs.djangoproject.com/en/5.0/ref/settings/
"""

import os
import sys
from pathlib import Path
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Load environment variables
load_dotenv(BASE_DIR / '.env')

# Add apps directory to Python path
sys.path.insert(0, str(BASE_DIR / 'apps'))


# Quick-start development settings - unsuitable for production
# See https://docs.djangoproject.com/en/5.0/howto/deployment/checklist/

# SECURITY WARNING: keep the secret key used in production secret!
INSECURE_DEV_SECRET_KEY = 'django-insecure-@j#=tgg@-n75x*l7#2jtdumu!vu6x3ar6z*00fkj#bgj(o3vj%'
SECRET_KEY = os.getenv('SECRET_KEY') or INSECURE_DEV_SECRET_KEY

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = os.getenv('DEBUG', 'True') == 'True'

ALLOWED_HOSTS = [host.strip() for host in os.getenv('ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',') if host.strip()]

# Outside development the app must not start with the key that is published in this repository.
if not DEBUG and SECRET_KEY == INSECURE_DEV_SECRET_KEY:
    raise ImproperlyConfigured('Set SECRET_KEY in the environment when DEBUG is False.')

# Origins allowed to send forms to Django over HTTPS, e.g. https://ptt.example.com
CSRF_TRUSTED_ORIGINS = [origin.strip() for origin in os.getenv('CSRF_TRUSTED_ORIGINS', '').split(',') if origin.strip()]

if not DEBUG:
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_CONTENT_TYPE_NOSNIFF = True


# Application definition

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # Third-party apps
    "rest_framework",
    "rest_framework_simplejwt",
    # Makes refresh tokens revocable: rotation and logout really invalidate the old token.
    "rest_framework_simplejwt.token_blacklist",
    "corsheaders",
    # Local apps
    "users",
    "transformer",
    "history",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"


# Database
# https://docs.djangoproject.com/en/5.0/ref/settings/#databases

DB_ENGINE = os.getenv('DB_ENGINE', 'sqlite3')

if DB_ENGINE == 'postgresql':
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": os.getenv('DB_NAME', 'ptt_db'),
            "USER": os.getenv('DB_USER', 'postgres'),
            "PASSWORD": os.getenv('DB_PASSWORD', ''),
            "HOST": os.getenv('DB_HOST', 'localhost'),
            "PORT": os.getenv('DB_PORT', '5432'),
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / os.getenv('DB_NAME', 'db.sqlite3'),
        }
    }


# Password validation
# https://docs.djangoproject.com/en/5.0/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]


# Internationalization
# https://docs.djangoproject.com/en/5.0/topics/i18n/

LANGUAGE_CODE = "pl"

TIME_ZONE = "UTC"

USE_I18N = True

USE_TZ = True


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/5.0/howto/static-files/

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / 'staticfiles'

# Default primary key field type
# https://docs.djangoproject.com/en/5.0/ref/settings/#default-auto-field

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ==============================================================================
# REST FRAMEWORK & JWT CONFIGURATION
# ==============================================================================

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    # The transform endpoint is public, so cap how often one client can call it.
    'DEFAULT_THROTTLE_RATES': {
        'transform': os.getenv('TRANSFORM_THROTTLE_RATE', '60/min'),
        # Per visitor (IP address): slows down password guessing and mass sign-ups.
        'login': os.getenv('LOGIN_THROTTLE_RATE', '10/min'),
        'register': os.getenv('REGISTER_THROTTLE_RATE', '5/hour'),
        'token_refresh': os.getenv('TOKEN_REFRESH_THROTTLE_RATE', '30/min'),
        # Per account: how often one user can save to their history.
        'history_write': os.getenv('HISTORY_WRITE_THROTTLE_RATE', '30/min'),
        # Asking for a link is strict (it sends mail); setting the password allows a few retries.
        'password_reset': os.getenv('PASSWORD_RESET_THROTTLE_RATE', '5/hour'),
        'password_reset_confirm': os.getenv('PASSWORD_RESET_CONFIRM_THROTTLE_RATE', '20/hour'),
        'account_delete': os.getenv('ACCOUNT_DELETE_THROTTLE_RATE', '5/hour'),
    },
    # How many proxies sit in front of Django (nginx = 1, nginx behind Cloudflare = 2), so the
    # throttle counts real visitors instead of treating everyone as the proxy. Unset: DRF's default.
    'NUM_PROXIES': int(os.environ['NUM_PROXIES']) if os.getenv('NUM_PROXIES', '').isdigit() else None,
}

from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
}

# ==============================================================================
# CORS CONFIGURATION
# ==============================================================================

# In production, nginx proxy makes all requests same-origin
# In development, allow localhost origins
# Set CORS_ALLOW_ALL=False in .env to restrict origins
if os.getenv('CORS_ALLOW_ALL', 'True') == 'True':
    CORS_ALLOW_ALL_ORIGINS = True
else:
    CORS_ALLOWED_ORIGINS = os.getenv(
        'CORS_ALLOWED_ORIGINS',
        'http://localhost:5173,http://127.0.0.1:5173'
    ).split(',')

CORS_ALLOW_CREDENTIALS = True

# ==============================================================================
# REQUEST BODY SIZE LIMITS
# ==============================================================================

# Allow large text payloads for text transformation (default: 2.5MB)
# 10MB supports roughly ~200k lines of text
DATA_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024  # 10MB

# DRF reads JSON bodies without consulting DATA_UPLOAD_MAX_MEMORY_SIZE, so the
# transform endpoint enforces its own limit on the text (in characters).
TRANSFORM_MAX_TEXT_LENGTH = int(os.getenv('TRANSFORM_MAX_TEXT_LENGTH', 10 * 1000 * 1000))

# ==============================================================================
# LIMITS THAT PROTECT THE SERVER'S DISK AND WORKERS
# ==============================================================================

# One saved history entry: characters in the text and in the result (each), and entries per account.
HISTORY_MAX_TEXT_LENGTH = int(os.getenv('HISTORY_MAX_TEXT_LENGTH', 1000 * 1000))
HISTORY_MAX_ENTRIES = int(os.getenv('HISTORY_MAX_ENTRIES', 200))
# Options and statistics are small JSON objects; this is their size limit in characters.
HISTORY_MAX_JSON_LENGTH = 20 * 1000

# The old server-side transformation API. The site runs its tools in the browser and does not
# call it, so it stays off unless someone needs it.
ENABLE_LEGACY_TRANSFORM_API = os.getenv('ENABLE_LEGACY_TRANSFORM_API', 'False') == 'True'

# Request limits are counted in the cache. In production gunicorn runs several processes, so the
# cache has to be shared between them; a directory inside the container is enough for one server.
if not DEBUG:
    CACHES = {
        'default': {
            'BACKEND': 'django.core.cache.backends.filebased.FileBasedCache',
            'LOCATION': os.getenv('CACHE_DIR', '/tmp/ptt-cache'),
        }
    }

# ==============================================================================
# E-MAIL (password reset links)
# ==============================================================================

# Where the site is reached by visitors; reset links point here. Never taken from the request,
# so a forged Host header cannot redirect a reset link.
FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:5173').rstrip('/')
PASSWORD_RESET_TIMEOUT = 60 * 60  # seconds a reset link stays valid
PASSWORD_RESET_SEND_IN_BACKGROUND = True

EMAIL_HOST = os.getenv('EMAIL_HOST', '')
EMAIL_PORT = int(os.getenv('EMAIL_PORT') or 587)
EMAIL_HOST_USER = os.getenv('EMAIL_HOST_USER', '')
EMAIL_HOST_PASSWORD = os.getenv('EMAIL_HOST_PASSWORD', '')
EMAIL_USE_TLS = os.getenv('EMAIL_USE_TLS', 'True') == 'True'
EMAIL_TIMEOUT = 10
DEFAULT_FROM_EMAIL = os.getenv('EMAIL_FROM') or f"PTT <no-reply@{FRONTEND_URL.split('//')[-1].split(':')[0]}>"
# Without a mail server the message is written to the server log instead of being sent.
EMAIL_BACKEND = (
    'django.core.mail.backends.smtp.EmailBackend' if EMAIL_HOST
    else 'django.core.mail.backends.console.EmailBackend'
)
