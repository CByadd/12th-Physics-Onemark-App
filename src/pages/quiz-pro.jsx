import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import CountUp from "react-countup";
// import { w3cwebsocket as W3CWebSocket } from 'websocket';
import { RxCrossCircled } from "react-icons/rx";
import { IoCheckmarkCircleOutline } from "react-icons/io5";

import { io } from "socket.io-client";

const socket = io("https://backend-server-1-xws8.onrender.com");

// const client = new W3CWebSocket('ws://backend-server-le9g.onrender.com');

const shuffleArray = (array) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
};

const generateQuiz = (chapters) => {
  let selectedQuestions = [];
  let usedQuestions = new Set();
  let chapterCounts = Array(chapters.length).fill(0);
  const maxQuestionsPerChapter = 2;
  const totalQuestions = 15;

  while (selectedQuestions.length < totalQuestions) {
    let chapterIndex = Math.floor(Math.random() * chapters.length);
    if (chapterCounts[chapterIndex] < maxQuestionsPerChapter) {
      let chapterQuestions = chapters[chapterIndex].questions;
      shuffleArray(chapterQuestions);

      let selected = chapterQuestions.find(
        (q) => !usedQuestions.has(q.question)
      );
      if (selected) {
        selectedQuestions.push(selected);
        usedQuestions.add(selected.question);
        chapterCounts[chapterIndex]++;
      }
    }
  }

  return selectedQuestions;
};

