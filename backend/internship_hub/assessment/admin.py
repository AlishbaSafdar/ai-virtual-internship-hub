from django.contrib import admin
from .models import Domain, Question, AssessmentResult, Internship, TaskSubmission


@admin.register(Domain)
class DomainAdmin(admin.ModelAdmin):
    list_display = ('id', 'name')
    search_fields = ('name',)


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('id', 'question_text', 'domain', 'correct_option')
    list_filter = ('domain',)
    search_fields = ('question_text',)


@admin.register(AssessmentResult)
class AssessmentResultAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'domain', 'score',
                    'total_questions', 'difficulty', 'created_at')
    list_filter = ('domain', 'difficulty')
    search_fields = ('user__username',)
    ordering = ('-created_at',)


@admin.register(Internship)
class InternshipAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'domain', 'duration_weeks')
    list_filter = ('domain',)
    search_fields = ('title',)


@admin.register(TaskSubmission)
class TaskSubmissionAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'task_title', 'domain',
                    'score', 'mentor_status', 'created_at')
    list_filter = ('domain', 'mentor_status')
    search_fields = ('user__username', 'task_title')
    ordering = ('-created_at',)
    readonly_fields = ('created_at',)