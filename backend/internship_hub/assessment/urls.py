from django.urls import path
from .views import (
    SubmitAssessmentView,
    AssessmentResultView,
    RecommendedInternshipsView,
    QuestionListView,
    RecommendedTasksView,
    SubmitTaskView,
    SubmissionHistoryView,
    MentorSubmissionsView,
    MentorFeedbackView,
    MentorStudentProgressView,
    StudentAnalyticsView,
    GeneratePortfolioView,
    ChatbotView,
    AdminStatsView,
)

urlpatterns = [
    # Student URLs
    path('questions/', QuestionListView.as_view()),
    path('submit/', SubmitAssessmentView.as_view()),
    path('result/', AssessmentResultView.as_view()),
    path('recommendations/', RecommendedInternshipsView.as_view()),
    path('recommended-tasks/', RecommendedTasksView.as_view()),
    path('submit-task/', SubmitTaskView.as_view()),
    path('submission-history/', SubmissionHistoryView.as_view()),
    path('analytics/', StudentAnalyticsView.as_view()),
    path('portfolio/', GeneratePortfolioView.as_view()),
    path('chatbot/', ChatbotView.as_view()),

    # Mentor URLs
    path('mentor/submissions/', MentorSubmissionsView.as_view()),
    path('mentor/feedback/<int:submission_id>/', MentorFeedbackView.as_view()),
    path('mentor/student-progress/', MentorStudentProgressView.as_view()),

    # Admin URLs
    path('admin-stats/', AdminStatsView.as_view()),
]