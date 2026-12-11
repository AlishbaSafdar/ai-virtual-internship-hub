import React, { useEffect, useState } from "react";
import { fetchQuestions, submitAssessment } from "../services/api";
import { useNavigate } from "react-router-dom";
import { Container, Card, Form, Button, Alert } from "react-bootstrap";

function Assessment() {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    fetchQuestions()
      .then((res) => {
        setQuestions(res.data);
      })
      .catch((err) => {
        console.error("Error fetching questions", err);
      });
  }, []);

  const handleChange = (questionId, option) => {
    setAnswers({
      ...answers,
      [questionId]: option,
    });

    // Clear error when user starts answering
    setError("");
  };

  const handleSubmit = () => {
    const totalQuestions = questions.length;
    const answered = Object.keys(answers).length;

    // ✅ VALIDATION
    if (answered !== totalQuestions) {
      setError("Please answer all questions before submitting!");
      return;
    }

    // ✅ Format answers
    const formattedAnswers = Object.entries(answers).map(
      ([questionId, selectedOption]) => ({
        question_id: parseInt(questionId),
        selected_option: selectedOption,
      })
    );

    const payload = { answers: formattedAnswers };

    submitAssessment(payload)
      .then(() => {
        navigate("/result");
      })
      .catch(() => {
        setError("Submission failed. Please try again.");
      });
  };

  return (
    <Container className="mt-5">
      <Card className="p-4 shadow">
        <h3 className="text-center text-success mb-4">
          Skill Assessment Test
        </h3>

        {/* ✅ Error Message */}
        {error && (
          <Alert variant="danger" className="text-center">
            {error}
          </Alert>
        )}

        {questions.map((q) => {
          const isAnswered = answers[q.id];

          return (
            <Card
              key={q.id}
              className="mb-3 p-3 shadow-sm"
              style={{
                border: !isAnswered ? "2px solid red" : "1px solid #ddd",
              }}
            >
              <p>
                <strong>{q.domain}</strong>: {q.question_text}
              </p>

              {["A", "B", "C", "D"].map((opt) => (
                <Form.Check
                  key={opt}
                  type="radio"
                  label={q[`option_${opt.toLowerCase()}`]}
                  name={`question-${q.id}`}
                  onChange={() => handleChange(q.id, opt)}
                  className="mb-2"
                />
              ))}
            </Card>
          );
        })}

        <Button
          variant="success"
          className="w-100 mt-3"
          onClick={handleSubmit}
        >
          Submit Assessment
        </Button>
      </Card>
    </Container>
  );
}

export default Assessment;