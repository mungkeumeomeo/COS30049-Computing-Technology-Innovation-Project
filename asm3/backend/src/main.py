import pandas as pd
import numpy as np
import time
import json
import preprocess
import plotly.graph_objects as go
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pathlib import Path
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from scipy.sparse import hstack, csr_matrix
from utils import (load_pickle, clean_text, TweetStats, WordStats, 
                   remove_numbers, remove_punctuation, count_all_caps,
                   tokenize, lemmatize, setup_logger)

BACKEND_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BACKEND_DIR / 'models' / 'xgboost.pkl'
UNIGRAM_VECTORIZER_PATH = BACKEND_DIR / 'vectorizers' / 'unigram-vectorizer.pkl'
BIGRAM_VECTORIZER_PATH = BACKEND_DIR / 'vectorizers' / 'bigram-vectorizer.pkl'
DATASET_PATH = BACKEND_DIR / 'dataset' / 'dataset.csv'
SCALER_PATH = BACKEND_DIR / 'scalers' / 'standard.pkl'  # minmax.pkl if using Naive Bayes
DATASET_PATH = BACKEND_DIR / 'datasets' / 'dataset.csv'
METADATA_PATH = BACKEND_DIR / 'datasets' / 'metadata.csv'

MODEL = load_pickle(MODEL_PATH)
UNIGRAM_VECTORIZER = load_pickle(UNIGRAM_VECTORIZER_PATH)
BIGRAM_VECTORIZER = load_pickle(BIGRAM_VECTORIZER_PATH)
SCALER = load_pickle(SCALER_PATH)

SENTIMENT_ANALYZER = SentimentIntensityAnalyzer()

# The dense features used to train the models
COLUMNS = ['like_count', 'retweet_count', 'followers_count', 'hashtags', 
            'max_word', 'min_word', 'avg_word', 'total_count', 'dots', 
            'exclamations', 'questions', 'ampersands', 'mentions', 'capitals', 
            'digits', 'all_caps_words', 'sentiment']

THRESHOLD = 0.4  # Threshold for binary classification

LOGGER = setup_logger()

df = pd.read_csv(DATASET_PATH)
metadata_df = pd.read_csv(METADATA_PATH)

preprocess.main()  # Run preprocess script which exports datasets for visualisations

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React app URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserInput(BaseModel):
    text: str = Field(..., description="Content of the tweet")
    like_count: int = Field(..., description="Number of likes")
    retweet_count: int = Field(..., description="Number of retweets")
    followers_count: int = Field(..., description="Number of followers the user has")

# Log how long it takes for each request to process: esp important for prediction requests
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    LOGGER.info(f"{request.method} {request.url.path} took {process_time:.4f} seconds")
    return response

@app.post("/predict")
async def predict(input: UserInput):
    # Input validation: 5 <= length of text <= 280; like_count, retweet_count, followers_count >= 0
    if (len(input.text) > 280): raise_invalid("Input 'text' is too long. Maximum 280 characters allowed.")
    if (len(input.text) < 5): raise_invalid("Input 'text' is too short. Minimum 5 characters required.")

    metadata = ['like_count', 'retweet_count', 'followers_count']
    for m in metadata: 
        if (getattr(input, m) < 0): raise_invalid(f"Input {m} cannot be negative.")
        
    # Clean text and derive the necessary features
    input.text = clean_text(input.text)  # Clean text basic
    tweetStats = TweetStats(input.text)  # Get .!?&@# counts, capitals, digits
    wordStats = WordStats(input.text)    # Get total_count, max_word, min_word, avg_word

    input.text = remove_numbers(remove_punctuation(input.text)).strip()  # Continue cleaning text

    # Input validation: text cannot be empty after cleaning
    if not input.text or wordStats.total_count == 0:
        raise_invalid("Input 'text' must contain meaningful content for prediction i.e. it must contain actual" \
                      "words, not just numbers or symbols.")

    all_caps_words = count_all_caps(input.text)  # Get all_caps_words

    input.text = input.text.lower()  # Convert to lowercase
    tokens = tokenize(input.text)    # Tokenisation
    tokens = lemmatize(tokens)       # Lemmatisation
    sentiment = SENTIMENT_ANALYZER.polarity_scores(input.text)['compound']  # Get sentiment score

    # Retrieve the same unigrams and bigrams used to train the models
    joined_tokens = ' '.join(tokens)
    unigrams = UNIGRAM_VECTORIZER.transform([joined_tokens])
    bigrams = BIGRAM_VECTORIZER.transform([joined_tokens])

    ngrams = hstack([unigrams, bigrams])

    features = pd.DataFrame({
        'like_count': [input.like_count],
        'retweet_count': [input.retweet_count],
        'followers_count': [input.followers_count],
        'total_count': [wordStats.total_count()],
        'max_word': [wordStats.max_word()],
        'min_word': [wordStats.min_word()],
        'avg_word': [wordStats.avg_word()],
        'dots': [tweetStats.dots],
        'exclamations': [tweetStats.exclamations],
        'questions': [tweetStats.questions],
        'ampersands': [tweetStats.ampersands],
        'hashtags': [tweetStats.hashtags],
        'mentions': [tweetStats.mentions],
        'capitals': [tweetStats.capitals],
        'digits': [tweetStats.digits],
        'all_caps_words': [all_caps_words],
        'sentiment': [sentiment]
    })

    # Log-transform heavily skewed features
    for c in COLUMNS:
        if c not in ['total_count', 'sentiment']:
            features[c] = np.log1p(features[c])

    features = features[COLUMNS]  # Preserve the order used while training

    # Z-score scale numerical feature
    features_scaled = SCALER.transform(features)   
    features = pd.DataFrame(features_scaled, index=features.index, columns=features.columns)   
    
    # Horizontally stack into a scipy sparse matrix as model was trained on a scipy sparse matrix
    input_matrix = hstack([
        csr_matrix(features.values),
        ngrams
    ])

    # NOTE: Probabilistic classification is not directly available with the Linear SVC model
    # If using SVC, simply do prediction = model.predict(input_matrix)
    proba = MODEL.predict_proba(input_matrix)
    false_proba = proba[:, 0]  # Predict the probability of the False class
    true_proba = proba[:, 1]
    prediction = (true_proba >= THRESHOLD).astype(int)     # Convert to binary prediction

    return {
        'message': "Prediction successfully made",
        'probability': float(false_proba[0]),
        'label': 'false' if int(prediction[0]) == 0 else 'true'
    }

