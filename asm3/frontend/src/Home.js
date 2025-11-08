/*
Home Page
*/
import React, { useEffect, useState } from "react";
import { mainBackgroundColor, mainFont, themeRedColor, themeGreenColor, chartBlueColor } from "./theme";
import Plot from "react-plotly.js";
import { Container, Typography, Box } from '@mui/material';
import { motion } from 'framer-motion';

// Images import
import image1 from './assets/images/image_1.png';
import image2 from './assets/images/image_2.png';
import image3 from './assets/images/image_3.jpg';

const photos = [
  {
    //image 1:
    photo_id: 1, //Id for images
    photo_source: image1, //source path
    photo_desc: 'The detection of misinformation is a pressing cybersecurity challenge in the digital era. Misinformation detection poses several challenges, including the vast volume and velocity of social media data, and detecting falsehoods that have been dispersed in true statements. The best solution to automatically detecting this sort of misinformation is through pattern recognising algorithms.', //Text description for image
    photo_link: 'https://www.acma.gov.au/online-disinformation-and-misinformation'
  },
  {
    //image 2:
    photo_id: 2,
    photo_source: image2,
    photo_desc: '“Social media-based misinformation is a complex problem with many consequences for public health.”', 
    photo_link: 'https://www.who.int/news-room/questions-and-answers/item/disinformation-and-public-health'
  },
  {
    //image 3:
    photo_id: 3,
    photo_source: image3,
    photo_desc: '"Fake news stories are 70% more likely to be shared than true stories on Twitter."', 
    photo_link: 'https://worldmetrics.org/misinformation-statistics/'
  }
];

