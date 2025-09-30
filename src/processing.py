import pandas as pd
import nltk
from utils import (
    TweetStats, WordStats, clean_text, remove_punctuation, count_all_caps, tweet_with_verb, is_alpha_only,
    df_tokenize, lemmatize_tokens, remove_numbers
)
from nltk.util import ngrams
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.preprocessing import StandardScaler
from scipy.sparse import hstack
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from pathlib import Path

nltk.download('punkt_tab')   # For Tokenisation
nltk.download('stopwords')   # For removing stopwords
nltk.download('wordnet')    # For Lemmatisation
nltk.download('omw-1.4')     # Helps improves lemmatisation
nltk.download('averaged_perceptron_tagger_eng') # For removing tweets without verbs 


# Path to the directory of the current script (src folder)
SRC_DIR = Path(__file__).resolve().parent

# Paths to fibVID data files
FIBIVD_CLAIM_PROPAGATION_PATH = SRC_DIR.parent / 'datasets-raw' / 'fibVID' / 'claim_propagation.csv'
FIBVID_USER_INFO_PATH = SRC_DIR.parent / 'datasets-raw' / 'fibVID' / 'user_information.csv'

# Path to Truthseeker data file
TRUTHSEEKER_PATH = SRC_DIR.parent / 'datasets-raw' / 'truthseeker2023' / 'truthseeker2023_features.csv'

# Paths to save final processed dataset
DATASET_PATH = SRC_DIR.parent / 'datasets-processed' / 'dataset.csv'
NGRAMS_PATH = SRC_DIR.parent / 'datasets-processed' / 'ngrams.csv'

'''
Cleaning the fibVID dataset
'''
# Read in fibVID's claim_propagation.csv and user_information.csv as DataFrames
claim_propagation = pd.read_csv(FIBIVD_CLAIM_PROPAGATION_PATH)
user_info = pd.read_csv(FIBVID_USER_INFO_PATH)

# Drop columns not present in TruthSeeker
claim_propagation = claim_propagation.drop(columns=['tweet_id', 'depth', 'parent_user', 'create_date', 'parent_id', 'claim_number', 'hashtag'])
user_info = user_info.drop(columns=['following_count', 'creation_date', 'description'])

# Rename columns
claim_propagation = claim_propagation.rename(columns={
    'tweet_user': 'user_id',
    'post_text': 'text',
    'group': 'truth_value',
})
user_info = user_info.rename(columns={
    'follower_count': 'followers_count'
})

# Merge DataFrames
fibvid = pd.merge(claim_propagation, user_info, on='user_id')

# Drop user_id after merging 2 csv files
fibvid = fibvid.drop(columns='user_id')

# Drop na text entries
fibvid = fibvid.dropna(subset=['text'])

# Convert truth_value to 0 and 1
# Original dataset: 0: COVID true, 1: COVID fake, 2: non-COVID true, 3: non-COVID fake
# Convert to 0: False, 1: True
fibvid['truth_value'] = fibvid['truth_value'].apply(lambda x: (1 if x % 2 == 0 else 0))

# Standardise data types
fibvid['followers_count'] = fibvid['followers_count'].astype('int64')

# Clean text
fibvid['text'] = fibvid['text'].apply(clean_text)

# Remove empty tweets
fibvid = fibvid[fibvid['text'] != '']

# Remove duplicate tweets : 
fibvid = fibvid.drop_duplicates(subset=['text'])

# Add text features
stats = fibvid['text'].apply(TweetStats)
stats_df = pd.DataFrame([{
    'dots': stat.dots,
    'exclamations': stat.exclamations,
    'questions': stat.questions,
    'ampersands': stat.ampersands,
    'mentions': stat.mentions,
    'hashtags': stat.hashtags,
    'capitals': stat.capitals,
    'digits': stat.digits,

} for stat in stats], index = fibvid.index)
fibvid = pd.concat([fibvid, stats_df], axis=1)