@app.get("/data-sources")
async def get_data_sources_data():
    # Number of tweets in the original datasets
    return {
        'truthseeker': 134198,
        'fibvid': 144741
    }

@app.get("/class-counts")
async def get_class_counts_data():
    # Distribution of tweets by classes
    return {
        'true': 76744,
        'false': 144166
    }

@app.get("/data/{feature}") 
async def get_metadata(feature: str):
    metadata = metadata_df.get(feature)
    if metadata is None: raise_invalid(f'Feature {feature} does not exist in the dataset.')
    return {
        'data': metadata.to_numpy().tolist(),
        'mean': round(df[feature].mean(), 3),
        'median': round(df[feature].median(), 3),
    }

@app.get("/ngrams/{type}/{metric}/{n}/{unit}")
async def get_ngrams_data(type: str, metric: str, n: int, unit: str):
    if (n < 1): raise_invalid(f"Input 'n' must be at least 1.")
    try:
        json_path = BACKEND_DIR / 'datasets' / f'{type}-{metric}.json'
        # Read the requested JSON file
        with open (json_path, 'r') as file:
            data = json.load(file)
        # Get the first/top N ngrams/bigrams
        data = list(data.items())
        if (n > len(data)): 
            raise_invalid(f"Input 'n' exceeds the available number of entries {len(data)}.")
        data = data[:n]
        keys, data_0, data_1 = zip(*(
            (key, value.get(f"0_{unit}"), value.get(f"1_{unit}"))
            for key, value in data
        ))
        if any(x is None for x in data_0) or any(x is None for x in data_1):
            raise_invalid(f"Invalid unit.")
        return {
            'ngrams': keys,
            '0': data_0,
            '1': data_1
        }
    except Exception as e: 
        # Log the error if an exception occurs during JSON load
        LOGGER.error(f"Error during ngrams data retrieval: {str(e)}")
        # Raise an HTTP 500 Internal Server Error if data retrieval fails
        raise HTTPException(status_code=500, detail="Internal server error")

@app.post("/sentiment-visualisation")
def sentiment_visualisation(input: UserInput):
    """
    Returns a Plotly JSON of sentiment distribution across dataset,
    with the user's sentiment score plotted as a red marker.
    """
    # Load dataset
    user_sentiment = SENTIMENT_ANALYZER.polarity_scores(input.text)['compound']

    # Build box plot
    fig = go.Figure()

    fig.add_trace(go.Box(
        y=df['sentiment'],
        name="Dataset Sentiment Distribution",
        boxmean=True,
        marker_color='lightblue'
    ))

    # Add user’s sentiment as a red marker
    fig.add_trace(go.Scatter(
        x=["Dataset Sentiment Distribution"],
        y=[user_sentiment],
        mode="markers+text",
        marker=dict(color="red", size=12, symbol="x"),
        text=["Your input"],
        textposition="top center",
        name="User Sentiment"
    ))

    fig.update_layout(
        title="Sentiment Distribution with User Input",
        yaxis_title="Sentiment Score (-1 = Negative, +1 = Positive)",
        boxmode="group"
    )

    # Return as JSON (Plotly has built-in method for this)
    return json.loads(fig.to_json())

# Raise HTTP 422 Unprocessable Entity error
def raise_invalid(msg: str):
    raise HTTPException(
            status_code=422,
            detail=msg
        )