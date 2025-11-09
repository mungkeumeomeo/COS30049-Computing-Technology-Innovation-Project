# Overview
This project is a web application with a React frontend and FastAPI backend, integrating an eXtreme Gradient Boosting Classifer for misinformation detection in social media content.

# Getting Started

Before running the commands, ensure your working directory is set to the root folder of the project, the one that contains the main subfolders `frontend/` and `backend/`.

## Backend

### Setting up the virtual environment
```
conda create --name .venv python=3.9 -y
conda activate .venv
```

### Dependencies
```
pip install -r backend/requirements.txt
```

### Running the FastAPI server
```
python backend/src/main.py
```
This will start the backend FastAPI server on your local machine at port 8000.

## Frontend

### Dependencies
In another terminal window, in the same working directory that is the project root folder, run these commands to install frontend dependencies:
```
cd frontend
npm install
```

### Running the React development server
```
npm start
```
This will start the frontend server on your local machine at port 3000.

Visit [http://localhost:3000](http://localhost:3000) to view the running web application.

# AI Model Integration
This section provides an overview of how the misinformation detection model was integrated into the web application.

Logic related to loading the model and using the model to make predictions is contained in `backend/src/model.py` to maintain
a modular and organised project structure. 

At application startup, the script will attempt to load the trained model from the pickle file `xgboost.pkl`. This approach can save significant model training time given the large dataset. However if the model is not available, the script automatically invokes a training process, as shown below. A similar process is done with the StandardScaler which was used to scale numerical data in the dataset.
```py
class MisinformationDetectionModel:
    def __init__(self, model_path=XGBOOST_PATH, scaler_path=SCALER_PATH):
        if not os.path.exists(model_path):
            self.train()
        else:
            self.model = load_pickle(model_path)
            self.scaler = load_pickle(scaler_path)
```
This approach also allows us to easily switch between different AI models by simply changing the paths to the exported files and the training code.

To use the model, the FastAPI application first initialises an instance of the model class:
```py
model = MisinformationDetectionModel()
```

Once the server has received user input, it performs input validation. If no error occurs, the script will call the `predict_proba` method from the model instance. This method accepts parameters of text content, like, retweet, and follower counts, and returns an array of class probabilities.
```py
proba = model.predict_proba(input.text, input.like_count, input.retweet_count, input.followers_count )
```

`predict_proba` first preprocesses the input before feeding it into the model. The input is processed in the same way as the raw dataset was processed during model training. This ensures that user input has the same schema as the training data, allowing predictions to be consistent with how the model was trained.
```py
def predict_proba(self, text: str, likes: int, retweets: int, followers: int):
        # Clean text and derive the necessary features
        text = clean_text(text)  # Clean text basic
        tweetStats = TweetStats(text)  # Get .!?&@# counts, capitals, digits
        wordStats = WordStats(text)    # Get total_count, max_word, min_word, avg_word

        text = remove_numbers(remove_punctuation(text)).strip()  # Continue cleaning text

        all_caps_words = count_all_caps(text)  # Get all_caps_words

        text = text.lower()  # Convert to lowercase
        tokens = tokenize(text)    # Tokenisation
        tokens = lemmatize(tokens)       # Lemmatisation
        sentiment = sentiment_analyzer.polarity_scores(text)['compound']  # Get sentiment score

        # Retrieve the same unigrams and bigrams used to train the models
        joined_tokens = ' '.join(tokens)
        unigrams = unigram_vectorizer.transform([joined_tokens])
        bigrams = bigram_vectorizer.transform([joined_tokens])

        ngrams = hstack([unigrams, bigrams])

        features = pd.DataFrame({
            'like_count': [likes],
            'retweet_count': [retweets],
            'followers_count': [followers],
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
        for c in FEATURES:
            if c not in ['total_count', 'sentiment']:
                features[c] = np.log1p(features[c])

        features = features[FEATURES]  # Preserve the order used while training

        # Z-score scale numerical feature
        features_scaled = self.scaler.transform(features)   
        features = pd.DataFrame(features_scaled, index=features.index, columns=features.columns)   
        
        # Horizontally stack into a scipy sparse matrix as model was trained on a scipy sparse matrix
        input_matrix = hstack([
            csr_matrix(features.values),
            ngrams
        ])

        return self.model.predict_proba(input_matrix)
```

Finally, the server inteprets the result returned by the AI service and returns a JSON reponse to the client.
```py
false_proba = proba[:, 0]  # Predict the probability of the False class
    true_proba = proba[:, 1]
    prediction = (true_proba >= THRESHOLD).astype(int)     # Convert to binary prediction

    return {
        'message': "Prediction successfully made",
        'probability': float(false_proba[0]),
        'label': 'false' if int(prediction[0]) == 0 else 'true'
    }
```