stats = fibvid['text'].apply(WordStats)
stats_df = pd.DataFrame([{
    'total_count': stat.total_count(),
    'max_word': stat.max_word(),
    'min_word': stat.min_word(),
    'avg_word': stat.avg_word()
} for stat in stats], index = fibvid.index)
fibvid = pd.concat([fibvid, stats_df], axis=1)

'''
Cleaning the TruthSeeker2023 dataset
'''
# Load the dataset into pandas dataframe
truthseeker_df = pd.read_csv(TRUTHSEEKER_PATH, index_col=0)

# Drop unneccessary columns : 
dropped_columns = ['BinaryNumTarget', 'statement', 'friends_count', 'favourites_count', 
                   'statuses_count', 'listed_count', 'following', 'embeddings', 'BotScore', 
                   'BotScoreBinary', 'cred', 'normalize_influence', 'quotes', 'replies', 
                   'URLs', 'unique_count', 'ORG_percentage', 'NORP_percentage', 'GPE_percentage', 
                   'PERSON_percentage', 'MONEY_percentage', 'DATE_percentage', 'CARDINAL_percentage', 
                   'PERCENT_percentage', 'ORDINAL_percentage', 'FAC_percentage', 'LAW_percentage', 
                   'PRODUCT_percentage', 'EVENT_percentage', 'TIME_percentage', 'LOC_percentage', 
                   'WORK_OF_ART_percentage', 'QUANTITY_percentage', 'LANGUAGE_percentage', 'Word count', 
                   'present_verbs', 'past_verbs', 'adjectives', 'adverbs', 'adpositions', 'pronouns', 
                   'TOs', 'determiners', 'conjunctions', 'long_word_freq', 'short_word_freq']
truthseeker_df = truthseeker_df.drop(columns=dropped_columns)

# Rename columns : 
truthseeker_df = truthseeker_df.rename(columns={
    'majority_target': 'truth_value',
    'ampersand': 'ampersands',
    'tweet': 'text',
    'favourites': 'like_count',
    'retweets': 'retweet_count',
    'exclamation': 'exclamations',
    'Max word length': 'max_word',
    'Min word length': 'min_word',
    'Average word length': 'avg_word'
})

# Inspecting the dataset revealed that 1 entry had an avg_word value of -1?
# Debug: print(truthseeker_df.groupby('truth_value')['avg_word'].describe())
truthseeker_df = truthseeker_df[truthseeker_df['avg_word'] > 0]

# Convert Truth/False statements to 1/0 :
# Original dataset: TRUE or FALSE statements only 
# Converting to 0 = False, 1 = True
truthseeker_df['truth_value'] = truthseeker_df['truth_value'].apply(lambda x: 1 if x == True else 0)
 
# Clean Text :
truthseeker_df['text'] = truthseeker_df['text'].apply(clean_text)

# Remove Empty Tweets :
truthseeker_df = truthseeker_df[truthseeker_df['text'] != '']
truthseeker_df = truthseeker_df.dropna(subset=['text'])

# Remove duplicate tweets : 
truthseeker_df = truthseeker_df.drop_duplicates(subset=['text'])

# Recalculating TruthSeeker's word count
stats = truthseeker_df['text'].apply(WordStats)
stats_df = pd.DataFrame([{
    'total_count': stat.total_count(),
} for stat in stats], index = truthseeker_df.index)
truthseeker_df['total_count'] = stats_df

# Standardizing data types :
truthseeker_df['like_count'] = truthseeker_df['like_count'].astype('int64')
truthseeker_df['retweet_count'] = truthseeker_df['retweet_count'].astype('int64')
truthseeker_df['hashtags'] = truthseeker_df['hashtags'].astype('int64')
truthseeker_df['followers_count'] = truthseeker_df['followers_count'].astype('int64')
truthseeker_df['mentions'] = truthseeker_df['mentions'].astype('int64')

