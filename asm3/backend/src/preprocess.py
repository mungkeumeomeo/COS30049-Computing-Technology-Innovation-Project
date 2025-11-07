import pandas as pd
import json
import numpy as np
from pathlib import Path

SRC_DIR = Path(__file__).resolve().parent
DATASETS_PATH = SRC_DIR.parent / 'datasets'  

DATASET_PATH = DATASETS_PATH / 'dataset.csv'
NGRAMS_PATH = DATASETS_PATH / 'ngrams.csv'
BIGRAMS_PATH = DATASETS_PATH / 'bigrams.csv'

METADATA_PATH = DATASETS_PATH / 'metadata.csv'

# Get export paths for the top ngrams and bigrams
# e.g. Top most discriminative n-grams: 'disc-ngrams.csv'
# e.g. Top most common bigrams: 'common-bigrams.csv'
def get_export_path(type: str, metric: str) -> str:
    return DATASETS_PATH / f'{type}-{metric}.json'

def main():
    df = pd.read_csv(DATASET_PATH, index_col=0)
    ngrams = pd.read_csv(NGRAMS_PATH, index_col=0)
    bigrams = pd.read_csv(BIGRAMS_PATH, index_col=0)
    
    for type in ['ngrams', 'bigrams']:
        # Combine n-grams with truth labels
        ngrams_df = pd.concat([ngrams if type == 'ngrams' else bigrams, df['truth_value']], axis=1)        
        label_counts = ngrams_df['truth_value'].value_counts()  # Count instances per label
        label_groups = ngrams_df.groupby('truth_value').sum()   # Group by label and sum n-gram frequencies
        label_groups_normalised = label_groups.div(label_counts, axis=0)  # Normalise frequencies per class
        label_groups_normalised.loc['diff'] = label_groups_normalised.loc[1] - label_groups_normalised.loc[0]  # Difference between classes

        # Get top N n-grams by frequency
        label_groups.loc['freq'] = label_groups.loc[0] + label_groups.loc[1]
        top_common_indices = label_groups.loc['freq'].sort_values(ascending=False).index
        common_ngrams = {
            ngram: {
                '0_freq': int(label_groups.loc[0, ngram]),
                '1_freq': int(label_groups.loc[1, ngram]),
                '0_percent': float(label_groups_normalised.loc[0, ngram]),
                '1_percent': float(label_groups_normalised.loc[1, ngram])
            }
            for ngram in top_common_indices
        }
        with open(get_export_path(type, 'common'), 'w') as f:
            json.dump(common_ngrams, f, indent=2)

        # Get top N n-grams by absolute difference between classes
        top_disc_indices = label_groups_normalised.loc['diff'].abs().sort_values(ascending=False).index
        disc_ngrams = {
            ngram: {
                '0_freq': int(label_groups.loc[0, ngram]),
                '1_freq': int(label_groups.loc[1, ngram]),
                '0_percent': float(label_groups_normalised.loc[0, ngram]),
                '1_percent': float(label_groups_normalised.loc[1, ngram])
            }
            for ngram in top_disc_indices
        }
        with open(get_export_path(type, 'disc'), 'w') as f:
            json.dump(disc_ngrams, f, indent=2)

    # Get log-transformed metadata
    metadata = ['like_count', 'retweet_count', 'followers_count']
    for m in metadata:
        df[m] = df[m].apply(np.log1p)
    df = df[metadata]
    df.to_csv(METADATA_PATH)

if __name__ == "__main__":
    main()