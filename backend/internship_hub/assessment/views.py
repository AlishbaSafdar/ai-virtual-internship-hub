from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from .models import Question, AssessmentResult, Internship, Domain, TaskSubmission
from .serializers import QuestionSerializer
from collections import defaultdict
import random
from .mongo_models import Task
from .ai_evaluator import evaluate_submission
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

# ==========================================
# STUDENT VIEWS
# ==========================================

@method_decorator(csrf_exempt, name='dispatch')
class SubmitAssessmentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        if AssessmentResult.objects.filter(user=user).exists():
            return Response(
                {"error": "You have already completed the assessment"},
                status=400
            )

        answers = request.data.get("answers", [])

        if not answers or len(answers) < 12:
            return Response(
                {"error": "All questions must be answered"},
                status=400
            )

        domain_scores = defaultdict(int)
        domain_totals = defaultdict(int)

        for ans in answers:
            try:
                question = Question.objects.get(id=ans["question_id"])
                domain = question.domain
                domain_totals[domain] += 1
                if ans["selected_option"] == question.correct_option:
                    domain_scores[domain] += 1
            except Question.DoesNotExist:
                continue

        best_domain = None
        best_score = 0
        best_total = 0

        for domain in domain_scores:
            score = domain_scores[domain]
            total = domain_totals[domain]
            if score > best_score:
                best_score = score
                best_domain = domain
                best_total = total

        percentage = (best_score / best_total) * 100 if best_total > 0 else 0

        if percentage < 40:
            difficulty = "Beginner"
        elif percentage < 75:
            difficulty = "Intermediate"
        else:
            difficulty = "Advanced"

        AssessmentResult.objects.create(
            user=user,
            domain=best_domain,
            score=best_score,
            total_questions=best_total,
            difficulty=difficulty
        )

        return Response({
            "recommended_domain": best_domain.name if best_domain else None,
            "score": best_score,
            "difficulty": difficulty
        })


class AssessmentResultView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        result = AssessmentResult.objects.filter(
            user=request.user
        ).order_by('-created_at').first()

        if not result:
            return Response(
                {"message": "No assessment result found"},
                status=404
            )

        percentage = (result.score / result.total_questions) * 100

        return Response({
            "domain": result.domain.name,
            "score": result.score,
            "total_questions": result.total_questions,
            "percentage": percentage,
            "recommended_domain": result.domain.name,
            "difficulty": result.difficulty
        })


class RecommendedInternshipsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        result = AssessmentResult.objects.filter(
            user=request.user
        ).order_by('-created_at').first()

        if not result:
            return Response(
                {"message": "Assessment not completed"},
                status=404
            )

        internships = Internship.objects.filter(domain=result.domain)

        data = []
        for i in internships:
            data.append({
                "title": i.title,
                "description": i.description,
                "duration_weeks": i.duration_weeks
            })

        return Response({
            "recommended_domain": result.domain.name,
            "internships": data
        })


class QuestionListView(APIView):
    def get(self, request):
        selected_questions = []
        domains = Domain.objects.all()

        for domain in domains:
            domain_questions = list(Question.objects.filter(domain=domain))
            if len(domain_questions) <= 4:
                selected_questions.extend(domain_questions)
            else:
                selected_questions.extend(random.sample(domain_questions, 4))

        random.shuffle(selected_questions)
        serializer = QuestionSerializer(selected_questions, many=True)
        return Response(serializer.data)


class RecommendedTasksView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        result = AssessmentResult.objects.filter(
            user=request.user
        ).order_by('-created_at').first()

        if not result:
            return Response(
                {"message": "No assessment result found"},
                status=404
            )

        domain_name = result.domain.name
        percentage = (result.score / result.total_questions) * 100

        if percentage < 40:
            difficulty = "Beginner"
        elif percentage < 75:
            difficulty = "Intermediate"
        else:
            difficulty = "Advanced"

        tasks = Task.objects(domain=domain_name, difficulty=difficulty)

        task_list = []
        for t in tasks:
            task_list.append({
                "title": t.title,
                "description": t.description,
                "difficulty": t.difficulty
            })

        return Response({
            "recommended_domain": domain_name,
            "difficulty_level": difficulty,
            "tasks": task_list
        })


