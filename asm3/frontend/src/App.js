import React, { useState } from "react";

export default function TweetForm() {
  const [formData, setFormData] = useState({
    text: "",
    followers: "",
    likes: "",
    retweets: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    // Trim spaces
    const text = formData.text.trim();

    // Check for empty fields
    if (!text || !formData.followers || !formData.likes || !formData.retweets) {
      return "All fields are required.";
    }

    // Check that numbers are positive
    if (
      formData.followers < 0 ||
      formData.likes < 0 ||
      formData.retweets < 0
    ) {
      return "Follower, like, and retweet counts must be positive numbers.";
    }

    // Check that text isn’t only numbers or symbols
    if (!/[a-zA-Z]/.test(text)) {
      return "Tweet text must contain actual words, not just numbers or symbols.";
    }

    // Check text length constraints
    if (text.length < 5) {
      return "Tweet text must be at least 5 characters long.";
    }
    if (text.length > 280) {
      return "Tweet text cannot exceed 280 characters.";
    }

    return null; // No error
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

    if (!response.ok) {
      throw new Error("Backend returned an error");
    }

    const result = await response.json();
    console.log("✅ Prediction result:", result);
    alert(`Prediction: ${result.label} (p=${result.probability.toFixed(3)})`);
  } catch (err) {
    console.error("❌ Error:", err);
    setError("Failed to contact backend.");
  }

  };

  return (
    <div style={{ maxWidth: 400, margin: "auto", padding: 20 }}>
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
    </div>
  );
}
