import re
import os
import nltk
from nltk.tokenize import word_tokenize, sent_tokenize
from nltk.corpus import stopwords

# ✅ Scikit-learn for Plagiarism Detection
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# ✅ Pillow for Image Analysis (Design Evaluation)
from PIL import Image

nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('punkt_tab', quiet=True)


# =========================
# PLAGIARISM DETECTION
# Using TF-IDF Vectorization + Cosine Similarity
# Compares new submission against all previous submissions
# =========================
def check_plagiarism(new_content, previous_submissions):
    """
    Takes the new submission text and a list of previous
    submission texts. Returns a plagiarism percentage (0-100).
    """
    if not previous_submissions:
        # No previous submissions to compare against
        return 0.0

    # Combine new content with all previous ones
    all_texts = previous_submissions + [new_content]

    # TF-IDF converts text into numerical vectors
    # Each word gets a score based on how important it is
    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(all_texts)

    # Cosine Similarity measures angle between vectors
    # 1.0 = identical, 0.0 = completely different
    new_vector = tfidf_matrix[-1]  # Last one is the new submission
    previous_vectors = tfidf_matrix[:-1]  # All others are previous

    similarities = cosine_similarity(new_vector, previous_vectors)
    max_similarity = float(similarities.max()) * 100  # Convert to percentage

    return round(max_similarity, 2)


# =========================
# DESIGN EVALUATION (Basic Level)
# Only for Graphic Designing domain
# Checks image dimensions, file size, and format
# =========================
def evaluate_design(image_path):
    """
    Takes the path of an uploaded image file.
    Returns a score and feedback based on basic image checks.
    """
    design_feedback = []
    design_score = 0

    try:
        img = Image.open(image_path)

        # Check 1 — Image Format
        valid_formats = ['JPEG', 'JPG', 'PNG', 'GIF', 'BMP', 'TIFF']
        if img.format and img.format.upper() in valid_formats:
            design_score += 2
        else:
            design_feedback.append(
                "Use a standard image format (JPEG, PNG, etc.)."
            )

        # Check 2 — Image Dimensions (minimum size check)
        width, height = img.size
        if width >= 300 and height >= 300:
            design_score += 2
            if width >= 800 and height >= 600:
                design_score += 1  # Bonus for high resolution
        else:
            design_feedback.append(
                "Image resolution is too low. "
                "Minimum recommended size is 300x300 pixels."
            )

        # Check 3 — Aspect Ratio Check
        # Good designs usually have a reasonable aspect ratio
        if width > 0 and height > 0:
            ratio = width / height
            if 0.5 <= ratio <= 3.0:
                design_score += 2
            else:
                design_feedback.append(
                    "Image aspect ratio seems unusual for a design submission."
                )

        # Check 4 — File Size Check (using file on disk)
        file_size_kb = os.path.getsize(image_path) / 1024
        if file_size_kb >= 10:
            design_score += 2
        else:
            design_feedback.append(
                "File size is very small. "
                "Ensure you are submitting actual design work."
            )

        # Check 5 — Color Mode Check
        # RGB means it is a proper color image
        if img.mode in ['RGB', 'RGBA']:
            design_score += 1
        else:
            design_feedback.append(
                "Image appears to be in non-standard color mode."
            )

    except Exception:
        design_feedback.append(
            "Could not process the uploaded image. "
            "Please upload a valid image file."
        )
        design_score = 0

    if not design_feedback:
        design_feedback.append(
            "Good design submission! "
            "Image meets the required quality standards."
        )

    return {
        "design_score": min(design_score, 10),
        "design_feedback": " ".join(design_feedback)
    }