class SubmitTaskView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        content = request.data.get("content", "")
        task_title = request.data.get("task_title")
        domain = request.data.get("domain")
        uploaded_file = request.FILES.get("design_file")

        # ✅ NEW — Prevent duplicate submission of the same task
        already_submitted = TaskSubmission.objects.filter(
            user=request.user,
            task_title=task_title
        ).exists()

        if already_submitted:
            return Response(
                {"error": "You have already submitted this task."},
                status=400
                )

        if not content and not uploaded_file:
            return Response(
                {"error": "Please provide content or upload a file"},
                status=400
            )

        # ✅ Get previous submissions for plagiarism check
        previous_submissions = list(
            TaskSubmission.objects.filter(
                domain=domain
            ).exclude(
                content=""
            ).values_list('content', flat=True)
        )

        # ✅ Handle image upload
        image_path = None
        if uploaded_file and domain == "Graphic Designing":
            import os
            from django.conf import settings as django_settings

            upload_dir = os.path.join(
                django_settings.MEDIA_ROOT, 'submissions'
            )
            os.makedirs(upload_dir, exist_ok=True)

            file_path = os.path.join(upload_dir, uploaded_file.name)
            with open(file_path, 'wb+') as destination:
                for chunk in uploaded_file.chunks():
                    destination.write(chunk)
            image_path = file_path

        # ✅ Run AI Evaluation
        result = evaluate_submission(
            content=content if content else "No text provided",
            domain=domain,
            previous_submissions=previous_submissions,
            image_path=image_path
        )

        # ✅ Save submission with all fields
        submission = TaskSubmission.objects.create(
            user=request.user if request.user.is_authenticated else None,
            task_title=task_title,
            domain=domain,
            content=content,
            score=result["score"],
            feedback=result["feedback"],
            plagiarism_percent=result.get("plagiarism_percent", 0.0),
            design_score=result.get("design_score"),
            file=uploaded_file if uploaded_file else None
        )

        return Response({
            "score": submission.score,
            "feedback": submission.feedback,
            "plagiarism_percent": submission.plagiarism_percent,
            "design_score": submission.design_score,
        })

class SubmissionHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        submissions = TaskSubmission.objects.filter(
            user=request.user
        ).order_by('-created_at')

        data = []
        for s in submissions:
            # ✅ Build file URL if file exists
            file_url = None
            if s.file:
                file_url = request.build_absolute_uri(
                    s.file.url
                )

            data.append({
                "id": s.id,
                "task_title": s.task_title,
                "domain": s.domain,
                "content": s.content,
                "score": s.score,
                "feedback": s.feedback,
                "plagiarism_percent": s.plagiarism_percent,
                "design_score": s.design_score,
                "mentor_comment": s.mentor_comment,
                "mentor_status": s.mentor_status,
                "file_url": file_url,
                "created_at": s.created_at,
            })

        return Response(data)

# ==========================================
# MENTOR VIEWS
# ==========================================

class MentorSubmissionsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'mentor':
            return Response(
                {"error": "Access denied. Mentors only."},
                status=403
            )

        submissions = TaskSubmission.objects.select_related(
            'user'
        ).order_by('-created_at')

        data = []
        for s in submissions:
            # ✅ Build file URL if file exists
            file_url = None
            if s.file:
                file_url = request.build_absolute_uri(s.file.url)

            data.append({
                "id": s.id,
                "student_name": s.user.username if s.user else "Unknown",
                "task_title": s.task_title,
                "domain": s.domain,
                "content": s.content,
                "score": s.score,
                "ai_feedback": s.feedback,
                "plagiarism_percent": s.plagiarism_percent,
                "design_score": s.design_score,
                "mentor_comment": s.mentor_comment or "",
                "mentor_status": s.mentor_status,
                "file_url": file_url,
                "created_at": s.created_at,
            })

        return Response(data)

