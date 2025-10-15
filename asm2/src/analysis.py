import sys
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
import nltk
from sklearn.cluster import DBSCAN
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans
from sklearn.tree import DecisionTreeClassifier, plot_tree
from sklearn.model_selection import train_test_split
from pathlib import Path

nltk.download('punkt_tab')   # For Tokenisation
nltk.download('stopwords')   # For removing stopwords
nltk.download('wordnet')    # For Lemmatisation
nltk.download('omw-1.4')     # Helps improves lemmatisation
nltk.download('averaged_perceptron_tagger_eng') # For removing tweets without verbs 

# Path to the directory of the current script (src folder)
SCRIPT_DIR = Path(__file__).resolve().parent
# Path to the processed dataset
DATASET_PATH = SCRIPT_DIR.parent / 'datasets-processed' / 'dataset.csv'
NGRAM_PATH = SCRIPT_DIR.parent / 'datasets-processed' / 'ngrams.csv'
BIGRAMS_PATH = SCRIPT_DIR.parent / 'datasets-processed' / 'bigrams.csv'

# Top N ngrams/bigrams to be plotted
N = 25

try:
    df = pd.read_csv(DATASET_PATH, index_col=0)
    ngrams = pd.read_csv(NGRAM_PATH, index_col=0)
    bigrams = pd.read_csv(BIGRAMS_PATH, index_col=0)
except FileNotFoundError:
    print('One or more datasets not found. Have you run processing.py?')
    sys.exit(1)

print('yes')
'''
Bar charts
'''
# Bar chart for false vs true tweets 
plt.figure(figsize=(6,4))  # Sets chart's size to 6 inches (width) × 4 inches (heigth)
sns.countplot(x='truth_value', data=df) # Creates a bar chart that counts the truth_values in each row + draws one bar for each
plt.xlabel('Truth Value (0 = False, 1 = True)') 
plt.ylabel('Number of Tweets')
plt.show()  #Displays the finished chart

# Bar chart for tweets with vs without hashtags
plt.figure(figsize=(6,4))
sns.countplot(x=df['hashtags'] > 0)  # True = has hashtags, False = no hashtags
plt.xlabel('Has Hashtags? (True = Yes, False = No)')
plt.ylabel('Number of Tweets')
plt.title('Tweets with vs without Hashtags')
plt.show()

# Bar chart for tweets with vs without mentions
plt.figure(figsize=(6,4))
sns.countplot(x=df['mentions'] > 0)  # True = has mentions, False = no mentions
plt.xlabel('Has Mentions? (True = Yes, False = No)')
plt.ylabel('Number of Tweets')
plt.title('Tweets with vs without Mentions')
plt.show()

# Bar chart of ngrams, sorted by biggest absolute difference between labels by truth value
ngrams_df = pd.concat([ngrams, df['truth_value']], axis=1)        # Combine n-grams with truth labels
label_counts = ngrams_df['truth_value'].value_counts()            # Count instances per label
label_groups = ngrams_df.groupby('truth_value').sum()             # Group by label and sum n-gram frequencies
label_groups_normalised = label_groups.div(label_counts, axis=0)  # Normalise frequencies per class

# Difference between classes
label_groups_normalised.loc['diff'] = label_groups_normalised.loc[1] - label_groups_normalised.loc[0]

# Get top N ngrams by absolute difference
top_ngrams = label_groups_normalised.loc['diff'].abs().sort_values(ascending=False).head(N).index

# Prepare data for plotting
top_ngrams_data = label_groups_normalised.loc[[0, 1], top_ngrams].transpose()

x = np.arange(len(top_ngrams_data))
width = 0.35
fig, ax = plt.subplots(figsize=(12, 6))
rects1 = ax.bar(x - width / 2, top_ngrams_data[True], width, label='True')
rects2 = ax.bar(x + width / 2, top_ngrams_data[False], width, label='False')

ax.set_ylabel('Relative frequency')
ax.set_title(f'Top ${N} n-grams by relative frequency (normalised by class count)')
ax.set_xticks(x)
ax.set_xticklabels(top_ngrams_data.index, rotation=45, ha='right')
ax.legend()
plt.tight_layout()
plt.show()

# Same as above, but with bigrams only
bigrams_df = pd.concat([bigrams, df['truth_value']], axis=1)        # Combine bigrams with truth labels
label_counts = bigrams_df['truth_value'].value_counts()             # Count instances per label
label_groups = bigrams_df.groupby('truth_value').sum()              # Group by label and sum bigram frequencies
label_groups_normalised = label_groups.div(label_counts, axis=0)    # Normalise frequencies per class

# Difference between classes
label_groups_normalised.loc['diff'] = label_groups_normalised.loc[1] - label_groups_normalised.loc[0]

# Get top N ngrams by absolute difference
top_bigrams = label_groups_normalised.loc['diff'].abs().sort_values(ascending=False).head(N).index

# Prepare data for plotting
top_bigrams_data = label_groups_normalised.loc[[0, 1], top_bigrams].transpose()

