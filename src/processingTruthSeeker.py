#Convert csv dataset file into pandas DF :

import pandas as pd
import numpy as np
from utils import clean_text, remove_punctuation, TweetStats 

#Store csv path into variable 
TRUTHSEEKER_PATH = 'datasets-raw/truthseeker2023/truthseeker2023_features.csv'

#Load the dataset into pandas dataframe
truthseeker_df = pd.read_csv(TRUTHSEEKER_PATH)

#Drop unneccessary columns : 
dropped_columns = ['BinaryNumTarget', 'statement', 'friends_count', 'favourites_count', 'statuses_count', 'listed_count', 'following', 'embeddings', 'BotScore', 'BotScoreBinary', 'cred', 'normalize_influence', 'quotes', 'replies', 'URLs', 'unique_count', 'ORG_percentage', 'NORP_percentage', 'GPE_percentage', 'PERSON_percentage', 'MONEY_percentage', 'DATE_percentage', 'CARDINAL_percentage', 'PERCENT_percentage', 'ORDINAL_percentage', 'FAC_percentage', 'LAW_percentage', 'PRODUCT_percentage', 'EVENT_percentage', 'TIME_percentage', 'LOC_percentage', 'WORK_OF_ART_percentage', 'QUANTITY_percentage', 'LANGUAGE_percentage', 'Word count', 'present_verbs', 'past_verbs', 'adjectives', 'adverbs', 'adpositions', 'pronouns', 'TOs', 'determiners', 'conjunctions', 'long_word_freq', 'short_word_freq']
truthseeker_df = truthseeker_df.drop(columns=dropped_columns)

#Rename columns : 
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

#Convert Truth/False statements to 1/0 :
#Original dataset: TRUE or FALSE statements only 
#Converting to 0 = False, 1 = True
truthseeker_df['truth_value'] = truthseeker_df['truth_value'].apply(lambda x: 1 if x == 'TRUE' else 0)

#Clean Text :
truthseeker_df['text'] = truthseeker_df['text'].apply(clean_text)

#Remove Empty Tweets :
truthseeker_df = truthseeker_df[truthseeker_df['text'] != '']
truthseeker_df = truthseeker_df.dropna(subset=['text'])

#Remove punctuation :
truthseeker_df['text'] = truthseeker_df['text'].apply(remove_punctuation)

#Remove duplicate tweets : 
truthseeker_df = truthseeker_df.drop_duplicates(subset=['text'])

#Standardizing data types :
truthseeker_df['like_count'] = truthseeker_df['like_count'].astype('int64')
truthseeker_df['retweet_count'] = truthseeker_df['retweet_count'].astype('int64')
truthseeker_df['hashtags'] = truthseeker_df['hashtags'].astype('int64')
truthseeker_df['followers_count'] = truthseeker_df['followers_count'].astype('int64')
truthseeker_df['text'] = truthseeker_df['text'].astype(str)
truthseeker_df['total_count'] = truthseeker_df['total_count'].astype('int64')
truthseeker_df['max_word'] = truthseeker_df['max_word'].astype('int64')
truthseeker_df['min_word'] = truthseeker_df['min_word'].astype('int64')
truthseeker_df['avg_word'] = truthseeker_df['avg_word'].astype('float64')
truthseeker_df['dots'] = truthseeker_df['dots'].astype('int64')
truthseeker_df['exclamations'] = truthseeker_df['exclamations'].astype('int64')
truthseeker_df['questions'] = truthseeker_df['questions'].astype('int64')
truthseeker_df['ampersands'] = truthseeker_df['ampersands'].astype('int64')
truthseeker_df['capitals'] = truthseeker_df['capitals'].astype('int64')
truthseeker_df['digits'] = truthseeker_df['digits'].astype('int64')
truthseeker_df['mentions'] = truthseeker_df['mentions'].astype('int64')


#Text features :
stats = truthseeker_df['text'].apply(TweetStats)
print(stats.shape)
stats_truthseeker_df = pd.DataFrame([{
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

} for stat in stats], index = truthseeker_df.index)
truthseeker_df = pd.concat([truthseeker_df, stats_truthseeker_df], axis=1)

# Save final dataframe to CSV
truthseeker_df.to_csv("truthseeker_clean.csv", index=False)