'''
Merge the datasets
'''
# List the columns in the order you want
columns_order = [
    'text', 'truth_value', 'like_count', 'retweet_count', 'followers_count',
    'hashtags', 'total_count', 'max_word', 'min_word', 'avg_word',
    'dots', 'exclamations', 'questions', 'ampersands', 'mentions',
    'capitals', 'digits'
]

df = pd.concat([fibvid, truthseeker_df], axis=0, ignore_index=True)

# Reorder the columns
df = df[columns_order]

# MERGED_DATASET_PATH = SRC_DIR.parent / 'datasets-processed' / 'merged_dataset.csv'
# Debug: df.to_csv(MERGED_DATASET_PATH) 

'''
Continue processing data on the merged dataset
'''
df = df[df['total_count'] > 5]                               # Remove tweets with less than 5 words 
df['text'] = df['text'].apply(remove_numbers)                # Remove numbers from tweets e.g. 60, 420k
df['text'] = df['text'].apply(remove_punctuation)            # Remove punctuation
df['text'] = df['text'].str.strip()                          # Remove leading/trailing whitespace
df['text'] = df['text'].str.replace(r'\s+', ' ', regex=True) # Remove whitespaces in between
df['all_caps_words'] = df['text'].apply(count_all_caps)      # Track all cap words, via 'all_caps_words' column 
df['text'] = df['text'].str.lower()                          # Standardize tweets to lowercase

# Remove non-English tweets by keeping only those with alphabetical characters
df = df[df['text'].apply(is_alpha_only)]

# Tokenisation
df['tokenised'] = df['text'].apply(df_tokenize) # Creates a new 'tokenised' column, which stores the token arrays 

 # Remove tweets with no verbs
df = df[df['tokenised'].apply(tweet_with_verb)]

# Sentiment analysis
# (-1 = very negative, +1 = very positive)
sentiment_analyser = SentimentIntensityAnalyzer()
df['sentiment'] = df['text'].apply(lambda x: sentiment_analyser.polarity_scores(x)['compound'])

# Apply to lemmatised words to the 'tokenised' column
df['tokenised'] = df['tokenised'].apply(lemmatize_tokens)

# Reset index due to dropped rows
df = df.reset_index(drop=True)

df.to_csv(DATASET_PATH) 

# Bag-of-n-grams (n=1, n=2)
MIN_DF_UNIGRAM = 0.01
MIN_DF_BIGRAM = 0.001
tokens_list = df['tokenised']
# Use CountVectorizer with already tokenised input by rejoining the tokens
joined_tokens = [' '.join(tokens) for tokens in tokens_list]
vectorizer_1 = CountVectorizer(
    analyzer='word',
    ngram_range=(1,1),
    min_df=MIN_DF_UNIGRAM
)
vectorizer_2 = CountVectorizer(
    analyzer='word',
    ngram_range=(2,2),
    min_df=MIN_DF_BIGRAM
)
unigrams = vectorizer_1.fit_transform(joined_tokens)
bigrams = vectorizer_2.fit_transform(joined_tokens)
X = hstack([unigrams, bigrams])
features = vectorizer_1.get_feature_names_out().tolist() + vectorizer_2.get_feature_names_out().tolist()
ngrams = pd.DataFrame(X.toarray(), columns=features)

ngrams.to_csv(NGRAMS_PATH)

# Code for standardising numeric features for data analysis and modeling
# Raw data is kept in the processed dataset
'''
# Standardisation of numeric features
numeric_cols = [
    'like_count', 'retweet_count', 'followers_count',
    'hashtags', 'total_count', 'max_word', 'min_word', 'avg_word',
    'dots', 'exclamations', 'questions', 'ampersands', 'mentions',
    'capitals', 'digits', 'sentiment'
]

# Cleaning
df[numeric_cols] = df[numeric_cols].replace([float('inf'), float('-inf')], pd.NA)
df = df.dropna(subset=numeric_cols) 

# Standardising
df[numeric_cols] = StandardScaler().fit_transform(df[numeric_cols])
'''