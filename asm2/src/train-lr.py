'''
Training with Logistic Regression
'''
import sys
import pandas as pd
import numpy as np
from scipy import sparse
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from scipy.sparse import hstack
from pathlib import Path
from utils import evaluate, export

# Path to the directory of the current script (src folder)
SRC_DIR = Path(__file__).resolve().parent

# Path to load datasets
DATASET_PATH = SRC_DIR.parent / 'datasets-processed' / 'dataset.csv'
NGRAMS_PATH = SRC_DIR.parent / 'datasets-processed' / 'ngrams.csv'  

# Path to save scaler
SCALER_PATH = SRC_DIR.parent / 'scalers' / 'standard.pkl'

# Path to save model (only save the best performing one)
LOG_REG_PATH = SRC_DIR.parent / 'models' / 'log-reg.pkl'

# Random state
SEED = 42

# Default = 0.5
# Try a lower threshold to reduce sensitivity when predicting the 1 class
THRESHOLD = 0.4  

try:
    df_features = pd.read_csv(DATASET_PATH, index_col=0)
    df_ngrams = pd.read_csv(NGRAMS_PATH, index_col=0)
except FileNotFoundError:
    print('One or more datasets not found. Have you run processing.py?')
    sys.exit(1)

selected_features = ['like_count', 'retweet_count', 'followers_count', 'hashtags', 
                    'max_word', 'min_word', 'avg_word', 'total_count', 'dots', 
                    'exclamations', 'questions', 'ampersands', 'mentions', 'capitals', 
                    'digits', 'all_caps_words', 'sentiment']

# Log-transform heavily skewed features
for c in selected_features:
    if c not in ['total_count', 'sentiment']:
        df_features[c] = df_features[c].apply(np.log1p)

'''
Train on dense features only
'''
X = df_features[selected_features]
y = df_features['truth_value']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=SEED)

# Scale
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

# Export scaler
export(scaler, SCALER_PATH)
    
# Train Logistic Regression
log_reg = LogisticRegression(random_state=SEED, max_iter=2000)
log_reg.fit(X_train, y_train)
y_probs = log_reg.predict_proba(X_test)[:, 1]
y_pred = (y_probs >= THRESHOLD).astype(int)

evaluate(y_test, y_pred)

'''
Train on bag-of-n-grams only
'''
X = df_ngrams
y = df_features['truth_value']

# Split the data into training and test sets
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=SEED)
    
# Train Logistic Regression
log_reg = LogisticRegression(random_state=SEED, max_iter=2000)
log_reg.fit(X_train, y_train)
y_probs = log_reg.predict_proba(X_test)[:, 1]
y_pred = (y_probs >= THRESHOLD).astype(int)

evaluate(y_test, y_pred)

'''
Train with both dense features and n-grams
'''
# Extract dense features and sparse ngram vectors separately
X_features = df_features[selected_features].values 
X_ngrams = sparse.csr_matrix(df_ngrams.values)

X_features_train, X_features_test, X_ngrams_train, X_ngrams_test, y_train, y_test = train_test_split(
    X_features, X_ngrams, df_features['truth_value'], test_size=0.2, random_state=SEED)

# Scale only dense features
scaler = StandardScaler()
X_features_train_scaled = scaler.fit_transform(X_features_train)
X_features_test_scaled = scaler.transform(X_features_test)

# Combine scaled dense features with sparse ngrams
X_train = hstack([sparse.csr_matrix(X_features_train_scaled), X_ngrams_train])
X_test = hstack([sparse.csr_matrix(X_features_test_scaled), X_ngrams_test])

log_reg = LogisticRegression(random_state=SEED, max_iter=2000)
log_reg.fit(X_train, y_train)
y_probs = log_reg.predict_proba(X_test)[:, 1]
y_pred = (y_probs >= THRESHOLD).astype(int)

evaluate(y_test, y_pred)
export(log_reg, LOG_REG_PATH)