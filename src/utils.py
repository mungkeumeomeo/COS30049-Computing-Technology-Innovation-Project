import re
import string
import html
import math
import nltk
import pickle
import seaborn as sns
import matplotlib.pyplot as plt
from collections import Counter
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer
from nltk import pos_tag
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, classification_report

nltk.download('punkt_tab')   # For Tokenisation
nltk.download('stopwords')   # For removing stopwords
nltk.download('wordnet')    # For Lemmatisation
nltk.download('omw-1.4')     # Helps improves lemmatisation
nltk.download('averaged_perceptron_tagger_eng') # For removing tweets without verbs

URL_RE = re.compile(r'https?://\S+|www\.\S+')         # URLs
HTML_ENTITY_RE = re.compile(r'&\w+;')                 # HTML encodings
CONTROL_RE = re.compile(r'[\n\r\t\b\f\v\a\x1b\x00]')  # Punctuation
UNICODE_QUOTES_RE = re.compile(r'[‘’“”]')             # Unicode left and right quotation marks
EMOJI_RE = re.compile(
    "["
    "\U0001F1E0-\U0001F1FF"  # flags (iOS)
    "\U0001F300-\U0001F5FF"  # symbols & pictographs
    "\U0001F600-\U0001F64F"  # emoticons
    "\U0001F680-\U0001F6FF"  # transport & map symbols
    "\U0001F700-\U0001F77F"  # alchemical symbols
    "\U0001F780-\U0001F7FF"  # Geometric Shapes Extended
    "\U0001F800-\U0001F8FF"  # Supplemental Arrows-C
    "\U0001F900-\U0001F9FF"  # Supplemental Symbols and Pictographs
    "\U0001FA00-\U0001FA6F"  # Chess Symbols
    "\U0001FA70-\U0001FAFF"  # Symbols and Pictographs Extended-A
    "\U00002702-\U000027B0"  # Dingbats
    "\U000024C2-\U0001F251" 
    "]+"
)
NUMBER_RE = re.compile(r'\b\d+[\w.]*\b') # Numerical strings e.g. 42, 420K, 67mil
MENTION_RE = re.compile(r'@\w+')         # Twitter mentions
HASHTAG_RE = re.compile(r'#\S+')         # Hashtags
ALPHA_RE = re.compile(r'^[a-z\s]+$')     # Lowercase alphabetical characters

STOP_WORDS = set(stopwords.words('english')) # Creates a set and stores common english stop words in it 

# Lemmatisation
LEMMATIZER = WordNetLemmatizer() # Initialize the lemmatizer

class TweetStats:
    def __init__(self, text: str):
        if text is None or not isinstance(text, str):
            raise TypeError 
        # Count certain characters from text
        chars = ['.', '!', '?', '&', '@', '#']
        char_counts = Counter(c for c in text if c in chars)
        self.dots, self.exclamations, self.questions, self.ampersands, self.mentions, self.hashtags = (
            [char_counts.get(c, 0) for c in chars]
        )
        self.capitals = len(re.findall('[A-Z]', text))
        self.digits = len(re.findall('[0-9]', text))

class WordStats:
    def __init__(self, text: str):
        # Remove all numbers
        words_only = NUMBER_RE.sub(' ', text)
        # Remove all mentions
        words_only = MENTION_RE.sub(' ', words_only)
        # Remove all hashtags
        words_only = HASHTAG_RE.sub(' ', words_only)
        self.__words = words_only.split() 
        self.__max_word = self.__min_word = self.__avg_word = -1
        
    def total_count(self):
        return len(self.__words)
    
    def max_word(self):
        if self.__max_word == -1:
            self.max_min_avg()
        return self.__max_word
    
    def min_word(self):
        if self.__max_word == -1:
            self.max_min_avg()
        return self.__min_word
    
    def avg_word(self):
        if self.__max_word == -1:
            self.max_min_avg()
        return self.__avg_word
    
    def max_min_avg(self):
        total_length = 0
        max_word = 0
        min_word = math.inf
        for word in self.__words:
            l = len(word)
            total_length += l
            if l > max_word: max_word = l
            if l < min_word: min_word = l
        avg_word = total_length / len(self.__words) if self.__words else 0
        self.__max_word, self.__min_word, self.__avg_word = max_word, min_word, avg_word


def clean_text(text: str) -> str:
    if not isinstance(text, str):
        raise TypeError
    text = html.unescape(text)  # Convert HTML-encoded entities to their actual characters
    text = URL_RE.sub(' ', text)
    text = HTML_ENTITY_RE.sub(' ', text)
    text = CONTROL_RE.sub(' ', text)
    text = UNICODE_QUOTES_RE.sub('', text)
    text = EMOJI_RE.sub(' ', text)
    text = MENTION_RE.sub(' ', text)
    text = HASHTAG_RE.sub(' ', text)
    return text

def remove_punctuation(text: str) -> str:
    if not isinstance(text, str):
        raise TypeError
    text = text.translate(str.maketrans('', '', string.punctuation))
    return text

def remove_numbers(text: str) -> str:
    if not isinstance(text, str):
        raise TypeError
    text = NUMBER_RE.sub('', text)
    return text

def count_all_caps(text: str) -> int:
    if not isinstance(text, str):
        raise TypeError
    return len(re.findall(r'\b[A-Z]+\b', text))

def is_alpha_only(text: str) -> bool:
    if not isinstance(text, str):
        raise TypeError
    return bool(ALPHA_RE.fullmatch(text))

def df_tokenize(text: str) -> list[str]:
    if not isinstance(text, str):
            raise TypeError 
    tokens = word_tokenize(text) #split tweets into tokens 
    clean_tokens = [
        t for t in tokens if t not in STOP_WORDS  # Removes stopwords
    ]
    return clean_tokens # Only keep words that are not stop words

def tweet_with_verb(tokens: list[str]) -> bool: 
    for token in tokens:
        tag = pos_tag([token])[0][1]
        if tag.startswith('V'): return True
    return False

def lemmatize_tokens(tokens): # Lemmatise a tokenised tweet    
    lemmatized = [LEMMATIZER.lemmatize(word) for word in tokens]
    return lemmatized

def evaluate(y_test: list, y_pred:list) -> None:
    # Create heatmap
    # Comparing correct true/false values vs predicted true/false values
    df_confusion_matrix = confusion_matrix(y_test, y_pred)
    plt.figure(figsize=(6,4))

    sns.heatmap(df_confusion_matrix, annot=True, fmt='d', cmap='Reds', xticklabels=[0,1], yticklabels=[0,1])
    plt.title('Confusion Matrix Heatmap')
    plt.xlabel('Predicted Value')
    plt.ylabel('Correct Value')
    plt.show()

    print(f"Accuracy: {accuracy_score(y_test, y_pred):.2f}")
    print(f"Precision: {precision_score(y_test, y_pred):.2f}")
    print(f"Recall: {recall_score(y_test, y_pred):.2f}")
    print(f"F1-Score: {f1_score(y_test, y_pred):.2f}")
    print("\nConfusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))

def export(model, path):
    with open(path, 'wb') as file:
        pickle.dump(model, file)