const Quizpro = () => {
  const [quiz, setQuiz] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(true);
  const [scoreSent, setScoreSent] = useState(false); // New state to track score submission
  const navigate = useNavigate();
  const location = useLocation();
  const user = location.state?.user || JSON.parse(localStorage.getItem("user"));

  const [score, setScore] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    socket.on("score", (data) => {
      console.log(`Received score from server: ${data.value}`);
    });

    return () => {
      socket.off("score");
    };
  }, []);

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }
    fetch("./src/json/data.json")
      .then((response) => response.json())
      .then((data) => {
        console.log("Fetched data:", data); // Debug log
        const chapters = data.chapters;
        const selectedQuiz = generateQuiz(chapters);

        // Preload images
        const allImages = [];
        selectedQuiz.forEach((question) => {
          allImages.push(question.question);
          question.options.forEach((option) => {
            allImages.push(option);
          });
        });

        const imagePromises = allImages.map((src) => {
          return new Promise((resolve, reject) => {
            const img = new Image();
            img.src = src;
            img.onload = resolve;
            img.onerror = reject;
          });
        });

        Promise.all(imagePromises)
          .then(() => {
            setQuiz(selectedQuiz);
            setLoading(false);
            setTimeout(() => setShowModal(false), 1800); // Show modal for 1.8 seconds
          })
          .catch((error) => console.error("Error preloading images:", error));
      })
      .catch((error) => console.error("Error fetching the JSON data:", error));
  }, [user, navigate]);

  const handleOptionSelect = (questionIndex, option) => {
    console.log("Selected option:", option); // Debug log
    setSelectedOptions((prevOptions) => ({
      ...prevOptions,
      [questionIndex]: option,
    }));
  };

  const handleNextQuestion = () => {
    setCurrentQuestion(currentQuestion + 1);
  };

  const handleGoToQuestion = (questionIndex) => {
    setCurrentQuestion(questionIndex);
  };

  const handleSubmitQuiz = () => {
    if (Object.keys(selectedOptions).length === quiz.length) {
      console.log("Quiz submitted with selected options:", selectedOptions); // Debug log
      setShowResults(true);
      let scry = calculateResults();
      setScore(scry);
      sendScoreToServer(scry);
    }
  };

  const calculateResults = () => {
    let score = 0;
    quiz.forEach((q, index) => {
      if (selectedOptions[index] === q.answer) {
        score++;
      }
    });
    console.log("Calculated score:", score);

    return score;
  };

  const sendScoreToServer = (scry) => {
    socket.emit("score", {
      type: "score",
      value: scry,
      name: user.name,
      std: user.std,
      appName: "12th Physics Quiz",
    });

    // Listen for a confirmation from the server
    socket.on("scoreConfirmation", (data) => {
      if (data.value === scry) {
        setScoreSent(true);
        alert("Score successfully sent and verified!");
      } else {
        alert("Score verification failed. Retrying...");
        sendScoreToServer(scry);
      }
    });
  };

  useEffect(() => {
    socket.on("connect", () => {
      console.log("Socket.IO Client Connected");
    });
  });

  // const sendScoreToServer = () => {
  //   const score = calculateResults();
  //   client.send(JSON.stringify({ type: 'score', value: score, name: user.name, std: user.std, appName: '12th Physics Quiz' }));
  // };

  return (
    <div className="quiz-container">

      <div className="lscreen-warning">
        <div className="warning-box">
        <h1>Large screen detected</h1>
        <h2>This App is optimized for best use case in <a>Mobile</a> in potrait Orientation</h2>
        </div>
      </div>




      {loading ? (
        <div className="splash-screen">
          <h2>Loading Quiz...</h2>
        </div>
      ) : showModal ? (
        <div className="modal">
          <h2>Get Ready for the Test!</h2>
          <p className="userinfo">{user.name}</p>
          <p className="userinfo">Std: {user.std}</p>
          <span>
            <p>YA: = Your Answer</p>
            <p>CA: = Correct Answer</p>
          </span>
        </div>
      ) : !showResults ? (
        <div className="quiz-box-container">
          <div className="question-section">
            <div className="questionfirst">
              <h2>Question {currentQuestion + 1}</h2>
              <img
                src={quiz[currentQuestion].question}
                alt="question"
                className="questionimg"
              />
              {quiz[currentQuestion].image && (
                <span className="contentimage">
                  <img src={quiz[currentQuestion].image} alt="image" />
                </span>
              )}
            </div>
            <div
              className={`questionhalf ${
                quiz[currentQuestion].option_mode === "image"
                  ? "image-mode"
                  : ""
              } ${
                quiz[currentQuestion].option_mode === "imagey"
                  ? "imageY-mode"
                  : ""
              } ${
                quiz[currentQuestion].option_mode === "images"
                  ? "imageS-mode"
                  : ""
              }`}
            >
              <ul
                className={`options-list ${
                  quiz[currentQuestion].option_mode === "image"
                    ? "image-mode"
                    : ""
                } ${
                  quiz[currentQuestion].option_mode === "imagey"
                    ? "imageY-mode"
                    : ""
                } ${
                  quiz[currentQuestion].option_mode === "images"
                    ? "imageS-mode"
                    : ""
                }${
                  quiz[currentQuestion].option_mode === "imagez"
                    ? "imageZ-mode"
                    : ""
                }
                `}
              >
                {quiz[currentQuestion].options.map((option, i) => (
                  <li
                    key={i}
                    className={`option-item ${
                      quiz[currentQuestion].option_mode === "image"
                        ? "option-itemX"
                        : ""
                    } ${
                      quiz[currentQuestion].option_mode === "imagey"
                        ? "option-itemY"
                        : ""
                    }${
                      quiz[currentQuestion].option_mode === "images"
                        ? "option-itemS"
                        : ""
                    }${
                      quiz[currentQuestion].option_mode === "imagez"
                        ? "option-itemZ"
                        : ""
                    }
                     ${
                       selectedOptions[currentQuestion] === option
                         ? "selected"
                         : ""
                     }`}
                    onClick={() => handleOptionSelect(currentQuestion, option)}
                  >
                    <img
                      src={option}
                      alt="option"
                      className={`${
                        quiz[currentQuestion].option_mode === "image"
                          ? "imageX"
                          : ""
                      } ${
                        quiz[currentQuestion].option_mode === "imagey"
                          ? "imageY"
                          : ""
                      }${
                        quiz[currentQuestion].option_mode === "images"
                          ? "imageS"
                          : ""
                      }${
                        quiz[currentQuestion].option_mode === "imagez"
                          ? "imageZ"
                          : ""
                      }
                      `}
                    />
                  </li>
                ))}
              </ul>

              <div className="navigation-buttons">
                {currentQuestion < quiz.length - 1 && (
                  <button
                    onClick={handleNextQuestion}
                    disabled={selectedOptions[currentQuestion] === undefined}
                  >
                    Next Question
                  </button>
                )}
                {currentQuestion === quiz.length - 1 && (
                  <button
                    onClick={handleSubmitQuiz}
                    disabled={Object.keys(selectedOptions).length < quiz.length}
                  >
                    Submit Quiz
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="d_n-container">
            <div className="dashboard">
              <h1>12th Physics Objectives Test</h1>
              <p>{user.name}</p>
              <p>{user.std}</p>
              <p>{user.idno}</p>
            </div>
            <div className="question-navigation">
              {quiz.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleGoToQuestion(index)}
                  className={
                    currentQuestion === index
                      ? "current-question"
                      : selectedOptions[index] !== undefined
                      ? "answered-question"
                      : "not-answered-question"
                  }
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="quiz-results">
          <span className="resultbox">
            <h2>Quiz Results</h2>
            <div className="results-summary">
              <h3>Your Score: </h3>
              <span className="animated-score">
                <CountUp
                  start={0}
                  end={calculateResults()}
                  delay={0.5}
                  duration={2}
                />
                <p className="linethoeu"></p>
                {quiz.length}
              </span>
            </div>
          </span>
          <div className="results-details">
            <h1>Correct Answers</h1>
            {quiz.map((q, index) => (
              <div key={index} className="result-item">
                <h4>Question - {index + 1}</h4>
                <img
                  src={q.question}
                  alt="question"
                  className="resultquestion"
                />
                <span
                  className={`resultsubs ${
                    q.option_mode === "image" ? "option-itemX" : ""
                  }${q.option_mode === "imagey" ? "option-itemY" : ""}${
                    q.option_mode === "images" ? "option-itemS" : ""
                  }${q.option_mode === "imagez" ? "option-itemZ" : ""}`}
                >
                  <p className="ya-box">
                    <a className="answerQuery">YA:</a>
                    <img
                      src={selectedOptions[index]}
                      alt="selected option"
                      className={`result-option ${
                        selectedOptions[index] === q.answer ? " " : " "
                      }`}
                    />
                    {selectedOptions[index] === q.answer ? (
                      <span className="correct">
                        <IoCheckmarkCircleOutline />
                      </span>
                    ) : (
                      <span className="incorrect">
                        <RxCrossCircled />
                      </span>
                    )}
                  </p>
                  {selectedOptions[index] !== q.answer && (
                    <p className="ca-box">
                      <a className="answerQuery">CA:</a>
                      <img
                        src={q.answer}
                        alt="correct option"
                        className={`result-option ${
                          q.option_mode === "image" ? "option-itemX" : ""
                        } ${q.option_mode === "imagey" ? "option-itemY" : ""}${
                          q.option_mode === "images" ? "option-itemS" : ""
                        } `}
                      />
                      <span className="correct">
                        <IoCheckmarkCircleOutline />
                      </span>
                    </p>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Quizpro;
