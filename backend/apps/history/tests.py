from django.contrib.auth.models import User
from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase

from history.models import TransformationHistory


def entry(**overrides):
    return {'operation': 'sort_lines', 'parameters': {}, 'input_text': 'b\na', 'output_text': 'a\nb',
            'statistics': {}, **overrides}


class HistoryApiTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.user = User.objects.create_user('ala', 'ala@example.com', 'correct-horse-battery')
        self.other = User.objects.create_user('ola', 'ola@example.com', 'correct-horse-battery')
        self.client.force_authenticate(self.user)

    def _save(self, **overrides):
        return self.client.post('/api/history/', entry(**overrides), format='json')

    def test_history_requires_login(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get('/api/history/').status_code, 401)
        self.assertEqual(self._save().status_code, 401)

    def test_users_see_and_delete_only_their_own_entries(self):
        foreign = TransformationHistory.objects.create(user=self.other, **entry())
        self.assertEqual(self._save().status_code, 201)
        self.assertEqual(self.client.get('/api/history/').json()['count'], 1)
        self.assertEqual(self.client.get(f'/api/history/{foreign.pk}/').status_code, 404)
        self.assertEqual(self.client.delete(f'/api/history/{foreign.pk}/').status_code, 404)
        self.assertEqual(self.client.post(f'/api/history/{foreign.pk}/rerun/').status_code, 404)
        self.assertTrue(TransformationHistory.objects.filter(pk=foreign.pk).exists())

    @override_settings(HISTORY_MAX_TEXT_LENGTH=10)
    def test_too_long_text_is_refused(self):
        self.assertEqual(self._save(input_text='x' * 11).status_code, 400)
        self.assertEqual(self._save(output_text='x' * 11).status_code, 400)
        self.assertEqual(self._save(input_text='x' * 10, output_text='y').status_code, 201)

    @override_settings(HISTORY_MAX_JSON_LENGTH=50)
    def test_oversized_options_are_refused(self):
        self.assertEqual(self._save(parameters={'find': 'x' * 100}).status_code, 400)
        self.assertEqual(self._save(statistics={'note': 'x' * 100}).status_code, 400)

    @override_settings(HISTORY_MAX_ENTRIES=2)
    def test_number_of_entries_per_account_is_limited(self):
        self.assertEqual([self._save().status_code for _ in range(3)], [201, 201, 400])
        self.assertIn('Historia jest pełna', str(self._save().json()))
        # Another account is not affected, and deleting makes room again.
        self.client.delete(f"/api/history/{TransformationHistory.objects.filter(user=self.user).first().pk}/")
        self.assertEqual(self._save().status_code, 201)

    def test_saving_is_rate_limited(self):
        statuses = [self._save().status_code for _ in range(31)]
        self.assertEqual(statuses[29], 201)
        self.assertEqual(statuses[30], 429)
