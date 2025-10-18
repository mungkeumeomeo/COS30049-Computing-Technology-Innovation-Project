'''
Support Vector Classification
'''
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
import sys
import numpy as np
from scipy import sparse
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.svm import LinearSVC
from sklearn.metrics import classification_report
from sklearn.metrics import confusion_matrix
from sklearn.preprocessing import StandardScaler
from scipy.sparse import hstack
from utils import evaluate, export

# Path to the directory of the current script (src folder)
SRC_DIR = Path(__file__).resolve().parent

# Path to load datasets
DATASET_PATH = SRC_DIR.parent / 'datasets-processed' / 'dataset.csv'
NGRAMS_PATH = SRC_DIR.parent / 'datasets-processed' / 'ngrams.csv'  

# Path to save model (only save the best performing one)
SVC_PATH = SRC_DIR.parent / 'models' / 'svc.pkl'

# Path to save scaler
SCALER_PATH = SRC_DIR.parent / 'scalers' / 'standard.pkl'

# Random state
SEED = 42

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

X_features = df_features[selected_features].values 
X_ngrams = sparse.csr_matrix(df_ngrams.values)

X_features_train, X_features_test, X_ngrams_train, X_ngrams_test, y_train, y_test = train_test_split(
    X_features, X_ngrams, df_features['truth_value'], test_size=0.2, random_state=SEED)

# Scale only dense features
scaler = StandardScaler()
X_features_train_scaled = scaler.fit_transform(X_features_train)
X_features_test_scaled = scaler.transform(X_features_test)

# Export scaler
export(scaler, SCALER_PATH)

# Combine scaled dense features with sparse ngrams
X_train = hstack([sparse.csr_matrix(X_features_train_scaled), X_ngrams_train])
X_test = hstack([sparse.csr_matrix(X_features_test_scaled), X_ngrams_test])

# Support Vector Machine (SVM) : 
# Creating SVM model 
df_svm_model = LinearSVC()

# Training SVM model via training set
df_svm_model.fit(X_train, y_train)

# SVM model makes predictions via test set
y_pred = df_svm_model.predict(X_test)

evaluate(y_test, y_pred)
export(df_svm_model, SVC_PATH)