x = np.arange(len(top_bigrams_data))
width = 0.35
fig, ax = plt.subplots(figsize=(12, 6))
rects1 = ax.bar(x - width / 2, top_bigrams_data[True], width, label='True')
rects2 = ax.bar(x + width / 2, top_bigrams_data[False], width, label='False')

ax.set_ylabel('Relative frequency')
ax.set_title(f'Top {N} Bigrams by Absolute Difference between Classes (Normalised by Class Count)')
ax.set_xticks(x)
ax.set_xticklabels(top_bigrams_data.index, rotation=45, ha='right')
ax.legend()
plt.tight_layout()
plt.show()

'''
Histograms
'''
# Histogram for followers 
plt.figure(figsize=(8,5)) # Sets chart's size to 8 inches (width) × 5 inches (heigth)
sns.histplot(df['followers_count'], bins=30, kde=False) # Plots the frequency of tweets for the different ranges of follower counts - bins=30 , splits the follower counts into 30 ranges                                                      
plt.title('Distribution of Followers Count')
plt.xlabel('Followers Range')
plt.ylabel('Number of Tweets')
plt.show() 

# Histogram for followers (log-transformed)
plt.figure(figsize=(8,5))
sns.histplot(np.log1p(df['followers_count']), bins=30, kde=False)  # converts follower counts into log scale
plt.title('Distribution of Followers Count (Log-Transformed)')
plt.xlabel('Log(Followers + 1)')  # Label shows the log scale
plt.ylabel('Number of Tweets')
plt.show()

# Histogram for like_count (raw)
plt.figure(figsize=(8,5))
sns.histplot(df['like_count'], bins=30, kde=False)
plt.title('Distribution of Like Count')
plt.xlabel('Likes Range')
plt.ylabel('Number of Tweets')
plt.show()

# Histogram for like_count (log-transformed)
plt.figure(figsize=(8,5))
sns.histplot(np.log1p(df['like_count']), bins=30, kde=False)
plt.title('Distribution of Like Count (Log-Transformed)')
plt.xlabel('Log(Likes + 1)')
plt.ylabel('Number of Tweets')
plt.show()

# Histogram for retweet_count (raw)
plt.figure(figsize=(8,5))
sns.histplot(df['retweet_count'], bins=30, kde=False)
plt.title('Distribution of Retweet Count')
plt.xlabel('Retweets Range')
plt.ylabel('Number of Tweets')
plt.show()

# Histogram for retweet_count (log-transformed)
plt.figure(figsize=(8,5))
sns.histplot(np.log1p(df['retweet_count']), bins=30, kde=False)
plt.title('Distribution of Retweet Count (Log-Transformed)')
plt.xlabel('Log(Retweets + 1)')
plt.ylabel('Number of Tweets')
plt.show()

# Histogram for total_count (number of words in tweet)
plt.figure(figsize=(8,5))
sns.histplot(df['total_count'], bins=30, kde=False)
plt.title('Distribution of Tweet Word Count')
plt.xlabel('Range for Number of Words')
plt.ylabel('Number of Tweets')
plt.show()

# Histograms for word lengths: max_word, min_word, avg_word
for col in ['max_word', 'min_word', 'avg_word']:
    plt.figure(figsize=(8,5))
    sns.histplot(df[col], bins=30, kde=False)
    plt.title(f'Distribution of {col}')
    plt.xlabel(f'{col} Length')
    plt.ylabel('Number of Tweets')
    plt.show()

# Histograms for small numeric features: dots, exclamations, questions, ampersands, capitals, digits, mentions
for col in ['dots', 'exclamations', 'questions', 'ampersands', 'capitals', 'digits', 'mentions']:
    plt.figure(figsize=(8,5))
    sns.histplot(df[col], bins=range(int(df[col].max())+2), kde=False)
    plt.title(f'Distribution of {col}')
    plt.xlabel(f'{col} Count')
    plt.ylabel('Number of Tweets')
    plt.show()

'''
Boxplots
'''
boxplot_cols = ['like_count', 'retweet_count', 'followers_count', 'hashtags',
            'total_count', 'max_word', 'min_word', 'avg_word', 'dots',
            'exclamations', 'questions', 'ampersands', 'mentions', 'capitals',
            'digits', 'all_caps_words', 'sentiment']

df_copy = df.copy()

# Set up grid size (4 rows × 5 cols for 17 plots)
n_cols = 5
n_rows = int(np.ceil(len(boxplot_cols) / n_cols))

# Log-transform features with a heavily skewed distribution
for c in boxplot_cols:
    if c not in ['total_count', 'sentiment']:
        df_copy[c] = df_copy[c].apply(np.log1p)

