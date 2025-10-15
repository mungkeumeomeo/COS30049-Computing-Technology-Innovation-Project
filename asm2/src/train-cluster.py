import sys
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.cluster import DBSCAN
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from pathlib import Path

# Path setup
SCRIPT_DIR = Path(__file__).resolve().parent
DATASET_PATH = SCRIPT_DIR.parent / 'datasets-processed' / 'dataset.csv'
NGRAM_PATH = SCRIPT_DIR.parent / 'datasets-processed' / 'ngrams.csv'

try:
    df = pd.read_csv(DATASET_PATH, index_col=0)
    ngrams = pd.read_csv(NGRAM_PATH, index_col=0)
except FileNotFoundError:
    print('One or more datasets not found. Have you run processing.py?')
    sys.exit(1)

# Select top ngrams
TOP_N = 10
top_ngrams = ngrams.sum(axis=0).sort_values(ascending=False).head(TOP_N).index
ngrams_top = ngrams[top_ngrams]

features = ngrams_top

# Standardize features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(features)

'''
DBSCAN Clustering
'''
dbscan = DBSCAN(eps=0.5, min_samples=5)
labels = dbscan.fit_predict(X_scaled)
df['dbscan_cluster'] = labels

'''
PCA for visualization
'''
pca = PCA(n_components=2)
X_pca = pca.fit_transform(X_scaled)

# Loadings for interpretation
loadings = pd.DataFrame(
    pca.components_.T,
    columns=['PC1', 'PC2'],
    index=features.columns
)
print("Top 10 features for PC1:")
print(loadings.sort_values('PC1', ascending=False).head(10))
print("\nTop 10 features for PC2:")
print(loadings.sort_values('PC2', ascending=False).head(10))

plt.figure(figsize=(10,6))
plt.scatter(X_pca[:,0], X_pca[:,1], c=labels, cmap='viridis', alpha=0.6)
plt.title("DBSCAN Clustering with Top Ngrams (2D PCA projection)")
plt.xlabel("PC1")
plt.ylabel("PC2")
plt.show()