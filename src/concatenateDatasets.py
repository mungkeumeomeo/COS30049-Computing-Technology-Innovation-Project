import pandas as pd

fibdiv = pd.read_csv("datasets-processed/fibdiv_clean.csv")
truthseeker = pd.read_csv("datasets-processed/truthseeker_clean.csv")



# List the columns in the order you want
columns_order = [
    'text', 'truth_value', 'like_count', 'retweet_count', 'followers_count',
    'hashtags', 'total_count', 'max_word', 'min_word', 'avg_word',
    'dots', 'exclamations', 'questions', 'ampersands', 'mentions',
    'capitals', 'digits'
]

# Reorder the columns for both datasets
fibdiv = fibdiv[columns_order]
truthseeker = truthseeker[columns_order]

merged_df = pd.concat([fibdiv, truthseeker], axis=0, ignore_index=True)



merged_df.to_csv("merged_dataset.csv", index=False)
