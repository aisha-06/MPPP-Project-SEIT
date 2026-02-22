import { Navbar, Container, Button, Dropdown } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const Header = () => {
  const navigate = useNavigate();
  const [language, setLanguage] = useState("Translate");

  const handleLogout = () => {
    navigate("/");
  };

  const handleLanguageSelect = (lang) => {
    setLanguage(lang);
    // later: trigger translation logic here
  };

  return (
    <Navbar bg="white" className="shadow-sm px-3">
      <Container fluid className="d-flex justify-content-between align-items-center">

        {/* 🔹 Clickable Logo */}
        <Navbar.Brand
          className="fw-semibold"
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/dashboard")}
        >
          📘 CO–PO Mapping System
        </Navbar.Brand>

        {/* 🔹 Actions */}
        <div className="d-flex gap-2 align-items-center">

          {/* 🌐 Translation Dropdown */}
          <Dropdown>
            <Dropdown.Toggle
              size="sm"
              variant="outline-dark"
            >
              {language}
            </Dropdown.Toggle>

            <Dropdown.Menu align="end">
              <Dropdown.Item onClick={() => handleLanguageSelect("English")}>
                English
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleLanguageSelect("Hindi")}>
                Hindi
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleLanguageSelect("Marathi")}>
                Marathi
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleLanguageSelect("Gujarati")}>
                Gujarati
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleLanguageSelect("Tamil")}>
                Tamil
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>

          {/* 📤 Export */}
         <Button
              size="sm"
              variant="outline-dark"
              onClick={() => navigate("/export")}
            >
              Export
            </Button>


          {/* 🖨 Print */}
          <Button
            size="sm"
            variant="outline-dark"
            onClick={() => window.print()}
          >
            Print
          </Button>

          {/* 📜 History */}
          <Button
            size="sm"
            variant="dark"
            onClick={() => navigate("/history")}
          >
            History
          </Button>

          {/* 🚪 Logout */}
          <Button
            size="sm"
            variant="outline-danger"
            onClick={handleLogout}
          >
            Logout
          </Button>

        </div>
      </Container>
    </Navbar>
  );
};

export default Header;
