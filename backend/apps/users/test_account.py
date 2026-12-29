import re

from django.contrib.auth.models import User
from django.core import mail
from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase

from history.models import TransformationHistory

PASSWORD = 'correct-horse-battery'
NEW_PASSWORD = 'brand-new-staple-42'


@override_settings(PASSWORD_RESET_SEND_IN_BACKGROUND=False, FRONTEND_URL='https://ptt.test')
class PasswordResetTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.user = User.objects.create_user('ala', 'ala@example.com', PASSWORD)

    def _request(self, email):
        return self.client.post('/api/users/password-reset/', {'email': email}, format='json')

    def _link_parts(self):
        link = re.search(r'https://ptt\.test/reset-hasla\?uid=(\S+)&token=(\S+)', mail.outbox[-1].body)
        return {'uid': link.group(1), 'token': link.group(2)}

    def _confirm(self, **overrides):
        payload = {**self._link_parts(), 'password': NEW_PASSWORD, 'password2': NEW_PASSWORD, **overrides}
        return self.client.post('/api/users/password-reset/confirm/', payload, format='json')

    def _login(self, password):
        return self.client.post('/api/token/', {'username': 'ala', 'password': password}, format='json')

    def test_answer_does_not_reveal_whether_the_address_has_an_account(self):
        known, unknown = self._request('ALA@example.com'), self._request('nobody@example.com')
        self.assertEqual((known.status_code, unknown.status_code), (200, 200))
        self.assertEqual(known.json(), unknown.json())
        self.assertEqual([message.to for message in mail.outbox], [['ala@example.com']])

    def test_link_sets_a_new_password_once_and_logs_out_other_devices(self):
        refresh = self._login(PASSWORD).json()['refresh']
        self._request('ala@example.com')
        self.assertEqual(self._confirm().status_code, 200)
        self.assertEqual(self._login(PASSWORD).status_code, 401)
        self.assertEqual(self._login(NEW_PASSWORD).status_code, 200)
        self.assertEqual(self.client.post('/api/token/refresh/', {'refresh': refresh}, format='json').status_code, 401)
        self.assertEqual(self._confirm(password='another-good-pass-7', password2='another-good-pass-7').status_code, 400)

    def test_bad_links_and_bad_passwords_are_refused(self):
        self._request('ala@example.com')
        self.assertEqual(self._confirm(token='wrong-token').status_code, 400)
        self.assertEqual(self._confirm(uid='!!!').status_code, 400)
        self.assertEqual(self._confirm(password2='different-password-1').status_code, 400)
        self.assertEqual(self._confirm(password='123', password2='123').status_code, 400)
        self.assertEqual(self._login(PASSWORD).status_code, 200)

    def test_a_few_refused_passwords_do_not_lock_the_link(self):
        self._request('ala@example.com')
        self.assertEqual([self._confirm(password='123', password2='123').status_code for _ in range(6)], [400] * 6)
        self.assertEqual(self._confirm().status_code, 200)

    def test_requests_are_rate_limited(self):
        statuses = [self._request('nobody@example.com').status_code for _ in range(6)]
        self.assertEqual(statuses, [200] * 5 + [429])


class AccountDeletionTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.user = User.objects.create_user('ala', 'ala@example.com', PASSWORD)
        self.other = User.objects.create_user('ola', 'ola@example.com', PASSWORD)
        for owner in (self.user, self.other):
            TransformationHistory.objects.create(user=owner, operation='sort_lines', input_text='a', output_text='a')

    def _delete(self, payload):
        return self.client.delete('/api/users/profile/', payload, format='json')

    def test_deletion_requires_login_and_the_current_password(self):
        self.assertEqual(self._delete({'password': PASSWORD}).status_code, 401)
        self.client.force_authenticate(self.user)
        self.assertEqual(self._delete({'password': 'wrong-password'}).status_code, 400)
        self.assertEqual(self._delete({}).status_code, 400)
        self.assertTrue(User.objects.filter(username='ala').exists())

    def test_deletion_removes_the_account_its_history_and_its_sessions(self):
        refresh = self.client.post('/api/token/', {'username': 'ala', 'password': PASSWORD}, format='json').json()['refresh']
        self.client.force_authenticate(self.user)
        self.assertEqual(self._delete({'password': PASSWORD}).status_code, 204)
        self.client.force_authenticate(None)
        self.assertFalse(User.objects.filter(username='ala').exists())
        self.assertEqual(TransformationHistory.objects.count(), 1)
        self.assertEqual(TransformationHistory.objects.get().user, self.other)
        self.assertEqual(self.client.post('/api/token/refresh/', {'refresh': refresh}, format='json').status_code, 401)
