/*
Home Page
*/

import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";

export default function Home() {
  return TweetForm();
}

// Input form on home page
function TweetForm() {
  const MIN_TEXT_LENGTH = 5;
  const MAX_TEXT_LENGTH = 280;

  const [formData, setFormData] = useState({
    text: "",
    likes: "",
    retweets: "",
    followers: "",
  });

  const [prediction, setPrediction] = useState(null);
  const [sentimentData, setSentimentData] = useState([]);
  const [score, setScore] = useState(0);

  // Errors state for input validation
  const [errors, setErrors] = useState({
    text: "",
    likes: "",
    retweets: "",
    followers: "",
  })
  const [submitError, setSubmitError] = useState("");

  // Simulate dataset for sentiment boxplot 
  useEffect(() => {
    // Simulated sentiment probability data
    const simulatedData = Array.from({ length: 3000 }, () =>
      Math.random().toFixed(3)
    );
    setSentimentData(simulatedData);
  }, []);

  // Validate as the user fills in each field
  const validateChange = (name, value) => {
    let error = "";

    if (name === "text" && value.trim().length > MAX_TEXT_LENGTH) {
      error = "Tweet cannot exceed 280 characters.";
    }

    if ((name === "likes" || name === "followers" || name === "retweets") && value < 0) {
      const metricName = name.charAt(0).toUpperCase() + name.slice(1);  // Capitalise first letter
      error =`${metricName} count must be positive numbers.`;
    }

    setErrors((prev) => ({ ...prev, [name]: error }));
  }

  // Validate after the user on blur
  const validateBlur = (name, value) => {
    let error = errors[name];

    if (name === "text") {
      value = value.trim();
      if (!/[a-zA-Z]/.test(value)) {
        error = "Tweet must contain actual words, not just numbers or symbols.";
      }
      if (value.length < MIN_TEXT_LENGTH) {
        error = "Tweet must be at least 5 characters long.";
      }
    }

    setErrors((prev) => ({ ...prev, [name]: error }));
  }

  // Validate after the user hits submit
  const validateSubmit = (name , value) => {
    let error = errors[name];
    if (name === "text") { value = value.trim(); }
    if (!value) {
      const metricName = name.charAt(0).toUpperCase() + name.slice(1);  // Capitalise first letter
      error = `${metricName} field is required.`;
    }
    return error;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    validateChange(name, value);
  }

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    validateBlur(name, value);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Create a shallow copy
    const errorsCopy = { ...errors };

    // Validate each field
    Object.entries(formData).forEach(([name, value]) => {
      errorsCopy[name] = validateSubmit(name, value);
    });

    setErrors(errorsCopy);
    
    // Do not submit values if there are any errors
    // Check for errors in the copy state as setErrors is async -> avoid async timing issues
    const hasErrors = Object.values(errorsCopy).some(Boolean);
    if (hasErrors) { return; }

    console.log("Submitted tweet data:", formData);

    try {
      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: formData.text,
          like_count: parseInt(formData.likes),
          retweet_count: parseInt(formData.retweets),
          followers_count: parseInt(formData.followers),
        }),
      });

      if (!response.ok) throw new Error("Backend returned an error");

      const result = await response.json();
      console.log("Prediction result:", result);

      setPrediction(result); // Save for visualization
      setScore(result.probability * 100);
      alert(`Prediction: ${result.label} (p=${result.probability.toFixed(3)})`);

      setSubmitError("");
    } 
    catch (err) {
      console.error("Error:", err);
      setSubmitError("Failed to contact backend.");
    }
  };

  const errorMsg = (name) => {
    return (
      <div className="error-msg">
        <p>{errors[name]}</p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 20 }}>
      <h2>Tweet Data Entry</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 10 }}>
          <label>Tweet Text:</label>
          <textarea
            name="text"
            value={formData.text}
            onBlur={handleBlur}
            onChange={handleChange}
            rows={4}
            style={{ width: "100%" }}
            placeholder="Enter tweet text"
          />
          {errorMsg("text")}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Likes:</label>
          <input
            type="number"
            name="likes"
            value={formData.likes}
            onChange={handleChange}
            style={{ width: "100%" }}
          />
          {errorMsg("likes")}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Retweets:</label>
          <input
            type="number"
            name="retweets"
            value={formData.retweets}
            onChange={handleChange}
            style={{ width: "100%" }}
          />
          {errorMsg("retweets")}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Followers:</label>
          <input
            type="number"
            name="followers"
            value={formData.followers}
            onChange={handleChange}
            style={{ width: "100%" }}
          />
          {errorMsg("followers")}
        </div>

        {submitError && (
          <p style={{ color: "red", fontSize: "0.9rem", marginBottom: 10 }}>
            {submitError}
          </p>
        )}

        <button type="submit" style={{ width: "100%", padding: 10 }}>
          Submit
        </button>
      </form>

      {/* Visualisations */}
      {prediction && SentimentGraph(prediction, sentimentData)}
      {prediction && PredictionScoreBar(prediction, score)}
    </div>
  );
}

/* Sentiment visualisation */
function SentimentGraph(prediction, sentimentData) {
  return (
    <div style={{ marginTop: 40 }}>
      <h3>Sentiment Probability Distribution</h3>
      <Plot
        data={[
          {
            y: sentimentData,
            type: "box",
            name: "Sentiment Probabilities",
            boxpoints: "outliers",
            marker: { color: "lightblue" },
          },
          {
            y: [prediction.probability],
            type: "scatter",
            mode: "markers",
            name: "Your Tweet",
            marker: {
              color: prediction.label === "True" ? "green" : "red",
              size: 12,
            },
          },
        ]}
        layout={{
          title: "Where Your Tweet Falls in Sentiment Distribution",
          yaxis: { title: "Truthfulness Probability", range: [0, 1] },
          height: 400,
        }}
      />
    </div>
  )
}

// Prediction score bar
function PredictionScoreBar(prediction, score) {
  return (
    <div style={{ marginTop: 30, textAlign: "center" }}>
      <h3>
        Sentiment:{" "}
        <span style={{ color: prediction.label === "positive" ? "green" : "red" }}>
          {prediction.label.toUpperCase()}
        </span>
      </h3>
      <div
        style={{
          height: "20px",
          width: "100%",
          background: "#ddd",
          borderRadius: "10px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${score}%`,
            background: prediction.label === "positive" ? "limegreen" : "crimson",
            transition: "width 0.3s ease-in-out",
          }}
        />
      </div>
      <p style={{ marginTop: 10 }}>{score}% confidence</p>
    </div>
  )
}