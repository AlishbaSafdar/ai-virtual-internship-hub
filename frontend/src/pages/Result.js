import React, { useEffect, useState } from "react";
import { getAssessmentResult, getRecommendedTasks } from "../services/api";
import { Container, Card, ListGroup, Badge, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

function Result() {
  const [result, setResult] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [difficulty, setDifficulty] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    getAssessmentResult()
      .then((res) => {
        setResult(res.data);
      })
      .catch(() => {});

    getRecommendedTasks()
      .then((res) => {
        setTasks(res.data.tasks || []);
        setDifficulty(res.data.difficulty_level || "");
      })
      .catch(() => {});
  }, []);

  // ✅ Navigate with task data
  const handleSubmitTask = (task) => {
    navigate("/submit-task", {
      state: {
        task_title: task.title,
        domain: result.recommended_domain,
      },
    });
  };

  if (!result)
    return (
      <Container className="mt-5 text-center">
        <h4>Loading result...</h4>
      </Container>
    );

  return (
    <Container className="d-flex justify-content-center mt-5">
      <Card
        className="p-4 shadow-lg border-0"
        style={{ width: "650px", borderRadius: "15px" }}
      >
        <h2 className="text-center text-primary mb-3">
          🎯 Assessment Result
        </h2>

        <div className="text-center mb-3">
          <h5>
            Score:{" "}
            <Badge bg="success">
              {result.score} / {result.total_questions}
            </Badge>
          </h5>

          <h5 className="mt-2">
            Domain:{" "}
            <Badge bg="info">{result.recommended_domain}</Badge>
          </h5>

          <h6 className="mt-2">
            Level:{" "}
            <Badge bg="warning" text="dark">
              {result.difficulty}
            </Badge>
          </h6>
        </div>

        <hr />

        <h4 className="text-center mb-3">🚀 Recommended Tasks</h4>

        {tasks.length === 0 ? (
          <p className="text-center text-muted">No tasks available.</p>
        ) : (
          <ListGroup>
            {tasks.map((task, index) => (
              <ListGroup.Item
                key={index}
                className="mb-3 shadow-sm rounded"
              >
                <h5 className="text-primary">{task.title}</h5>

                <p className="mb-2">{task.description}</p>

                <Badge bg="secondary" className="mb-2">
                  Difficulty: {task.difficulty}
                </Badge>

                <br />

                {/* ✅ Submit Task Button */}
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => handleSubmitTask(task)}
                >
                  Submit Task
                </Button>
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}

        {/* ✅ Dashboard Button */}
        <div className="text-center mt-4">
          <Button variant="dark" onClick={() => navigate("/dashboard")}>
            Go to Dashboard
          </Button>
          <Button variant="secondary" 
            className="ms-2"
            onClick={() => navigate("/history")}
          >
            View Submission History
          </Button>
        </div>
      </Card>
    </Container>
  );
}

export default Result;