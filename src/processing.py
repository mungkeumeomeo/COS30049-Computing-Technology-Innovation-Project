import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.preprocessing import StandardScaler
from utils import TweetStats, WordStats, clean_text, remove_punctuation
from textblob import TextBlob

'''
Cleaning the fibVID dataset
'''
# Read in fibVID's claim_propagation.csv and user_information.csv as DataFrames
FIBIVD_CLAIM_PROPAGATION_PATH = 'datasets-raw/fibVID/claim_propagation.csv'
FIBVID_USER_INFO_PATH = 'datasets-raw/fibVID/user_information.csv'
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
# Store csv path into variable 
TRUTHSEEKER_PATH = 'datasets-raw/truthseeker2023/truthseeker2023_features.csv'

# Load the dataset into pandas dataframe
truthseeker_df = pd.read_csv(TRUTHSEEKER_PATH)

# Drop unneccessary columns : 
dropped_columns = ['BinaryNumTarget', 'statement', 'friends_count', 'favourites_count', 
                   'statuses_count', 'listed_count', 'following', 'embeddings', 'BotScore', 
                   'BotScoreBinary', 'cred', 'normalize_influence', 'quotes', 'replies', 'Unnamed: 0', 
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

# Debug df = df.to_csv('../datasets-processed/merged_dataset.csv') 

'''
Continue processing data on the merged dataset
'''
# Remove punctuation
df['text'] = df['text'].apply(remove_punctuation)

'''
Sentiment analysis
'''
#(-1 = very negative, +1 = very positive)
df['sentiment'] = df['text'].apply(lambda x: TextBlob(x).sentiment.polarity)

'''
Standardisation of numeric features
'''

numeric_cols = [
    'like_count', 'retweet_count', 'followers_count',
    'hashtags', 'total_count', 'max_word', 'min_word', 'avg_word',
    'dots', 'exclamations', 'questions', 'ampersands', 'mentions',
    'capitals', 'digits', 'sentiment'
]

#Cleaning
df[numeric_cols] = df[numeric_cols].replace([float('inf'), float('-inf')], pd.NA)
df = df.dropna(subset=numeric_cols) 

#Standardising
df[numeric_cols] = StandardScaler().fit_transform(df[numeric_cols])

print(df.head(1).to_string())
