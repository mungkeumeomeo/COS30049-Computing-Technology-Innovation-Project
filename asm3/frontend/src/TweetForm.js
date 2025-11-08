import React, { useEffect, useState, useRef } from "react";
import Plot from "react-plotly.js";
import './App.css';
import questionIcon from './assets/images/question.png';
import { CircularProgress } from '@mui/material';

// Get theme colours from computed styles
const rootStyles = getComputedStyle(document.documentElement);
const mainBackgroundColor = rootStyles.getPropertyValue('--main-bg-color');
const chartOrangeColor = rootStyles.getPropertyValue('--chart-orange-color')
const chartTealColor = rootStyles.getPropertyValue('--chart-teal-color')
const chartBlueColor = rootStyles.getPropertyValue('--chart-blue-color')
const chartGoldColor = rootStyles.getPropertyValue('--chart-gold-color')
const chartFont = { family: 'Newsreader, Baskerville, serif' }

// Total number of tweets (to include in the descriptions)
const tweetsCount = "220,910"

function App() {
  return Home();
}

// Home page
function Home() {
  return TweetForm();
}

// Dataset page containing visualisations
function Dataset() { 
  const intro = (
    <p className="dataset-intro">This page provides different visualisation tools for the dataset that was used to train the 
      misinformation detection model. These visualisations are designed to help users gain deeper insights 
      into the patterns which influence the model’s ability to identify misinformation.</p>
  )

  const heading = (
    <div className="dataset-heading">
      <h2>Social media content visualisation</h2>
      <div className="controls-help">
        <button className="question-icon">
          <img src={questionIcon} alt="Question" />
        </button>
        <ul>
          <li>Hover and scroll to zoom.</li>
          <li>Double-click to reset.</li>
          <li>Click on legend to isolate a trace.</li>
        </ul>
      </div>
    </div>
  )

  const datasetPage = (
    <div className="dataset-page">
      {intro}
      {heading}
      <div className="dataset-graphs">
        {DataSourcesGraph()}
        {ClassCountsGraph()}
        {MetadataGraph()}
        {NgramsGraph()}
      </div>
    </div>
  )

  return datasetPage;
}

// Input form on home page
function TweetForm() {
  const [submitLoading, setSubmitLoading] = useState(false); //Keeps track on whether the submit button is loading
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
    
    setSubmitLoading(true); //Starts spinner right before API call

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
    } 
    catch (err) {
      console.error("Error:", err);
      setSubmitError("Failed to contact backend.");
    }
    finally {
        setSubmitLoading(false); //Stop spinner after fetch finishes - success or error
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
            {submitLoading ? (  //Checks if form is currently being submitted 
                <CircularProgress size={24} /> //Shows spinner if submitting
            ) : (
                'Submit'  //Otherwise, shows "Submit"
            )}
        </button>
      </form>

      {/* Visualisations */}
      <div style={{ maxWidth: 600, margin: "40px auto 0 auto", padding: "0 10px", boxSizing: "border-box" }}>
        {prediction && SentimentGraph(prediction, sentimentData)}
        {prediction && PredictionScoreBar(prediction, score)}
      </div>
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

// Data sources visualisation
function DataSourcesGraph() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchData = async() => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/data-sources`);
        setResult(await response.json());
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
  if (error) return <p>An error occured while loading the data sources chart. Please try again.</p>;
  if (!result) return;

  const data = ({
    values: Object.values(result),
    labels: Object.keys(result),
    hole: .4,
    type: 'pie',
    textFont: chartFont,
    textinfo: "label+percent",
    textposition: "outside",
    automargin: true,
    marker: {
      colors: [chartBlueColor, chartGoldColor],
      line: {
        color: 'black',
        width: 0.5
      }
    }
  })

  const dataSourcesGraph = (
    <div className="data-sources-graph small-graph">
      <h3>Distribution of Tweets by Data Source</h3>
      <Plot
        className="small-plot"
        data={[data]}
        layout={{
          showlegend: true,
          paper_bgcolor: mainBackgroundColor,
          plot_bgcolor: mainBackgroundColor,
          legend: {
            font: chartFont,
            xanchor: 'right',
            x: 1.5,
            bgcolor: 'rgba(0, 0, 0, 0)',
          },
          font: chartFont,
          margin: { t: 0, b: 0, l: 0, r: 10 }
        }}
        config={{
          responsive: true,
          scrollZoom: true,
          displayModeBar: false
        }}
        useResizeHandler={true}
      >
      </Plot>
      <p>
        The number of entries from each dataset used for training. The counts are based on the original datasets before preprocessing.<br></br>
        <a href="https://ieeexplore.ieee.org/stamp/stamp.jsp?tp=&arnumber=10286332" target="_blank" rel="noreferrer" className="hyperlinks">TruthSeeker dataset</a><br></br>
        <a href="https://github.com/merry555/FibVID/tree/main" target="_blank" rel="noreferrer" className="hyperlinks">FibVID dataset</a>
      </p>
    </div>
  )

  return dataSourcesGraph;
}

function ClassCountsGraph() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchData = async() => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/class-counts`);
        setResult(await response.json());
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
  if (error) return <p>An error occured while loading the class distribution chart. Please try again.</p>;
  if (!result) return;

  const data = {
    x: Object.keys(result),
    y: Object.values(result),
    type:'bar',
    marker: {
      color: [chartTealColor, chartOrangeColor],
      line: {
        color: 'black',
        width: 0.5
      }
    }
  };

  const classCountsGraph = (
    <div className="class-counts-graph small-graph">
      <h3>True vs. False Tweets</h3>
      <Plot className="small-plot"
        data={[data]}
        layout={{
          paper_bgcolor: mainBackgroundColor,
          plot_bgcolor: mainBackgroundColor,
          font: chartFont,
          margin: { t: 0, b: 0, l: 30, r: 0},
          xaxis: {
            automargin: true,
            tickfont: { size: 16 },
          },
          yaxis: {
            showline: true,
            linewidth: 1,
            automargin: true,
            dtick: 25000
          }
        }}
        config={{
          responsive: true,
          scrollZoom: true,
          displayModeBar: false
        }}
        useResizeHandler={true}
      >
      </Plot>
      <p>
        Distribution of tweets in the processed datasets by class labels. <strong>Class 0</strong>, or false tweets, dominates
        <strong> Class 1</strong>, showing a class imbalance in the dataset.
      </p>
    </div>
  )

  return classCountsGraph;
}

