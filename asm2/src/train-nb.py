'''
Training with Naive Bayes
'''
import sys
import pandas as pd
import numpy as np
from scipy import sparse
from sklearn.naive_bayes import MultinomialNB
from sklearn.preprocessing import MinMaxScaler
from scipy.sparse import hstack
from sklearn.model_selection import train_test_split
from pathlib import Path
from utils import evaluate, export

# Path to the directory of the current script (src folder)
SRC_DIR = Path(__file__).resolve().parent

# Paths to load datasets
DATASET_PATH = SRC_DIR.parent / 'datasets-processed' / 'dataset.csv'
NGRAMS_PATH = SRC_DIR.parent / 'datasets-processed' / 'ngrams.csv'

# Path to save model
NAIVE_BAYES_PATH = SRC_DIR.parent / 'models' / 'naive-bayes.pkl'

# Path to save scaler
SCALER_PATH = SRC_DIR.parent / 'scalers' / 'minmax.pkl'

# Random state
SEED = 42

# Default = 0.5
# Try a lower threshold to reduce sensitivity when predicting the 1 class
THRESHOLD = 0.35

try:
    df_features = pd.read_csv(DATASET_PATH, index_col=0)
    df_ngrams = pd.read_csv(NGRAMS_PATH, index_col=0)
except FileNotFoundError:
    print('One or more datasets not found. Have you run processing.py?')
    sys.exit(1)

'''
Train on sparse n-gram vectors only
'''
# Features and labels
X = df_ngrams  # Convert DataFrame to NumPy array
y = df_features['truth_value'].values  # Ensure labels are also a NumPy array

# Split the data into training and test sets
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=SEED)

# Train Naive Bayes model - Multinomial variant
naive_bayes = MultinomialNB()
naive_bayes.fit(X_train, y_train)
y_probs = naive_bayes.predict_proba(X_test)[:, 1]
y_pred = (y_probs >= THRESHOLD).astype(int)

evaluate(y_test, y_pred)

'''
Train on all features
'''
selected_features = ['like_count', 'retweet_count', 'followers_count', 'hashtags', 
                    'max_word', 'min_word', 'avg_word', 'total_count', 'dots', 
                    'exclamations', 'questions', 'ampersands', 'mentions', 'capitals', 
                    'digits', 'all_caps_words', 'sentiment']

# Log-transform heavily skewed features
for c in selected_features:
    if c not in ['total_count', 'sentiment']:
        df_features[c] = df_features[c].apply(np.log1p)

# Extract dense features and sparse ngram vectors separately
X_features = df_features[selected_features].values 
X_ngrams = sparse.csr_matrix(df_ngrams.values)

X_features_train, X_features_test, X_ngrams_train, X_ngrams_test, y_train, y_test = train_test_split(
    X_features, X_ngrams, df_features['truth_value'], test_size=0.2, random_state=SEED)

# Scale only dense features
scaler = MinMaxScaler()
X_features_train_scaled = scaler.fit_transform(X_features_train)
X_features_test_scaled = scaler.transform(X_features_test)

# Export scaler
export(scaler, SCALER_PATH)

# Combine scaled dense features with sparse ngrams
X_train = hstack([sparse.csr_matrix(X_features_train_scaled), X_ngrams_train])
X_test = hstack([sparse.csr_matrix(X_features_test_scaled), X_ngrams_test])

naive_bayes.fit(X_train, y_train)
y_probs = naive_bayes.predict_proba(X_test)[:, 1]
y_pred = (y_probs >= THRESHOLD).astype(int)

evaluate(y_test, y_pred)
export(naive_bayes, NAIVE_BAYES_PATH)