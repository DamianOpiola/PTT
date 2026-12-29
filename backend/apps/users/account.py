"""
Password reset by e-mail and account deletion.
"""
import logging
import threading

from django.conf import settings
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.mail import send_mail
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import permissions, serializers
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken

logger = logging.getLogger(__name__)

RESET_PAGE_PATH = '/reset-hasla'
RESET_REQUEST_ANSWER = 'Jeśli konto z tym adresem istnieje, wysłaliśmy na niego link do ustawienia nowego hasła.'
RESET_LINK_INVALID = 'Link do zmiany hasła jest nieprawidłowy albo wygasł. Poproś o nowy.'
RESET_MAIL_SUBJECT = 'PTT - ustawienie nowego hasła'
RESET_MAIL_BODY = """Cześć {username},

ktoś (mamy nadzieję, że Ty) poprosił o ustawienie nowego hasła do konta w PTT.
Żeby to zrobić, otwórz ten link:

{link}

Link działa przez {minutes} minut i tylko raz. Jeśli to nie Ty, zignoruj tę wiadomość -
hasło pozostanie bez zmian.
"""


def revoke_refresh_tokens(user: User) -> None:
    """Log the user out everywhere: none of their refresh tokens works any more."""
    for token in OutstandingToken.objects.filter(user=user):
        BlacklistedToken.objects.get_or_create(token=token)


def _deliver(subject: str, body: str, recipient: str) -> None:
    try:
        send_mail(subject, body, None, [recipient])
    except Exception:
        # The visitor gets the same answer either way; the reason belongs in the server log.
        logger.exception('Sending the password reset e-mail failed')


def send_reset_links(email: str) -> None:
    users = [
        user for user in User.objects.filter(email__iexact=email, is_active=True)
        if user.has_usable_password()
    ]
    for user in users:
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        body = RESET_MAIL_BODY.format(
            username=user.username,
            link=f'{settings.FRONTEND_URL}{RESET_PAGE_PATH}?uid={uid}&token={token}',
            minutes=settings.PASSWORD_RESET_TIMEOUT // 60,
        )
        if settings.PASSWORD_RESET_SEND_IN_BACKGROUND:
            # Talking to the mail server takes time; doing it aside keeps the answer equally fast
            # whether the address has an account or not.
            threading.Thread(target=_deliver, args=(RESET_MAIL_SUBJECT, body, user.email), daemon=True).start()
        else:
            _deliver(RESET_MAIL_SUBJECT, body, user.email)


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    password2 = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        try:
            user = User.objects.get(pk=force_str(urlsafe_base64_decode(attrs['uid'])), is_active=True)
        except (User.DoesNotExist, ValueError, TypeError, OverflowError, UnicodeDecodeError):
            raise serializers.ValidationError({'token': RESET_LINK_INVALID})
        if not default_token_generator.check_token(user, attrs['token']):
            raise serializers.ValidationError({'token': RESET_LINK_INVALID})
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Hasła nie są takie same.'})
        try:
            validate_password(attrs['password'], user)
        except DjangoValidationError as error:
            raise serializers.ValidationError({'password': list(error.messages)})
        return {**attrs, 'user': user}


class PublicThrottledView(APIView):
    permission_classes = (permissions.AllowAny,)
    authentication_classes = ()
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'password_reset'


class PasswordResetRequestView(PublicThrottledView):
    """Ask for a reset link. The answer never says whether the address has an account."""

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        send_reset_links(serializer.validated_data['email'])
        return Response({'detail': RESET_REQUEST_ANSWER})


class PasswordResetConfirmView(PublicThrottledView):
    """Set a new password with the link from the e-mail."""
    throttle_scope = 'password_reset_confirm'

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        user.set_password(serializer.validated_data['password'])
        user.save(update_fields=['password'])
        revoke_refresh_tokens(user)
        return Response({'detail': 'Hasło zostało zmienione. Możesz się zalogować.'})
