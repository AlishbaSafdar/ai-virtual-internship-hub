from rest_framework import serializers
from .models import Question

class AnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    selected_option = serializers.CharField()

class QuestionSerializer(serializers.ModelSerializer):
    domain = serializers.StringRelatedField()

    class Meta:
        model = Question
        fields = [
            'id',
            'domain',
            'question_text',
            'option_a',
            'option_b',
            'option_c',
            'option_d',
        ]
