/*
Home Page
*/

import React, { useEffect, useState } from "react";
import { mainBackgroundColor, chartFont, themeRedColor, chartBlueColor } from "./theme";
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
  const [score, setScore] = useState(0);

  // Errors state for input validation
  const [errors, setErrors] = useState({
    text: "",
    likes: "",
    retweets: "",
    followers: "",
  })
  const [submitError, setSubmitError] = useState("");

  const [isLoading, setLoading] = useState(false);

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
        setLoading(true);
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

      setLoading(false);

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 422) {
            setSubmitError("Invalid input format.");
        } 
        else if (response.status === 500) {
            setSubmitError("Server error, please retry.");
        }
        else {
            setSubmitError(errorData.detail || "An unexpected error occurred.");
        }
        throw new Error("Backend returned an error.")
      }

      setSubmitError("");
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

      {isLoading && (
        <LoadingText text="Generating prediction" className="loading-text"/>
      )}

      {/* Visualisations */}
      {prediction && (<SentimentGraph text={formData.text} prediction={prediction} />)}
      {prediction && PredictionScoreBar(prediction, score)}
    </div>
  );
}

/* Sentiment visualisation */
function SentimentGraph( {text, prediction} ) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [sentimentData, setSentimentData] = useState(null);
    const [sentimentScore, setSentimentScore] = useState(null);
  
    useEffect(() => {
      const fetchData = async() => {
        try {
          let response = await fetch(`http://127.0.0.1:8000/sentiment-data`);
          setSentimentData(await response.json());
          response = await fetch ('http://127.0.0.1:8000/analyse-sentiment', {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text }),
          });
          setSentimentScore(await response.json());
        }
        catch(error) {
          console.error(error);
          setError(error);
        }
        finally {
          setLoading(false);
        }
      };
      fetchData();
    }, [])

    
  if (loading) return <p>Loading chart...</p>;
  if (error) return <p>An error occured while loading the sentiment chart. Please try again.</p>;

  const trace = {
    y: sentimentData?.['data'] || [],
    type: 'box',
    name: "Sentiment Score Distribution",
    boxpoints: "outliers",
    marker: { color: chartBlueColor },
    line: { color: chartBlueColor, width: 1 },
  }

  return (
    <div style={{ marginTop: 40 }}>
      <h3>Sentiment Score Distribution</h3>
      <p>
        Your tweet has a sentiment score of <strong>{sentimentScore['sentiment_score']}</strong>, analysed by 
        the <a href="https://github.com/cjhutto/vaderSentiment" target="_blank" rel="noreferrer" className="hyperlinks">
        VADER sentiment analyser</a>. Sentiment scores range from -1 to 1, with -1 indicating very negative sentiment 
        and 1 indicating very positive. The chart below shows the sentiment score distribution of all tweets that were 
        used to train the AI model and where your tweet falls in the distribution.
      </p>
      <Plot
        data={[
          trace,
          {
            y: [sentimentScore['sentiment_score']],
            type: "scatter",
            mode: "markers",
            name: "Your Tweet",
            marker: {
              color: prediction.label === "True" ? "green" : themeRedColor,
              size: 12,
            },
          },
        ]}
        layout={{
          paper_bgcolor: mainBackgroundColor,
          plot_bgcolor: mainBackgroundColor,
          font: chartFont,
          title: "Where Your Tweet Falls in the Sentiment Distribution",
          margin: { t: 20, b: 50, l: 0, r: 0},
          xaxis: {
            automargin: true,
            tickfont: { size: 16 },
          },
          yaxis: {
            tickfont: { size: 16 },
            range: [-1, 1],
            showline: true,
            automargin: true,
          }
        }}
        config={{
          responsive: true,
          scrollZoom: true,
          displayModeBar: false
        }}
        useResizeHandler={true}   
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

function LoadingText({ text }) {
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => (prev.length < 3 ? prev + "." : ""));
    }, 500);  // Update every 0.5s

    return () => clearInterval(interval);  // Cleanup on unmount
  }, []);

  return <p>{text}{dots}</p>;
}