function MetadataGraph() {
  // Default visualisation: Distribution of likes
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feature, setFeature] = useState('like_count');
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async() => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/metadata/${feature}`);
        const result = await response.json();
        setData(result);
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
  }, [feature])

  if (loading) return <p>Loading chart...</p>;
  if (error) return <p>An error occured while loading the metadata chart. Please try again.</p>;

  const trace = {
    x: data?.['data'] || [],
    type: 'histogram',
    nbinsx: 50,
    marker: { 
      color: chartBlueColor,
      line: {
        color: 'black',
        width: 0.5
      }
    }
  }

  var featureName = "";
  if (feature === "like_count") featureName = "likes";
  else if (feature === "retweet_count") featureName = "retweets";
  else featureName = "followers";

  const metadataGraph = (
    <div className="metadata-graph small-graph">
      <div className="metadata-title">
        <h3>Distribution of</h3>
        <select name="feature" onChange={(event) => setFeature(event.target.value)}>
          <option key="like_count" value="like_count">Likes</option>
          <option key="retweet_count" value="retweet_count">Retweets</option>
          <option key="followers_count" value="followers_count">Followers</option>
        </select>
      </div>
      <Plot className="small-plot"
        data={[trace]}
        layout={{
          paper_bgcolor: mainBackgroundColor,
          plot_bgcolor: mainBackgroundColor,
          font: chartFont,
          margin: { t: 0, b: 0, l: 50, r: 0},
          xaxis: {
            title: {
              text: featureName + " (log-transformed)"
            },
            automargin: true,
          },
          yaxis: {
            showline: true,
            linewidth: 1,
            automargin: true,
          },
        }}
        config={{
          responsive: true,
          scrollZoom: true,
          displayModeBar: false
        }}
        useResizeHandler={true}
      >
      </Plot>
      <p>
        Distribution of {featureName} across all {tweetsCount}* {feature === "followers_count" ? " users" : " tweets"}.
        The average {feature === "followers_count" ? "user" : "tweet"} has <strong>{data['mean']}</strong> {featureName},
        while the median {feature === "followers_count" ? "user" : "tweet"} has <strong>{data['median']}</strong> {featureName}.
      </p>
    </div>
  )

  return metadataGraph;
}

// N-grams visualisation
function NgramsGraph() {
  // Default visusalisation: Top 10 most discriminative n-grams
  const [type, setType] = useState('ngrams');
  const [metric, setMetric] = useState('disc');
  const [n, setN] = useState('10');
  const [y, setY] = useState('freq');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Control animation: do not animate the plot when y changes
  const [isAnimated, setAnimated] = useState(true);
  const previousY = useRef(y);
  const previousMetric = useRef(metric);

  useEffect(() => {
    const fetchData = async() => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/ngrams/${type}/${metric}/${n}/${y}`);
        const result = await response.json();
        setData(result);
        // Set animation flag based on y change
        setAnimated((y !== previousY.current || metric !== previousMetric.current) ? false : true);
        previousY.current = y;
        previousMetric.current = metric;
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
  }, [type, metric, n, y])

  if (loading) return <p>Loading chart...</p>;
  if (error) return <p>An error occured while loading the n-grams chart. Please try again.</p>;

  const true_class = {
    x: data?.ngrams || [],
    y: data?.['1'] || [],
    name: 'True',
    type:'bar',
    marker: {
      color: chartTealColor,
      line: {
        color: 'black',
        width: 0.5
      }
    }
  };

  const false_class = {
    x: data?.ngrams || [],
    y: data?.['0'] || [],
    name: 'False',
    type: 'bar',
    marker: {
      color: chartOrangeColor,
      line: {
        color: 'black',
        width: 0.5
      }
    }
  };

  // Create an array [5, 6, ..., 20]
  const n_options = Array.from({ length: 16 }, (_, i) => i + 5);

  // Font sizes for the x-axis
  const baseFontSize = 14;  // Default font size
  // Reduce font size if there are many n-grams
  let dynamicFontSize = n > 10 ? Math.max(10, baseFontSize - (n - 10)) : baseFontSize;
  // Increase font size if it's n-grams (as opposed to bigrams)
  if (type === "bigrams") dynamicFontSize -= 2;

  // Title of the visualisation
  const title = (
    <div className="ngrams-title">
      <p>Top</p>
      <select value={n} onChange={(event) => {setN(event.target.value)}}>
        {n_options.map((n) => (
          <option key={n} value={n}>{n}</option>
        ))}
      </select>
      <p>Most</p>
      <select name="metric" onChange={(event) => setMetric(event.target.value)}>
        <option key="disc" value="disc">Discriminative</option>
        <option key="common" value="common">Common</option>
      </select>
      <select name="type" onChange={(event) => setType(event.target.value)}>
        <option key="ngrams" value="ngrams">N-grams</option>
        <option key="bigrams" value="bigrams">Bigrams</option>
      </select>
    </div>
  )

  // Option to display by frequency or relative frequency
  const option = (
    <div className="ngrams-option">
        <p>Display by: </p>
        <select name="y" onChange={(event) => {
          setY(event.target.value);
          setAnimated(false);
        }}>
          <option key="freq" value="freq">Frequency</option>
          <option key="percent" value="percent">Percentage</option>
        </select>
    </div>
  )

  // Description of the visualisation
  const description = (
    <div className="ngrams-desc">
      <p>
        This chart shows the top {n} {type === "ngrams" ? "n-grams (n=1,2) " : "n-grams (n=2) (bigrams) "}
        by {metric === "common" ? "frequency in each class" : "absolute difference between classes"}
        {y === "freq" ? "" : " (normalised by class count)"}.
        {metric === 'common' ? " These n-grams are the most common sequences of words found across all " : " These n-grams are features contributing"
        + " most strongly to the model predicting the text as true or false, extracted from "}
        {tweetsCount}* tweets from the <a href="https://ieeexplore.ieee.org/stamp/stamp.jsp?tp=&arnumber=10286332" target="_blank" rel="noreferrer" className="hyperlinks">TruthSeeker </a> 
        and <a href="https://github.com/merry555/FibVID/tree/main" target="_blank" rel="noreferrer" className="hyperlinks">FibVID</a> datasets.
      </p>
      <p className="note">
        *Number of tweets used to train the predictive models, after preprocessing.
      </p>
    </div>
  )
  
  // N-grams visualisation
  const ngramsGraph = (
    <div className="ngrams-graph">
      {title}
      {option}
      {description}
      <Plot
        key={`${type}-${metric}-${n}`}
        className="ngrams-plot"
        data={[true_class, false_class]}
        layout={{
          automargin: true,
          barmode: "group",
          transition: {
            duration: isAnimated ? 1000 : 0,
            easing: "cubic-in-out",
            redraw: true,
          },
          margin: {t: 10, b: 100, l: 60, r: 20},
          xaxis: {
            title: {
              text: type === "ngrams" ? "N-grams" : "Bigrams",
            },
            tickfont: {size: dynamicFontSize},
            automargin: true
          },  
          yaxis: {
            title: {
              text: y === "freq" ? "Frequency" : "Relative Frequency",
            },
            showline: true,
            linewidth: 1,
            tickfont: {size: dynamicFontSize},
            automargin: true,
          },
          font: chartFont,
          legend: {
            x: 1,
            xanchor: 'right',
            y: 1
          },
          paper_bgcolor: mainBackgroundColor,
          plot_bgcolor: mainBackgroundColor,
        }}
        config={{ 
          responsive: true, 
          scrollZoom: true,
          displayModeBar: false
        }}
        // Trigger Plotly's built-in animation when data changes
        frames={[]}
        useResizeHandler={true}
      >
      </Plot>
    </div>
  )
  
  return ngramsGraph;
}

export default TweetForm;
export { DataSourcesGraph, ClassCountsGraph, MetadataGraph, NgramsGraph };
