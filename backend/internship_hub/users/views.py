from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import RegisterSerializer, LoginSerializer
from .permissions import IsStudent
from django.contrib.auth import authenticate
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from assessment.models import AssessmentResult


@method_decorator(csrf_exempt, name='dispatch')
class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "User registered successfully"},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@method_decorator(csrf_exempt, name='dispatch')
class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)

        if serializer.is_valid():
            user = serializer.validated_data['user']

            if not user.is_active:
                return Response(
                    {"error": "Account disabled"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # ✅ Generate JWT tokens instead of session
            refresh = RefreshToken.for_user(user)
            access_token = str(refresh.access_token)

            has_taken_assessment = AssessmentResult.objects.filter(user=user).exists()

            return Response({
                "message": "Login successful",
                "username": user.username,
                "role": user.role,
                "has_taken_assessment": has_taken_assessment,
                "access": access_token,          # ✅ Send token to frontend
                "refresh": str(refresh),
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@method_decorator(csrf_exempt, name='dispatch')
class LogoutView(APIView):
    def post(self, request):
        # ✅ With JWT, logout just means clearing localStorage on frontend
        return Response({"message": "Logout successful"}, status=status.HTTP_200_OK)


class StudentDashboardView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request):
        return Response(
            {"message": "Welcome Student Dashboard"},
            status=status.HTTP_200_OK
        )


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        has_taken_assessment = AssessmentResult.objects.filter(user=user).exists()
        return Response({
            "username": user.username,
            "role": user.role,
            "has_taken_assessment": has_taken_assessment
        })