class MentorFeedbackView(APIView):
    """
    Mentor adds comment and status to a specific submission
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, submission_id):
        # Only mentors can access this
        if request.user.role != 'mentor':
            return Response(
                {"error": "Access denied. Mentors only."},
                status=403
            )

        try:
            submission = TaskSubmission.objects.get(id=submission_id)
        except TaskSubmission.DoesNotExist:
            return Response(
                {"error": "Submission not found"},
                status=404
            )

        mentor_comment = request.data.get("mentor_comment", "")
        mentor_status = request.data.get("mentor_status", "pending")

        # Validate status value
        valid_statuses = ['pending', 'approved', 'needs_improvement']
        if mentor_status not in valid_statuses:
            return Response(
                {"error": "Invalid status value"},
                status=400
            )

        submission.mentor_comment = mentor_comment
        submission.mentor_status = mentor_status
        submission.save()

        return Response({
            "message": "Feedback saved successfully",
            "mentor_comment": submission.mentor_comment,
            "mentor_status": submission.mentor_status
        })

class MentorStudentProgressView(APIView):
    """
    Returns progress data for all students
    so mentor can see score trends over time
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'mentor':
            return Response(
                {"error": "Access denied. Mentors only."},
                status=403
            )

        # Get all students who have submissions
        from django.contrib.auth import get_user_model
        User = get_user_model()

        # Get all unique students who have submissions
        student_ids = TaskSubmission.objects.filter(
            user__isnull=False
        ).values_list('user', flat=True).distinct()

        students_progress = []

        for student_id in student_ids:
            try:
                student = User.objects.get(id=student_id)
            except User.DoesNotExist:
                continue

            # Get all submissions for this student ordered by date
            submissions = TaskSubmission.objects.filter(
                user=student
            ).order_by('created_at')

            if not submissions.exists():
                continue

            # Build score history
            score_history = []
            for s in submissions:
                score_history.append({
                    "task_title": s.task_title,
                    "score": s.score or 0,
                    "date": s.created_at.strftime("%d %b"),
                    "domain": s.domain,
                    "mentor_status": s.mentor_status,
                })

            # Calculate average score
            scores = [s.score or 0 for s in submissions]
            avg_score = round(sum(scores) / len(scores), 1)

            # Get assessment result for domain info
            assessment = AssessmentResult.objects.filter(
                user=student
            ).first()

            students_progress.append({
                "student_id": student.id,
                "student_name": student.username,
                "domain": assessment.domain.name if assessment else "Unknown",
                "difficulty": assessment.difficulty if assessment else "Unknown",
                "total_submissions": submissions.count(),
                "avg_score": avg_score,
                "score_history": score_history,
            })

        return Response(students_progress)

# ==========================================
# ANALYTICS VIEWS (FR9)
# ==========================================

