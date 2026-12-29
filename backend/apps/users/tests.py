from django.contrib.auth.models import User
from django.core.cache import cache
from rest_framework.test import APITestCase

PASSWORD = 'correct-horse-battery'


class AuthApiTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.user = User.objects.create_user('ala', 'ala@example.com', PASSWORD)

    def _login(self, password=PASSWORD):
        return self.client.post('/api/token/', {'username': 'ala', 'password': password}, format='json')

    def test_health_endpoint_answers_without_login(self):
        response = self.client.get('/api/health/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {'status': 'ok'})

    def test_login_attempts_are_limited(self):
        statuses = [self._login('wrong-password').status_code for _ in range(11)]
        self.assertEqual(statuses[:10], [401] * 10)
        self.assertEqual(statuses[10], 429)

    def test_registration_is_limited(self):
        def register(index):
            return self.client.post('/api/users/register/', {
                'username': f'user{index}', 'email': f'user{index}@example.com',
                'password': PASSWORD, 'password2': PASSWORD,
            }, format='json').status_code
        statuses = [register(index) for index in range(6)]
        self.assertEqual(statuses[:5], [201] * 5)
        self.assertEqual(statuses[5], 429)

    def test_logout_makes_the_refresh_token_unusable(self):
        refresh = self._login().json()['refresh']
        self.assertEqual(self.client.post('/api/token/blacklist/', {'refresh': refresh}, format='json').status_code, 200)
        self.assertEqual(self.client.post('/api/token/refresh/', {'refresh': refresh}, format='json').status_code, 401)

    def test_a_rotated_refresh_token_cannot_be_reused(self):
        refresh = self._login().json()['refresh']
        self.assertEqual(self.client.post('/api/token/refresh/', {'refresh': refresh}, format='json').status_code, 200)
        self.assertEqual(self.client.post('/api/token/refresh/', {'refresh': refresh}, format='json').status_code, 401)

    def test_profile_cannot_take_another_users_email(self):
        User.objects.create_user('ola', 'ola@example.com', PASSWORD)
        self.client.force_authenticate(self.user)
        response = self.client.patch('/api/users/profile/', {'email': 'OLA@example.com'}, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.client.patch('/api/users/profile/', {'email': 'ala@example.com'}, format='json').status_code, 200)

    def test_legacy_transform_api_is_off_by_default(self):
        self.assertEqual(self.client.get('/api/transform/operations/').status_code, 404)
