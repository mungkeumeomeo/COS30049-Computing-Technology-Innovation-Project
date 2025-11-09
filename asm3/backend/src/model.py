import os
import sys
import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split
from scipy import sparse
from sklearn.preprocessing import StandardScaler
from scipy.sparse import hstack, csr_matrix
from pathlib import Path
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from utils import (export, load_pickle, clean_text, TweetStats, WordStats, 
                   remove_numbers, remove_punctuation, count_all_caps,
                   tokenize, lemmatize)

# Path to the directory of the current script (src folder)
BACKEND_DIR = Path(__file__).resolve().parent.parent

# Paths to final processed datasets
DATASET_PATH = BACKEND_DIR / 'datasets' / 'dataset.csv'
NGRAMS_PATH = BACKEND_DIR / 'datasets' / 'ngrams.csv'

# Path to save the XGBoost classifier
XGBOOST_PATH = BACKEND_DIR / 'models' / 'xgboost.pkl'

# Path to save scaler
SCALER_PATH = BACKEND_DIR / 'models' / 'standard.pkl'

# Paths to load the vectorisers from
UNIGRAM_VECTORIZER_PATH = BACKEND_DIR / 'models' / 'unigram-vectorizer.pkl'
BIGRAM_VECTORIZER_PATH = BACKEND_DIR / 'models' / 'bigram-vectorizer.pkl'

# Dense features
FEATURES = ['like_count', 'retweet_count', 'followers_count', 'hashtags', 
            'max_word', 'min_word', 'avg_word', 'total_count', 'dots', 
            'exclamations', 'questions', 'ampersands', 'mentions', 'capitals', 
            'digits', 'all_caps_words', 'sentiment']

unigram_vectorizer = load_pickle(UNIGRAM_VECTORIZER_PATH)
bigram_vectorizer = load_pickle(BIGRAM_VECTORIZER_PATH)

if not (unigram_vectorizer and bigram_vectorizer):
    raise Exception("An error occured while loading the vectorizers.")

sentiment_analyzer = SentimentIntensityAnalyzer()

class MisinformationDetectionModel:
    def __init__(self, model_path=XGBOOST_PATH, scaler_path=SCALER_PATH):
        if not os.path.exists(model_path):
            self.train()
        else:
            self.model = load_pickle(model_path)
            self.scaler = load_pickle(scaler_path)

    def train(self):
        try:
            # Load DataFrames
            df_features = pd.read_csv(DATASET_PATH, index_col=0)
            df_ngrams = pd.read_csv(NGRAMS_PATH, index_col=0)
        except FileNotFoundError:
            print('One or more datasets not found.')
            sys.exit(1)

        self.model = xgb.XGBClassifier(n_estimators=500, eval_metric='logloss', random_state=42, objective='binary:logistic')

        # Log-transform heavily skewed features
        for c in FEATURES:
            if c not in ['total_count', 'sentiment']:
                df_features[c] = df_features[c].apply(np.log1p)

        # Extract dense features and sparse ngram vectors separately
        X_features = df_features[FEATURES].values 
        X_ngrams = sparse.csr_matrix(df_ngrams.values)

        X_features_train, X_features_test, X_ngrams_train, X_ngrams_test, y_train, y_test = train_test_split(
            X_features, X_ngrams, df_features['truth_value'], test_size=0.2, random_state=42)

        # Scale only dense features
        self.scaler = StandardScaler()
        X_features_train_scaled = self.scaler.fit_transform(X_features_train)

        # Export scaler
        export(self.scaler, SCALER_PATH)

        # Combine scaled dense features with sparse ngrams
        X_train = hstack([sparse.csr_matrix(X_features_train_scaled), X_ngrams_train])

        self.model.fit(X_train, y_train)

        export(self.model, XGBOOST_PATH)   
        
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