class StudentAnalyticsView(APIView):
    """
    Returns analytics data for the logged-in student.
    Uses KMeans Clustering to group students by performance.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from sklearn.cluster import KMeans
        import numpy as np
        from django.contrib.auth import get_user_model

        User = get_user_model()
        current_user = request.user

        # ✅ Get current student's submissions
        my_submissions = TaskSubmission.objects.filter(
            user=current_user
        ).order_by('created_at')

        if not my_submissions.exists():
            return Response({
                "message": "No submissions found. Submit tasks to see analytics.",
                "has_data": False
            })

        # ✅ Build score history for charts
        score_history = []
        domain_scores = {}

        for s in my_submissions:
            score_history.append({
                "task_title": s.task_title,
                "score": s.score or 0,
                "date": s.created_at.strftime("%d %b %Y"),
                "domain": s.domain,
                "mentor_status": s.mentor_status,
            })

            # Group scores by domain
            if s.domain not in domain_scores:
                domain_scores[s.domain] = []
            domain_scores[s.domain].append(s.score or 0)

        # ✅ Calculate domain averages for bar chart
        domain_avg = {}
        for domain, scores in domain_scores.items():
            domain_avg[domain] = round(sum(scores) / len(scores), 1)

        # ✅ My stats
        all_my_scores = [s["score"] for s in score_history]
        my_avg = round(sum(all_my_scores) / len(all_my_scores), 1)
        my_best = max(all_my_scores)
        my_latest = all_my_scores[-1]

        # =========================
        # KMEANS CLUSTERING
        # Groups ALL students into 3 performance clusters
        # Cluster 0 = Needs Improvement
        # Cluster 1 = Average
        # Cluster 2 = High Performer
        # =========================

        # Get all students with submissions
        student_ids = TaskSubmission.objects.filter(
            user__isnull=False
        ).values_list('user', flat=True).distinct()

        student_data = []
        student_labels = []

        for sid in student_ids:
            subs = TaskSubmission.objects.filter(user_id=sid)
            if subs.exists():
                scores = [s.score or 0 for s in subs]
                avg = sum(scores) / len(scores)
                total = subs.count()
                student_data.append([avg, total])
                student_labels.append(sid)

        # KMeans needs at least 3 data points
        # If fewer students exist use rule-based fallback
        my_cluster_label = "Not enough data"
        my_cluster_color = "#6c757d"
        all_students_clusters = []

        if len(student_data) >= 3:
            # ✅ Apply KMeans with 3 clusters
            X = np.array(student_data)
            kmeans = KMeans(n_clusters=3, random_state=42, n_init=10)
            kmeans.fit(X)
            labels = kmeans.labels_

            # ✅ Sort clusters by center avg score
            # so we can label them correctly
            centers = kmeans.cluster_centers_
            sorted_clusters = sorted(
                range(3),
                key=lambda i: centers[i][0]
            )

            cluster_names = {
                sorted_clusters[0]: ("Needs Improvement", "#dc3545"),
                sorted_clusters[1]: ("Average Performer", "#fd7e14"),
                sorted_clusters[2]: ("High Performer", "#198754"),
            }

            # Find current user's cluster
            if current_user.id in student_labels:
                idx = student_labels.index(current_user.id)
                my_cluster_num = labels[idx]
                my_cluster_label, my_cluster_color = cluster_names[my_cluster_num]

            # Build all students cluster data for display
            for i, sid in enumerate(student_labels):
                try:
                    u = User.objects.get(id=sid)
                    cluster_num = labels[i]
                    name, color = cluster_names[cluster_num]
                    all_students_clusters.append({
                        "student_name": u.username,
                        "avg_score": round(student_data[i][0], 1),
                        "total_submissions": int(student_data[i][1]),
                        "cluster": name,
                        "cluster_color": color,
                        "is_current_user": sid == current_user.id,
                    })
                except User.DoesNotExist:
                    continue

        elif len(student_data) >= 1:
            # ✅ Rule-based fallback when fewer than 3 students
            if my_avg >= 7:
                my_cluster_label = "High Performer"
                my_cluster_color = "#198754"
            elif my_avg >= 5:
                my_cluster_label = "Average Performer"
                my_cluster_color = "#fd7e14"
            else:
                my_cluster_label = "Needs Improvement"
                my_cluster_color = "#dc3545"

            all_students_clusters.append({
                "student_name": current_user.username,
                "avg_score": my_avg,
                "total_submissions": len(all_my_scores),
                "cluster": my_cluster_label,
                "cluster_color": my_cluster_color,
                "is_current_user": True,
            })

        return Response({
            "has_data": True,
            "my_stats": {
                "avg_score": my_avg,
                "best_score": my_best,
                "latest_score": my_latest,
                "total_submissions": len(all_my_scores),
            },
            "score_history": score_history,
            "domain_avg": domain_avg,
            "my_cluster": {
                "label": my_cluster_label,
                "color": my_cluster_color,
            },
            "all_students_clusters": all_students_clusters,
        })

# ==========================================
# PORTFOLIO VIEWS (FR6)
# ==========================================

class GeneratePortfolioView(APIView):
    """
    Generates a professional PDF portfolio for the logged-in student
    containing assessment result, task submissions, scores and mentor feedback
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from reportlab.lib.pagesizes import A4
        from reportlab.lib import colors
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import inch, cm
        from reportlab.platypus import (
            SimpleDocTemplate, Paragraph, Spacer,
            Table, TableStyle, HRFlowable
        )
        from reportlab.lib.enums import TA_CENTER, TA_LEFT
        from django.http import HttpResponse
        import io
        from datetime import datetime

        user = request.user

        # ✅ Get assessment result
        assessment = AssessmentResult.objects.filter(
            user=user
        ).order_by('-created_at').first()

        # ✅ Get all submissions
        submissions = TaskSubmission.objects.filter(
            user=user
        ).order_by('created_at')

        # ✅ Create PDF buffer
        buffer = io.BytesIO()

        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=2*cm,
            leftMargin=2*cm,
            topMargin=2*cm,
            bottomMargin=2*cm
        )

        # ✅ Define styles
        styles = getSampleStyleSheet()

        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Title'],
            fontSize=24,
            textColor=colors.HexColor('#0d6efd'),
            spaceAfter=6,
            alignment=TA_CENTER,
            fontName='Helvetica-Bold'
        )

        subtitle_style = ParagraphStyle(
            'CustomSubtitle',
            parent=styles['Normal'],
            fontSize=11,
            textColor=colors.HexColor('#6c757d'),
            spaceAfter=4,
            alignment=TA_CENTER,
        )

        section_heading_style = ParagraphStyle(
            'SectionHeading',
            parent=styles['Normal'],
            fontSize=13,
            textColor=colors.HexColor('#212529'),
            spaceBefore=14,
            spaceAfter=8,
            fontName='Helvetica-Bold',
            borderPad=4,
        )

        body_style = ParagraphStyle(
            'CustomBody',
            parent=styles['Normal'],
            fontSize=10,
            textColor=colors.HexColor('#495057'),
            spaceAfter=4,
            leading=14,
        )

        label_style = ParagraphStyle(
            'LabelStyle',
            parent=styles['Normal'],
            fontSize=9,
            textColor=colors.HexColor('#6c757d'),
            fontName='Helvetica-Bold',
        )

        # ✅ Build content
        content = []

        # ── HEADER ──
        content.append(Spacer(1, 0.3*inch))
        content.append(Paragraph("AI Virtual Internship Hub", title_style))
        content.append(Paragraph("Student Portfolio", subtitle_style))
        content.append(Paragraph(
            f"Generated on {datetime.now().strftime('%B %d, %Y')}",
            subtitle_style
        ))
        content.append(Spacer(1, 0.2*inch))
        content.append(HRFlowable(
            width="100%", thickness=2,
            color=colors.HexColor('#0d6efd')
        ))
        content.append(Spacer(1, 0.2*inch))

        # ── STUDENT INFO ──
        content.append(Paragraph("Student Information", section_heading_style))

        student_data = [
            ["Name", user.username],
            ["Email", user.email or "Not provided"],
            ["Role", "Student"],
        ]

        if assessment:
            student_data += [
                ["Domain", assessment.domain.name],
                ["Difficulty Level", assessment.difficulty or "N/A"],
                ["Assessment Score",
                 f"{assessment.score} / {assessment.total_questions}"],
                ["Assessment Date",
                 assessment.created_at.strftime("%B %d, %Y")],
            ]

        student_table = Table(
            student_data,
            colWidths=[3.5*cm, 13*cm]
        )
        student_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1),
             colors.HexColor('#f0f4ff')),
            ('TEXTCOLOR', (0, 0), (0, -1),
             colors.HexColor('#0d6efd')),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('PADDING', (0, 0), (-1, -1), 8),
            ('ROWBACKGROUNDS', (0, 0), (-1, -1),
             [colors.white, colors.HexColor('#f8f9fa')]),
            ('GRID', (0, 0), (-1, -1), 0.5,
             colors.HexColor('#dee2e6')),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))

        content.append(student_table)
        content.append(Spacer(1, 0.2*inch))
        content.append(HRFlowable(
            width="100%", thickness=0.5,
            color=colors.HexColor('#dee2e6')
        ))

        # ── SUBMISSIONS ──
        content.append(Paragraph(
            f"Task Submissions ({submissions.count()} total)",
            section_heading_style
        ))

        if not submissions.exists():
            content.append(Paragraph(
                "No task submissions yet.",
                body_style
            ))
        else:
            for i, sub in enumerate(submissions, 1):
                # Submission header
                content.append(Spacer(1, 0.1*inch))

                # Task title row
                task_header_data = [[
                    f"Task {i}: {sub.task_title}",
                    f"Score: {sub.score}/10" if sub.score else "Score: N/A"
                ]]
                task_header_table = Table(
                    task_header_data,
                    colWidths=[12*cm, 4.5*cm]
                )
                task_header_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, -1),
                     colors.HexColor('#0d6efd')),
                    ('TEXTCOLOR', (0, 0), (-1, -1), colors.white),
                    ('FONTNAME', (0, 0), (-1, -1), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, 0), (-1, -1), 10),
                    ('PADDING', (0, 0), (-1, -1), 8),
                    ('ALIGN', (1, 0), (1, 0), 'RIGHT'),
                ]))
                content.append(task_header_table)

                # Task details
                detail_data = [
                    ["Domain", sub.domain],
                    ["Submitted", sub.created_at.strftime("%B %d, %Y")],
                ]

                if sub.plagiarism_percent is not None:
                    plagiarism_level = (
                        "High Risk" if sub.plagiarism_percent >= 70
                        else "Moderate" if sub.plagiarism_percent >= 40
                        else "Original"
                    )
                    detail_data.append([
                        "Plagiarism Check",
                        f"{sub.plagiarism_percent}% similarity — {plagiarism_level}"
                    ])

                if sub.design_score is not None:
                    detail_data.append([
                        "Design Score",
                        f"{sub.design_score}/10"
                    ])

                detail_table = Table(
                    detail_data,
                    colWidths=[3.5*cm, 13*cm]
                )
                detail_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (0, -1),
                     colors.HexColor('#f8f9fa')),
                    ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, 0), (-1, -1), 9),
                    ('TEXTCOLOR', (0, 0), (0, -1),
                     colors.HexColor('#495057')),
                    ('PADDING', (0, 0), (-1, -1), 6),
                    ('GRID', (0, 0), (-1, -1), 0.3,
                     colors.HexColor('#dee2e6')),
                    ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                ]))
                content.append(detail_table)

                # AI Feedback
                if sub.feedback:
                    content.append(Spacer(1, 0.05*inch))
                    content.append(Paragraph("AI Feedback:", label_style))
                    # Clean feedback text for PDF
                    clean_feedback = sub.feedback.replace(
                        '<', '&lt;'
                    ).replace('>', '&gt;')
                    content.append(Paragraph(clean_feedback, body_style))

                # Mentor Review
                if sub.mentor_comment or sub.mentor_status != 'pending':
                    content.append(Spacer(1, 0.05*inch))

                    status_label = {
                        'approved': 'Approved',
                        'needs_improvement': 'Needs Improvement',
                        'pending': 'Pending Review'
                    }.get(sub.mentor_status, 'Pending Review')

                    content.append(Paragraph(
                        f"Mentor Review — Status: {status_label}",
                        label_style
                    ))

                    if sub.mentor_comment:
                        clean_comment = sub.mentor_comment.replace(
                            '<', '&lt;'
                        ).replace('>', '&gt;')
                        content.append(
                            Paragraph(clean_comment, body_style)
                        )

                content.append(Spacer(1, 0.1*inch))
                content.append(HRFlowable(
                    width="100%", thickness=0.3,
                    color=colors.HexColor('#dee2e6')
                ))

        # ── SUMMARY ──
        content.append(Spacer(1, 0.2*inch))
        content.append(Paragraph("Performance Summary", section_heading_style))

        if submissions.exists():
            scores = [s.score or 0 for s in submissions]
            avg_score = round(sum(scores) / len(scores), 1)
            best_score = max(scores)
            approved_count = submissions.filter(
                mentor_status='approved'
            ).count()

            summary_data = [
                ["Total Tasks Submitted",
                 str(submissions.count())],
                ["Average Score",
                 f"{avg_score} / 10"],
                ["Best Score",
                 f"{best_score} / 10"],
                ["Mentor Approved Tasks",
                 str(approved_count)],
            ]

            if assessment:
                summary_data.append([
                    "Performance Level",
                    assessment.difficulty or "N/A"
                ])

            summary_table = Table(
                summary_data,
                colWidths=[6*cm, 10.5*cm]
            )
            summary_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (0, -1),
                 colors.HexColor('#d1e7dd')),
                ('TEXTCOLOR', (0, 0), (0, -1),
                 colors.HexColor('#198754')),
                ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, -1), 10),
                ('PADDING', (0, 0), (-1, -1), 8),
                ('ROWBACKGROUNDS', (0, 0), (-1, -1),
                 [colors.white, colors.HexColor('#f8f9fa')]),
                ('GRID', (0, 0), (-1, -1), 0.5,
                 colors.HexColor('#dee2e6')),
            ]))
            content.append(summary_table)
        else:
            content.append(Paragraph(
                "No submissions to summarize yet.",
                body_style
            ))

        # ── FOOTER ──
        content.append(Spacer(1, 0.3*inch))
        content.append(HRFlowable(
            width="100%", thickness=1,
            color=colors.HexColor('#0d6efd')
        ))
        content.append(Spacer(1, 0.1*inch))
        content.append(Paragraph(
            "AI Virtual Internship Hub | Final Year Project | "
            f"Generated {datetime.now().strftime('%B %d, %Y')}",
            subtitle_style
        ))

        # ✅ Build PDF
        doc.build(content)
        buffer.seek(0)

        # ✅ Return as downloadable PDF response
        filename = f"portfolio_{user.username}_{datetime.now().strftime('%Y%m%d')}.pdf"
        response = HttpResponse(buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response

# ==========================================
# CHATBOT VIEW (FR7)
# ==========================================

class ChatbotView(APIView):
    """
    AI Chatbot for career guidance using Gemini API + NLTK
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        from django.conf import settings as django_settings

        user_message = request.data.get("message", "").strip()

        if not user_message:
            return Response(
                {"error": "Message cannot be empty"},
                status=400
            )

        # =========================
        # NLP STEP 1 — Intent Detection using NLTK
        # Detects what category the question belongs to
        # before sending to Gemini
        # =========================
        import nltk
        from nltk.tokenize import word_tokenize
        from nltk.corpus import stopwords

        nltk.download('punkt', quiet=True)
        nltk.download('stopwords', quiet=True)
        nltk.download('punkt_tab', quiet=True)

        tokens = word_tokenize(user_message.lower())
        stop_words = set(stopwords.words('english'))
        keywords = [
            w for w in tokens
            if w.isalpha() and w not in stop_words
        ]

        # ✅ Detect intent based on keywords
        freelancing_keywords = [
            'freelance', 'freelancing', 'fiverr', 'upwork',
            'client', 'project', 'proposal', 'gig', 'profile',
            'portfolio', 'rate', 'payment', 'contract'
        ]
        career_keywords = [
            'career', 'job', 'skill', 'learn', 'course',
            'domain', 'programming', 'design', 'writing',
            'marketing', 'assistant', 'startup', 'business',
            'improve', 'growth', 'salary', 'income'
        ]
        platform_keywords = [
            'platform', 'website', 'tool', 'software',
            'app', 'use', 'best', 'recommend'
        ]

        detected_intent = "general"
        for kw in keywords:
            if kw in freelancing_keywords:
                detected_intent = "freelancing"
                break
            elif kw in career_keywords:
                detected_intent = "career"
                break
            elif kw in platform_keywords:
                detected_intent = "platform"
                break

        # =========================
        # NLP STEP 2 — Build context-aware prompt
        # Based on detected intent
        # =========================
        intent_context = {
            "freelancing": "The student is asking about freelancing work, clients, or platforms.",
            "career": "The student is asking about career development or skill improvement.",
            "platform": "The student is asking about tools or platforms to use.",
            "general": "The student has a general question about internship or work.",
        }

        system_prompt = f"""You are a helpful AI career guide for the AI Virtual Internship Hub platform.
Your role is to help students with:
- Freelancing tips and strategies
- Career guidance for beginners
- Skill development advice
- Tips for Fiverr, Upwork and similar platforms
- Domain-specific guidance (Graphic Design, Virtual Assistant, Startup Strategies)
- Portfolio and proposal writing tips

Context: {intent_context[detected_intent]}

Important rules:
- Keep answers concise and practical (maximum 3-4 paragraphs)
- Focus only on freelancing, career, and skill development topics
- If asked something unrelated, politely redirect to career topics
- Be encouraging and supportive to beginner students
- Use simple language that students can understand easily"""

        # =========================
        # GEMINI API CALL (LLM)
        # =========================
        # ✅ New code — using updated google.genai package
        try:
            from google import genai as google_genai

            client = google_genai.Client(
                api_key=django_settings.GEMINI_API_KEY
            )

            response = client.models.generate_content(
                model='models/gemini-2.5-flash',
                contents=f"{system_prompt}\n\nStudent question: {user_message}"
            )

            bot_reply = response.text

        except Exception as e:
            print(f"CHATBOT ERROR: {e}")
            bot_reply = (
                "I'm having trouble connecting right now. "
                "Please try again in a moment. "
                "For urgent questions about freelancing, "
                "visit https://www.fiverr.com/resources/guides "
                "or https://www.upwork.com/resources"
            )
           
        return Response({
            "reply": bot_reply,
            "intent": detected_intent,
        })

# ==========================================
# ADMIN VIEWS (FR8)
# ==========================================

class AdminStatsView(APIView):
    """
    Returns system-wide stats for the admin dashboard
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from django.contrib.auth import get_user_model
        User = get_user_model()

        # ✅ Only admins can access this
        if request.user.role != 'admin':
            return Response(
                {"error": "Access denied. Admins only."},
                status=403
            )

        # ✅ User stats
        total_users = User.objects.count()
        total_students = User.objects.filter(role='student').count()
        total_mentors = User.objects.filter(role='mentor').count()
        total_admins = User.objects.filter(role='admin').count()

        # ✅ Assessment stats
        total_assessments = AssessmentResult.objects.count()

        # ✅ Submission stats
        total_submissions = TaskSubmission.objects.count()
        approved_submissions = TaskSubmission.objects.filter(
            mentor_status='approved'
        ).count()
        pending_submissions = TaskSubmission.objects.filter(
            mentor_status='pending'
        ).count()
        needs_improvement = TaskSubmission.objects.filter(
            mentor_status='needs_improvement'
        ).count()

        # ✅ Domain breakdown
        domain_stats = []
        domains = Domain.objects.all()
        for domain in domains:
            count = AssessmentResult.objects.filter(
                domain=domain
            ).count()
            domain_stats.append({
                "domain": domain.name,
                "students": count,
            })

        # ✅ Recent submissions (last 10)
        recent_submissions = TaskSubmission.objects.select_related(
            'user'
        ).order_by('-created_at')[:10]

        recent_data = []
        for s in recent_submissions:
            recent_data.append({
                "id": s.id,
                "student": s.user.username if s.user else "Unknown",
                "task_title": s.task_title,
                "domain": s.domain,
                "score": s.score,
                "mentor_status": s.mentor_status,
                "created_at": s.created_at.strftime("%d %b %Y"),
            })

        # ✅ All users list
        all_users = User.objects.all().order_by('-date_joined')
        users_data = []
        for u in all_users:
            assessment = AssessmentResult.objects.filter(
                user=u
            ).first()
            submissions_count = TaskSubmission.objects.filter(
                user=u
            ).count()
            users_data.append({
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "role": u.role,
                "is_active": u.is_active,
                "date_joined": u.date_joined.strftime("%d %b %Y"),
                "domain": assessment.domain.name if assessment else "N/A",
                "submissions": submissions_count,
            })

        return Response({
            "user_stats": {
                "total": total_users,
                "students": total_students,
                "mentors": total_mentors,
                "admins": total_admins,
            },
            "assessment_stats": {
                "total": total_assessments,
            },
            "submission_stats": {
                "total": total_submissions,
                "approved": approved_submissions,
                "pending": pending_submissions,
                "needs_improvement": needs_improvement,
            },
            "domain_stats": domain_stats,
            "recent_submissions": recent_data,
            "all_users": users_data,
        })