# =========================
# MAIN EVALUATION FUNCTION
# =========================
def evaluate_submission(content, domain,
                         previous_submissions=None,
                         image_path=None):
    """
    Main function called from views.py
    content           — student's written text
    domain            — student's domain
    previous_submissions — list of previous submission texts
                          for plagiarism check
    image_path        — path to uploaded image (Graphic Designing only)
    """
    feedback = []
    score = 0

    # =========================
    # NLP STEP 1 — Tokenization
    # =========================
    words = word_tokenize(content)
    word_count = len(words)

    # =========================
    # NLP STEP 2 — Sentence Tokenization
    # =========================
    sentences = sent_tokenize(content)
    sentence_count = len(sentences)

    # =========================
    # NLP STEP 3 — Stopword Removal
    # =========================
    stop_words = set(stopwords.words('english'))
    meaningful_words = [
        w.lower() for w in words
        if w.isalpha() and w.lower() not in stop_words
    ]

    content_lower = content.lower()

    # =========================
    # BASIC CHECKS
    # =========================
    if word_count < 30:
        feedback.append("Content is too short. Add more details.")
    else:
        score += 2

    if word_count > 100:
        score += 1

    # =========================
    # DOMAIN-SPECIFIC KEYWORD LOGIC
    # =========================

    # GRAPHIC DESIGN
    if domain == "Graphic Designing":
        keywords = ["design", "color", "layout", "visual", "brand"]
        matches = sum(1 for k in keywords if k in meaningful_words)
        score += matches
        if matches < 2:
            feedback.append("Add more design-related explanation.")

    # VIRTUAL ASSISTANT
    elif domain == "Virtual Assistant":
        keywords = ["email", "schedule", "client", "data", "task"]
        matches = sum(1 for k in keywords if k in meaningful_words)
        score += matches
        if matches < 2:
            feedback.append("Include more relevant assistant tasks.")

    # STARTUP
    elif domain == "Startup Strategies and Entrepreneurship":
        keywords = ["market", "business", "customer", "strategy",
                    "revenue", "growth", "idea", "target"]
        matches = sum(1 for k in keywords if k in meaningful_words)
        score += matches
        if matches < 2:
            feedback.append("Add business-related insights.")

    # =========================
    # NLP STEP 4 — Sentence Structure Check
    # =========================
    if sentence_count < 3:
        feedback.append("Use more structured sentences.")
    else:
        score += 1

    # =========================
    # NLP STEP 5 — Word Diversity Check
    # =========================
    if len(meaningful_words) > 0:
        unique_words = set(meaningful_words)
        diversity_ratio = len(unique_words) / len(meaningful_words)
        if diversity_ratio < 0.5:
            feedback.append(
                "Too much word repetition detected. "
                "Try to use more varied language."
            )
        else:
            score += 1

    # =========================
    # PLAGIARISM CHECK
    # TF-IDF + Cosine Similarity
    # =========================
    plagiarism_percent = 0.0
    plagiarism_message = ""

    if previous_submissions and len(previous_submissions) > 0:
        plagiarism_percent = check_plagiarism(content, previous_submissions)

        if plagiarism_percent >= 70:
            # High plagiarism — deduct score
            score = max(0, score - 3)
            plagiarism_message = (
                f"High plagiarism detected ({plagiarism_percent}% similarity). "
                "This submission appears to be copied. Score reduced."
            )
            feedback.append(plagiarism_message)
        elif plagiarism_percent >= 40:
            # Medium plagiarism — warn but don't deduct
            score = max(0, score - 1)
            plagiarism_message = (
                f"Moderate similarity detected ({plagiarism_percent}%). "
                "Try to write in your own words."
            )
            feedback.append(plagiarism_message)
        else:
            plagiarism_message = (
                f"Plagiarism check passed ({plagiarism_percent}% similarity)."
            )

    # =========================
    # DESIGN EVALUATION
    # Only for Graphic Designing domain when image is uploaded
    # =========================
    design_score = 0
    design_feedback_text = ""

    if domain == "Graphic Designing" and image_path:
        design_result = evaluate_design(image_path)
        design_score = design_result["design_score"]
        design_feedback_text = design_result["design_feedback"]

        # Blend design score with text score
        # 60% text score + 40% design score
        combined = (score * 0.6) + (design_score * 0.4)
        score = round(combined)

        if design_feedback_text:
            feedback.append(f"Design evaluation: {design_feedback_text}")

    # =========================
    # FINAL FEEDBACK
    # =========================
    if len(feedback) == 0 or (
        len(feedback) == 1 and
        "Plagiarism check passed" in feedback[0]
    ):
        feedback.append("Excellent work! Well structured and relevant.")

    return {
        "score": min(score, 10),
        "feedback": " ".join(feedback),
        "plagiarism_percent": plagiarism_percent,
        "design_score": design_score if domain == "Graphic Designing" else None,
    }