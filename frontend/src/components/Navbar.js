import React from "react";
import { Navbar, Nav, Container, Button } from "react-bootstrap";

function CustomNavbar({ role, onLogout }) {
  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="shadow">
      <Container>
        <Navbar.Brand>AI Internship Hub</Navbar.Brand>
        <Nav className="ms-auto">
          {role && (
            <>
              <Nav.Link disabled className="text-info">
                Role: {role}
              </Nav.Link>
              <Button variant="outline-light" onClick={onLogout}>
                Logout
              </Button>
            </>
          )}
        </Nav>
      </Container>
    </Navbar>
  );
}

export default CustomNavbar;