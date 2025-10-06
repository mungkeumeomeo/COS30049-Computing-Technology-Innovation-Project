import pandas as pd
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.svm import LinearSVC
from sklearn.metrics import classification_report
from sklearn.metrics import confusion_matrix
import seaborn as sns
import matplotlib.pyplot as plt
from processing import ngrams  

# Path to the directory of the current script (src folder)
SCRIPT_DIR = Path(__file__).resolve().parent
# Path to the processed dataset
DATASET_PATH = SCRIPT_DIR.parent / 'datasets-processed' / 'dataset.csv'

df = pd.read_csv(DATASET_PATH, index_col=0)

# Read in ngrams :
DATASET_PATH_NGRAM = SCRIPT_DIR.parent / 'datasets-processed' / 'ngrams.csv' 
ngrams = pd.read_csv(DATASET_PATH_NGRAM, index_col=0)

# Test Data : 
# Creating features and label to be predicted 
df_numerical_features = ['like_count', 'retweet_count', 'followers_count', 'digits', 'mentions', 'hashtags', 'total_count', 'max_word', 'min_word', 'avg_word', 'dots', 'exclamations', 'questions', 'ampersands', 'capitals', 'mentions']
df_features = df[df_numerical_features]  

df_all_features = pd.concat([df_features, ngrams], axis=1)
df_label = df['truth_value']  

# Splitting dataset to create test and training sets
features_train, features_test, label_train, label_test = train_test_split(df_all_features, df_label, test_size=0.2, random_state=42) # 80% of data is used for training, 20% is used for testing

# Support Vector Machine (SVM) : 
# Creating SVM model 
df_svm_model = LinearSVC()

# Training SVM model via training set
df_svm_model.fit(features_train, label_train)

# SVM model makes predictions via test set
label_pred = df_svm_model.predict(features_test)

# Classification Report :
print(classification_report(label_test, label_pred)) 

# Confusion Matrix :
df_confusion_matrix = confusion_matrix(label_test, label_pred) # Comparing correct true/false values vs predicted true/false values
plt.figure(figsize=(6,4))

# Create heatmap
sns.heatmap(df_confusion_matrix, annot=True, fmt='d', cmap='Reds', xticklabels=[0,1], yticklabels=[0,1])
plt.title('Confusion Matrix Heatmap')
plt.xlabel('Predicted Value')
plt.ylabel('Correct Value')
plt.show()


