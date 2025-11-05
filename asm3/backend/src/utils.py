import pickle
import re
import html
import string
import nltk
import math
import logging
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer
from collections import Counter

nltk.download('punkt_tab')   # For Tokenisation
nltk.download('stopwords')   # For removing stopwords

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

# Creates a set and stores common english stop words in it 
STOP_WORDS = set(stopwords.words('english')) 

# Initialise the lemmatiser
LEMMATIZER = WordNetLemmatizer()

def load_pickle(path: str):
    try:
        with open(path, 'rb') as file:
            obj = pickle.load(file)
        return obj
    except FileNotFoundError:
        print(f"Error: The file '{path}' does not exist.")
    except pickle.UnpicklingError:
        print(f"Error: The file '{path}' is not a valid pickle file or is corrupted.")
    except Exception as e:
        print(f"Unexpected error while loading pickle: {e}")
        
    return None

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

def tokenize(text: str) -> list[str]:
    if not isinstance(text, str):
            raise TypeError 
    tokens = word_tokenize(text) #split tweets into tokens 
    clean_tokens = [
        t for t in tokens if t not in STOP_WORDS  # Removes stopwords
    ]
    return clean_tokens # Only keep words that are not stop words

def lemmatize(tokens): # Lemmatise a tokenised tweet    
    lemmatized = [LEMMATIZER.lemmatize(word) for word in tokens]
    return lemmatized

def export(model, path):
    with open(path, 'wb') as file:
        pickle.dump(model, file)

def setup_logger():
    logging.basicConfig(level=logging.INFO)
    logger = logging.getLogger(__name__)
    return logger