export default function Home() {
  return (
    <Box sx={{ 
          fontFamily: mainFont.family, //Font type
          bgcolor: mainBackgroundColor,
          minHeight: '100vh', //Full viewport height
    }}>
      <Container component="main" sx={{ padding: "5% 0", textAlign: 'center' }} maxWidth={false}> {/*text padding for main elements - included top + bottom spacing + centers text*/}
        {/*Main Header*/}
        {/*Animated Menu*/}
        <motion.div
          initial={{ opacity: 0, y: -50 }} //Menu will start transparent and be positioned slightly higher
          animate={{ opacity: 1, y: 0 }}   //Menu will move down and fade in 
          transition={{ duration: 1 }}     //Duration of animation
        >
          <Typography 
            variant="h1" 
            component="h1" 
            gutterBottom 
            sx={{
              fontFamily: mainFont.family, 
              fontWeight: 'normal',
              fontSize: '3em',
            }}
            >
              Is it Misinformation?
            </Typography>
        </motion.div>
      
        {/*Main Section Images + Links to Articles*/}
        <Box
          sx={{
            display: 'flex', //Added flexbox for horizontal layout
            flexDirection: { xs: 'column', md: 'row' }, //Responsiveness - will stack vertically on mobile, will align in row on desktop
            alignItems: 'flex-start', //Centers items 
            justifyContent: 'space-between', //Positions images to far left + right - Centers input form 
            mt: 4, //Adds top margin spacing 
            gap: 8, //Adds space between items
            flexWrap: { xd: 'wrap', md: 'nowrap' }, //Wraps elements on very small screens
            fontFamily: mainFont.family, 
          }}
        >
          {/*Left Image*/}
          {/*Show Images*/}
          <Box sx={{ flex: '1 1 15%', mt: 4, justifyContent: "flex-start", textAlign: 'left' }}>
            <img
              src={photos[0].photo_source}
              alt={photos[0].photo_desc} //For accessibility, added alt text for accessibility
              style={{ width: '100%', maxWidth: 250, height: 'auto' }} //Added responsive sizing
            />
        
            {/*Show Images' Descriptions*/}
            <Typography sx={{ mt: 1, fontFamily: mainFont.family, lineHeight: 1}} className="image-desc">
              {photos[0].photo_desc}
            </Typography>
                  
            {/*Image's Link Button*/}
            <button 
              onClick={() => window.open(photos[0].photo_link, '_blank')}
              className="article-btn">
              Read article &#8594;
            </button>
          </Box>

          {/*Center Tweet Input Form*/}
          <Box sx={{ flex: '1 1 60%', textAlign: "center" }}> 
            <TweetForm /> {/*Inserts Tweet form for user input*/}
          </Box>

          {/*Right Image 1*/}
          {/*Show Images*/}
          <Box sx={{ flex: '1 1 15%', textAlign: 'left', mt: 4 }}> 
            <img
              src={photos[1].photo_source}
              alt={photos[1].photo_desc} //For accessibility, added alt text for accessibility
              style={{ width: '100%', maxWidth: 250, height: 'auto' }} //Added responsive sizing
            />

            {/*Show Images' Descriptions*/}
            <Typography sx={{ mt: 1, fontFamily: mainFont.family, lineHeight: 1.2, fontSize: "1.2em" }} className="image-title" >
              {photos[1].photo_desc}
            </Typography>
            <p style={{margin: "5px 0"}} className="image-desc">Disinformation has become a deliberate instrument to attack and discredit scientists and health
              professionals for political gains. The effects are destructive and damaging to public health.
            </p>
        
            {/*Image's Link Button*/}
            <button 
              onClick={() => window.open(photos[1].photo_link, '_blank')}
              className="article-btn">
              Read article &#8594;
            </button>
        
            {/*Right Image 2*/}
            {/*Show Images*/}
            <Box sx={{ mt: 4, textAlign: 'left' }}> {/*Added space above image, so there's spacing between the two right images*/}
              <img
                src={photos[2].photo_source}
                alt={photos[2].photo_desc} //For accessibility, added alt text for accessibility
                style={{ width: '100%', maxWidth: 250, height: 'auto' }} //Added responsive sizing
              />
        
              {/*Show Images' Descriptions*/}
              <Typography sx={{ mt: 1, fontFamily: mainFont.family, lineHeight: 1}} className="image-desc">
                {photos[2].photo_desc}
              </Typography>
          
              {/*Image's Link Button*/}
              <button 
                onClick={() => window.open(photos[2].photo_link, '_blank')}
                className="article-btn"
              >
                Read article &#8594;
              </button>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  )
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
  const [isSuccessful, setSuccessful] = useState(false);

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
        setSuccessful(false);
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
      setSuccessful(true);
      const result = await response.json();
      console.log("Prediction result:", result);

      setPrediction(result); // Save for visualization
      setScore(result.probability * 100);
      setSubmitError("");
    } 
    catch (err) {
      console.error("Error:", err);
      setSubmitError("Failed to contact backend.");
      setSuccessful(false);
      setLoading(false);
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
    <div className="tweet-form">
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 10 }} className="tweet-text">
          <textarea
            name="text"
            value={formData.text}
            onBlur={handleBlur}
            onChange={handleChange}
            rows={10}
            style={{ width: "100%" }}
            placeholder="Enter tweet text..."
          />
          {errorMsg("text")}
        </div>

        <div className="likes">
          <label>Likes:</label>
          <input
            type="number"
            name="likes"
            value={formData.likes}
            onChange={handleChange}
          />
          {errorMsg("likes")}
        </div>

        <div className="retweets">
          <label>Retweets:</label>
          <input
            type="number"
            name="retweets"
            value={formData.retweets}
            onChange={handleChange}
          />
          {errorMsg("retweets")}
        </div>

        <div className="followers">
          <label>Followers:</label>
          <input
            type="number"
            name="followers"
            value={formData.followers}
            onChange={handleChange}
          />
          {errorMsg("followers")}
        </div>

        <button type="submit">
          Analyse
        </button>
      </form>

      {submitError && (
          <div className="error-msg submit-error"><p>{submitError}</p></div>
      )}

      {isLoading && (
        <LoadingText text="Generating prediction" className="loading-text"/>
      )}

      {isSuccessful && (
        <p className="success-msg" style={{ margin: '5px' }}>Analysis complete.</p>
      )}

      {/* Visualisations */}
      {prediction && PredictionScoreBar(prediction, score)}
      {prediction && (<SentimentGraph text={formData.text} prediction={prediction} />)}

      <div>
        <p className="dataset-hyperlink">
          Curious about the dataset we used? Find out more <a href='/dataset'>here</a>.
        </p>
      </div>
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
    }, [text])

    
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
      <h3 className="sentiment-title">Sentiment Score Distribution</h3>
      <p className="sentiment-desc">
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
              color: prediction.label === "True" ? themeGreenColor : themeRedColor,
              size: 12,
            },
          },
        ]}
        layout={{
          paper_bgcolor: mainBackgroundColor,
          plot_bgcolor: mainBackgroundColor,
          font: mainFont,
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
    <div style={{ marginTop: 30, textAlign: "left" }}>
      <p style={{ margin: "0 0 5px" }}>Here are the results:</p>
      <div
        style={{
          height: "25px",
          width: "100%",
          overflow: "hidden",
          backgroundColor: "white",
          border: "1.5px solid black"
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${score}%`,
            background: themeRedColor,
            transition: "width 0.3s ease-in-out",
          }}
        />
      </div>
      <div style={{
          display: "flex",
          justifyContent: "space-between"
        }}>
          <p>0</p>
          <p>100</p>
      </div>
      <h3 style={{ margin: "0 0 10px", textAlign: "center" }}>
        Classification:{" "}
        <span style={{ color: prediction.label === "positive" ? themeGreenColor : themeRedColor }}>
          {prediction.label.toUpperCase()}
        </span>
      </h3>
      <div className="result-box">
        <p className="result-score">{Math.round(score)}%</p>
        <p className="result-desc">Our systems have detected a {Math.round(score)}% likelihood of misinformation in the submitted text. 
          This score is based on linguistic patterns, factual inconsistencies, and comparison 
          with verified sources. While the passage may contain accurate information, caution is 
          advised as some claims could be misleading or require further verification. We recommend 
          cross-referencing with trusted sources before accepting the content as factual.</p>
      </div>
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