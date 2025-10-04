'''
Training with Gradient Boosting
'''
import sys
import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.ensemble import GradientBoostingClassifier, HistGradientBoostingClassifier
from sklearn.model_selection import train_test_split
from scipy import sparse
from sklearn.preprocessing import StandardScaler
from scipy.sparse import hstack
from pathlib import Path
from utils import evaluate 

# Path to the directory of the current script (src folder)
SRC_DIR = Path(__file__).resolve().parent

# Paths to final processed dataset
DATASET_PATH = SRC_DIR.parent / 'datasets-processed' / 'dataset.csv'
NGRAMS_PATH = SRC_DIR.parent / 'datasets-processed' / 'ngrams.csv'

# Random state
SEED = 42

THRESHOLD = 0.4

try:
    # Load DataFrames
    df_features = pd.read_csv(DATASET_PATH, index_col=0)
    df_ngrams = pd.read_csv(NGRAMS_PATH, index_col=0)
except FileNotFoundError:
    print('One or more datasets not found. Have you run processing.py?')
    sys.exit(1)

X = df_ngrams
y = df_features['truth_value']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=SEED)

gbc = GradientBoostingClassifier(n_estimators=500, learning_rate=0.05,
                                 random_state=SEED, max_features=100
                                 )
gbc.fit(X_train, y_train)
y_probs = gbc.predict_proba(X_test)[:, 1]
y_pred = (y_probs >= THRESHOLD).astype(int)
evaluate(y_test, y_pred)

'''
HistGradientBoostingClassifier
'''
X = df_ngrams
y = df_features['truth_value']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=SEED)

hgbc = HistGradientBoostingClassifier(max_depth=None, learning_rate=0.05, random_state=SEED) 
hgbc.fit(X_train, y_train)
y_probs = hgbc.predict_proba(X_test)[:, 1]
y_pred = (y_probs >= THRESHOLD).astype(int)
evaluate(y_test, y_pred)

'''
GradientBoostingClassifier
'''
gbc = GradientBoostingClassifier(n_estimators=500, learning_rate=0.05,
                                 random_state=SEED, max_features=20)
gbc.fit(X_train, y_train)
y_probs = gbc.predict_proba(X_test)[:, 1]
y_pred = (y_probs >= THRESHOLD).astype(int)
evaluate(y_test, y_pred)

'''
XGBoost
'''
xgboost = xgb.XGBClassifier(n_estimators=500, random_state=SEED)
xgboost.fit(X_train, y_train)
y_probs = xgboost.predict_proba(X_test)[:, 1]
y_pred = (y_probs >= THRESHOLD).astype(int)
evaluate(y_test, y_pred)

'''
XGBoost with both dense and sparse features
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
scaler = StandardScaler()
X_features_train_scaled = scaler.fit_transform(X_features_train)
X_features_test_scaled = scaler.transform(X_features_test)

# Combine scaled dense features with sparse ngrams
X_train = hstack([sparse.csr_matrix(X_features_train_scaled), X_ngrams_train])
X_test = hstack([sparse.csr_matrix(X_features_test_scaled), X_ngrams_test])

xgboost = xgb.XGBClassifier(n_estimators=500, eval_metric='logloss', random_state=42, objective='binary:logistic')
xgboost.fit(X_train, y_train)
y_probs = xgboost.predict_proba(X_test)[:, 1]
y_pred = (y_probs >= THRESHOLD).astype(int)

evaluate(y_test, y_pred)