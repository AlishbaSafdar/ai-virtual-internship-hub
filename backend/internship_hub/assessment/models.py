from django.db import models
from django.conf import settings
from mongoengine import Document, StringField, IntField


class Domain(models.Model):
    name = models.CharField(max_length=100)

    def __str__(self):
        return self.name


class Question(models.Model):
    domain = models.ForeignKey(Domain, on_delete=models.CASCADE)
    question_text = models.CharField(max_length=255)

    option_a = models.CharField(max_length=200)
    option_b = models.CharField(max_length=200)
    option_c = models.CharField(max_length=200)
    option_d = models.CharField(max_length=200)

    correct_option = models.CharField(
        max_length=1,
        choices=[('A', 'A'), ('B', 'B'), ('C', 'C'), ('D', 'D')]
    )

    def __str__(self):
        return self.question_text


class AssessmentResult(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )
    domain = models.ForeignKey(Domain, on_delete=models.CASCADE)
    score = models.IntegerField()
    total_questions = models.IntegerField()
    difficulty = models.CharField(max_length=50, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        user_name = self.user.username if self.user else "Anonymous"
        return f"{user_name} - {self.domain.name}"


class Internship(models.Model):
    domain = models.ForeignKey(Domain, on_delete=models.CASCADE)
    title = models.CharField(max_length=150)
    description = models.TextField()
    duration_weeks = models.IntegerField()

    def __str__(self):
        return self.title


class TestMongo(Document):
    name = StringField(required=True)
    marks = IntField()


class TaskSubmission(models.Model):

    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('needs_improvement', 'Needs Improvement'),
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    task_title = models.CharField(max_length=255)
    domain = models.CharField(max_length=255)
    content = models.TextField(blank=True, default="")

    # AI evaluation fields
    score = models.FloatField(null=True, blank=True)
    feedback = models.TextField(null=True, blank=True)

    # ✅ NEW — Plagiarism and Design score fields
    plagiarism_percent = models.FloatField(null=True, blank=True, default=0.0)
    design_score = models.FloatField(null=True, blank=True)

    # Mentor review fields
    mentor_comment = models.TextField(null=True, blank=True)
    mentor_status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    file = models.FileField(upload_to='submissions/', null=True, blank=True)

    def __str__(self):
        user_name = self.user.username if self.user else "Anonymous"
        return f"{user_name} - {self.task_title}"