import pandas as pd
import numpy as np
from utils import TweetStats, clean_text, remove_punctuation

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

# Clean text
fibvid['text'] = fibvid['text'].apply(clean_text)

# Remove empty tweets
fibvid = fibvid[fibvid['text'] != '']

# Add text features
stats = fibvid['text'].apply(TweetStats)
print(stats.shape)
stats_df = pd.DataFrame([{
    'total_count': stat.total_count,
    'max_word': stat.max_word,
    'min_word': stat.min_word,
    'avg_word': stat.avg_word,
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

# Remove punctuation
fibvid['text'] = fibvid['text'].apply(remove_punctuation)

fibdiv = fibvid.to_csv('fibdiv_clean.csv')