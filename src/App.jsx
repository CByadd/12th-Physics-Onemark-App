import { useState } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Login from "./pages/login";
import Quizpro from "./pages/quiz-pro";
import "./styles/App.css";
import "./styles/login.css";
import "./styles/quiz-box.css";
import "./styles/quiz-result.css";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <Router>
        <div className="container">
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/quizboxpro" element={<Quizpro />} />
          </Routes>
        </div>
      </Router>
    </>
  );
}

export default App;
