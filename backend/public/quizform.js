quizForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = document.getElementById("quizTitle").value.trim();
  const passingScore = parseInt(document.getElementById("passingScore").value) || 50;
  document.getElementById("passingScore").value = "50";

  const maxAttempts = parseInt(document.getElementById("maxAttempts").value) || 9;
  const courseId = document.getElementById("courseId").value;
  const token = localStorage.getItem("token");

  if (!courseId) {
    alert("Course ID missing");
    return;
  }

  const questions = [];
  const questionBlocks = questionsContainer.querySelectorAll("div");

  questionBlocks.forEach((block) => {
    const questionText = block.querySelector(".questionText").value.trim();
    const options = Array.from(block.querySelectorAll(".option"))
      .map(opt => opt.value.trim())
      .filter(opt => opt);
    const correct = parseInt(block.querySelector(".correctIndex").value);

    if (correct < 0 || correct >= options.length) {
      alert("Correct option index must be between 0 and " + (options.length - 1));
      return;
    }

    questions.push({ question: questionText, options, correct });
  });

  const quizData = { title, passingScore, maxAttempts, questions };

  try {
    const res = await fetch(`/api/courses/${courseId}/quizzes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(quizData)
    });

    const data = await res.json();

    if (res.ok) {
      console.log("✅ Quiz added:", data);
      alert("Quiz added successfully!");
      quizForm.reset();
      questionsContainer.innerHTML = "";
      questionCount = 0;
    } else {
      alert(data.error || "Quiz creation failed");
    }
  } catch (err) {
    console.error("❌ Error adding quiz:", err);
    alert("Server error while adding quiz");
  }
});