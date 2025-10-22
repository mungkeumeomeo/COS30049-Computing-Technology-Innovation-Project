import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";

export default function TweetForm() {
  const [formData, setFormData] = useState({
    text: "",
    followers: "",
    likes: "",
    retweets: "",
  });

  const [error, setError] = useState("");
  const [prediction, setPrediction] = useState(null);
  const [sentimentData, setSentimentData] = useState([]);
  const [score, setScore] = useState(0);

  // Simulate dataset for sentiment boxplot (replace with backend data if available)
  useEffect(() => {
    // Simulated sentiment probability data (replace with actual backend dataset)
    const simulatedData = Array.from({ length: 3000 }, () =>
      Math.random().toFixed(3)
    );
    setSentimentData(simulatedData);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const text = formData.text.trim();

    if (!text || !formData.followers || !formData.likes || !formData.retweets) {
      return "All fields are required.";
    }

    if (
      formData.followers < 0 ||
      formData.likes < 0 ||
      formData.retweets < 0
    ) {
      return "Follower, like, and retweet counts must be positive numbers.";
    }

    if (!/[a-zA-Z]/.test(text)) {
      return "Tweet text must contain actual words, not just numbers or symbols.";
    }

    if (text.length < 5) return "Tweet text must be at least 5 characters long.";
    if (text.length > 280)
      return "Tweet text cannot exceed 280 characters.";

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    console.log("✅ Submitted Tweet Data:", formData);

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
      console.log("✅ Prediction result:", result);

      setPrediction(result); // Save for visualization
      setScore(result.probability * 100);
      alert(`Prediction: ${result.label} (p=${result.probability.toFixed(3)})`);
    } catch (err) {
      console.error("❌ Error:", err);
      setError("Failed to contact backend.");
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 20 }}>
      <h2>Tweet Data Entry</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 10 }}>
          <label>Tweet Text:</label>
          <textarea
            name="text"
            value={formData.text}
            onChange={handleChange}
            rows={4}
            style={{ width: "100%" }}
            placeholder="Enter tweet text"
            required
          />
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Followers:</label>
          <input
            type="number"
            name="followers"
            value={formData.followers}
            onChange={handleChange}
            style={{ width: "100%" }}
            min="0"
            required
          />
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Likes:</label>
          <input
            type="number"
            name="likes"
            value={formData.likes}
            onChange={handleChange}
            style={{ width: "100%" }}
            min="0"
            required
          />
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Retweets:</label>
          <input
            type="number"
            name="retweets"
            value={formData.retweets}
            onChange={handleChange}
            style={{ width: "100%" }}
            min="0"
            required
          />
        </div>

        {error && (
          <p style={{ color: "red", fontSize: "0.9rem", marginBottom: 10 }}>
            {error}
          </p>
        )}

        <button type="submit" style={{ width: "100%", padding: 10 }}>
          Submit
        </button>
      </form>

      {/* Sentiment Visualization */}
      {prediction && (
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
      )}
      {/* Prediction Score Bar */}
      {prediction && (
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
      )}
    </div>
  );
}
