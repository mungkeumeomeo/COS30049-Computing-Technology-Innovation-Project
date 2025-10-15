## Getting Started

Before running the commands, ensure your working directory is set to the root folder of the project, the one that contains all the main subfolders such as `datasets-raw/`, `datasets-processed/`, `models/`, `src/`, and `vectorizers/`.

### Setting up the virtual environment
```
conda create --name .venv python=3.9 -y
conda activate .venv
```

### Dependencies
```
pip install -r requirements.txt
```

### Executing program
The final processed datasets `dataset.csv`, `ngrams.csv`, and `bigrams.csv` should already be avaialble in the `datasets-processed` folder. If needed, you can regenerate these files by running
the `processing.py` script with the following command:

#### Data processing
```
python src/processing.py
```

#### Data analysis
To view visualisations for the datasets, run the `analysis.py` script with the following command
```
python src/analysis.py
```

#### Model training
Different machine learning algorithms are grouped across different Python scripts, identified by
a `train-` prefix in the script's name. 
To train a DBSCAN clustering model using the top N n-grams (by absolute difference in counts between class labels) and visualise the results, run the `train-cluster.py` script with the following command:
```
python src/train-cluster.py
```
To train the Logistic Regression models, run the `train-lr.py` script with the following command:
```
python src/train-lr.py
```
To train Gradient Boosting, Histogram-Based Gradient Boosting, and eXtreme Gradient Boosting models, run the `train-gb.py` script with the following command:
```
python src/train-gb.py
```
To train the Multinomial Naive Bayes model, run the `train-nb.py` script with the following command:
```
python src/train-nb.py
```
To train the Linear Support Vector Classification model, run the `train-svc.py` script with the following command:
```
python src/train-svc.py
```

#### Making predictions
The best performing models from each category should be available in the folder `models`, saved as `log-reg.pkl`, `naive-bayes.pkl`, `xgboost.pkl`, and `svc.pkl`. If needed, you can regenerate these models by running the model training scripts above.

First, load the trained models using pickle:
```python
import pickle

# Load the logistic regression model
with open('models/log-reg.pkl', 'rb') as file:
    model = pickle.load(file)
```

The trained models do not take raw text or unprocessed data as input. To make predictions, you must first extract the same features used during training, including:

The trained models do not take raw text or unprocessed data as input.
To make predictions, you must first extract the same features used during training, including:
- Text-based featuers such as:
    - Sentiment score using VADER sentiment analyser
    - Max, min, avg word length
    - Punctuation counts (dots, exclamations, question marks, ampersands)
    - Hashtags, mentions, capitals, digits, and all-cap word counts
- User metadata such as:
    - Like count, retweet count, followers count
- Preprocessing steps applied during training:
    - np.log1p() on skewed features
    - Scaling with StandardScaler or MinMaxScaler
    - Converting n-gram counts into sparse vectors using a bag-of-n-grams approach

`utils.py` contains useful functions that can be used to perform these extractions.

To create n-gram vectors, first tokenize the input using the same preprocessing method used during training.
```python
from src.utils import df_tokenize, lemmatize_tokens

your_text = "This is a sentence."
tokens = df_tokenize(your_text)
tokens = lemmatize_tokens(tokens)
joined_tokens = ' '.join(tokens)
```

Load the vectorizers `unigram_vectorizer.pkl` and `bigram_vectorizer.pkl` from the `vectorizers` folder:
```python
import pickle
import pandas as pd
from scipy.sparse import hstack

with open('vectorizers/unigram-vectorizer.pkl', 'rb') as f:
    vectorizer_1 = pickle.load(f)

with open('vectorizers/bigram-vectorizer.pkl', 'rb') as f:
    vectorizer_2 = pickle.load(f)

unigrams = vectorizer_1.transform([joined_tokens])
bigrams = vectorizer_2.transform([joined_tokens])

X = hstack([unigrams, bigrams])
features = vectorizer_1.get_feature_names_out().tolist() + vectorizer_2.get_feature_names_out().tolist()

ngrams = pd.DataFrame(X.toarray(), columns=features)
```

Here's an example using dummy data with the correct feature structure. Note that this sample's numerical data has not been standardised.
```python
import pandas as pd

sample = pd.DataFrame([{
    'truth_value': 0,
    'like_count': 301,
    'retweet_count': 113,
    'followers_count': 28000,
    'hashtags': 0,
    'max_word': 11,
    'min_word': 1,
    'avg_word': 4.659090909090909,
    'total_count': 44,
    'dots': 2,
    'exclamations': 0,
    'questions': 0,
    'ampersands': 0,
    'mentions': 0,
    'capitals': 6,
    'digits': 2,
    'all_caps_words': 2,
    'sentiment': -0.8573,
    'abortion': 0,
    'act': 0,
    'actually': 0,
    'administration': 1,
    # More n-grams...
}])
```

Make predictions with your chosen model:
```python
# NOTE: Probabilistic classification is not directly available with the Linear SVC model
# If using SVC, simply do prediction = model.predict(sample)

# Predict the probability of the True class
proba = model.predict_proba(sample)[:, 1]

# Convert to binary prediction
THRESHOLD = 0.4
prediction = (proba >= THRESHOLD).astype(int)

print("Predicted probability:", proba[0])
print("Predicted label:", prediction[0])
```

Example output (predicted probability not applicable to SVC):
```
Predicted probability: 0.666
Predicted label: 1
```