# Draw all boxplots as subplots for faster inspection
fig, axes = plt.subplots(n_rows, n_cols, figsize=(18, 12)) 
axes = axes.flatten() 
for i, c in enumerate(boxplot_cols):
    # Trim values above the 99th percentile
    trimmed_df = df.copy()
    threshold = trimmed_df[c].quantile(0.99)
    trimmed_df = trimmed_df[trimmed_df[c] <= threshold]

    y_label = f'log(1+{c})' if c not in ['total_count', 'sentiment'] else c
    ax = axes[i]
    sns.boxplot(data=trimmed_df, x='truth_value', y=c, ax=ax)
    ax.set_title(f'{c} by Truth Value', fontsize=10)
    ax.set_xlabel('Truth value')
    ax.set_ylabel(y_label)

# Hide any empty subplots
for j in range(i + 1, len(axes)):
    fig.delaxes(axes[j])
plt.tight_layout()
plt.show()

'''
Draw a boxplot for each feature for individual inspection
for c in boxplot_cols:
    y_label = f'log(1+{c})' if c not in ['total_count', 'sentiment'] else c
    plt.figure(figsize=(10, 6))
    sns.boxplot(x="truth_value", y=c, data=df_copy)  # df_copy already has log transformed cols
    plt.title(f'{c} by truth value'); plt.suptitle('')
    plt.xlabel('Truth value'); plt.ylabel(y_label)
    plt.show()
'''

'''
Scatterplots
'''
colours = df['truth_value'].map({0: 'red', 1: 'blue'})
sizes = np.log1p(df['followers_count']) * 2

# Retweets v Likes
x = df['retweet_count']
y = df['like_count']
x_log = np.log1p(x)
y_log = np.log1p(y)

plt.figure(figsize=(10,6))
plt.scatter(x_log, y_log, c=colours, alpha=0.1, s=sizes)
plt.xlabel('Log(Retweets Count)')
plt.ylabel('Log(Likes Count)')
plt.title('Scatter Plot: Likes vs Retweets')
plt.show()

# Retweets v Followers
x = df['retweet_count']
y = df['followers_count']
x_log = np.log1p(x)
y_log = np.log1p(y)

plt.figure(figsize=(10,6))
plt.scatter(x_log, y_log, c=colours, alpha=0.1, s=sizes)
plt.xlabel('Log(Retweets Count)')
plt.ylabel('Log(Followers Count)')
plt.title('Scatter Plot: Retweet vs Followers')
plt.show()

# Word count v Followers
x = df['total_count']
y = df['followers_count']
y_log = np.log1p(y)

plt.figure(figsize=(10,6))
plt.scatter(x, y_log, c=colours, alpha=0.1, s=20)
plt.xlabel('Word Count')
plt.ylabel('Log(Followers)')
plt.title('Scatter Plot: Word Count v Followers')
plt.show()

# Retweets v Sentiment
x = df['sentiment']
y = df['retweet_count']
y_log = np.log1p(y)

plt.figure(figsize=(10,6))
plt.scatter(x, y_log, c=colours, alpha=0.1, s=sizes)
plt.xlabel('Sentiment')
plt.ylabel('Log(Retweets Count)')
plt.title('Scatter Plot: Retweet vs Sentiment')
plt.show()

# Followers v Sentiment
x = df['sentiment']
y = df['followers_count']
y_log = np.log1p(y)

plt.figure(figsize=(10,6))
plt.scatter(x, y_log, c=colours, alpha=0.1, s=sizes)
plt.xlabel('Sentiment')
plt.ylabel('Log(Followers Count)')
plt.title('Scatter Plot: Followers vs Sentiment')
plt.show()

'''
Correlation Heatmap
'''
numeric_df = df.select_dtypes(include=['int64', 'float64'])
corr = numeric_df.corr()

plt.figure(figsize=(12, 8))
sns.heatmap(corr, annot=True, cmap='coolwarm', fmt=".2f", cbar=True)
plt.title("Correlation Heatmap of Features")
plt.show()

'''
Decision Tree
'''
ngrams = ngrams.loc[df.index]

X = ngrams
y = df['truth_value']

X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)

clf = DecisionTreeClassifier(max_depth=3, random_state=0)
clf.fit(X_train, y_train)

plt.figure(figsize=(12, 8)) # Adjust figure size for better visualization
plot_tree(clf,
          feature_names=X.columns,
          class_names=['False', 'True'],
          filled=True,
          rounded=True,
          fontsize=10)
plt.title("Decision Tree Visualization")
plt.show()

'''
Clustering
'''
features = df[['mentions','hashtags','digits','followers_count',
               'total_count','capitals','like_count','retweet_count']]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(features)

#kmeans = KMeans(n_clusters=2, random_state=0)
#clusters = kmeans.fit_predict(X_scaled)

#df['cluster'] = clusters

dbscan = DBSCAN(eps=0.5, min_samples=5)
labels = dbscan.fit_predict(X_scaled)

df['dbscan_cluster'] = labels

pca = PCA(n_components=2)
X_pca = pca.fit_transform(X_scaled)

plt.figure(figsize=(8,6))
plt.scatter(X_pca[:,0], X_pca[:,1], c=labels, cmap='viridis', alpha=0.6)
plt.title("KMeans Clustering (2D PCA projection)")
plt.xlabel("PC1")
plt.ylabel("PC2")
plt.show()