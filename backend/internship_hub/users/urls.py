from django.urls import path
from .views import RegisterView, LoginView, LogoutView, StudentDashboardView, MeView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('student-dashboard/', StudentDashboardView.as_view(), name='student-dashboard'),
    path('me/', MeView.as_view()),           # ✅ NEW
]
