"""
Serializers for history app
"""
import json

from django.conf import settings
from rest_framework import serializers
from .models import TransformationHistory


class TransformationHistorySerializer(serializers.ModelSerializer):
    """Serializer for transformation history"""
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = TransformationHistory
        fields = [
            'id',
            'username',
            'operation',
            'parameters',
            'input_text',
            'output_text',
            'statistics',
            'created_at'
        ]
        read_only_fields = ['id', 'username', 'created_at']


class TransformationHistoryCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating transformation history"""

    class Meta:
        model = TransformationHistory
        fields = [
            'operation',
            'parameters',
            'input_text',
            'output_text',
            'statistics'
        ]

    def _validate_text(self, value: str) -> str:
        limit = settings.HISTORY_MAX_TEXT_LENGTH
        if len(value) > limit:
            raise serializers.ValidationError(
                f'Ten tekst jest za długi, żeby zapisać go w historii (limit: {limit} znaków).'
            )
        return value

    def _validate_json(self, value):
        if len(json.dumps(value, ensure_ascii=False)) > settings.HISTORY_MAX_JSON_LENGTH:
            raise serializers.ValidationError('Te dane są za duże, żeby zapisać je w historii.')
        return value

    def validate_input_text(self, value: str) -> str:
        return self._validate_text(value)

    def validate_output_text(self, value: str) -> str:
        return self._validate_text(value)

    def validate_parameters(self, value):
        return self._validate_json(value)

    def validate_statistics(self, value):
        return self._validate_json(value)

    def validate(self, attrs):
        limit = settings.HISTORY_MAX_ENTRIES
        user = self.context['request'].user
        if TransformationHistory.objects.filter(user=user).count() >= limit:
            raise serializers.ValidationError(
                f'Historia jest pełna ({limit} wpisów). Usuń stare wpisy, żeby zapisać nowe.'
            )
        return attrs

    def create(self, validated_data):
        # Add user from request context
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class TransformationHistorySummarySerializer(serializers.ModelSerializer):
    """Serializer for transformation history list (without full text)"""
    username = serializers.CharField(source='user.username', read_only=True)
    input_preview = serializers.SerializerMethodField()
    output_preview = serializers.SerializerMethodField()

    class Meta:
        model = TransformationHistory
        fields = [
            'id',
            'username',
            'operation',
            'input_preview',
            'output_preview',
            'created_at'
        ]

    def get_input_preview(self, obj):
        """Get first 100 characters of input"""
        return obj.input_text[:100] + ('...' if len(obj.input_text) > 100 else '')

    def get_output_preview(self, obj):
        """Get first 100 characters of output"""
        return obj.output_text[:100] + ('...' if len(obj.output_text) > 100 else '')
