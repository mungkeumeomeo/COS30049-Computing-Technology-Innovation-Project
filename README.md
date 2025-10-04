## Getting Started

Before running the commands, ensure your terminal’s current working directory is `assign2` where your project files are located.

### Setting up the virtual environment
```
conda create --name .venv python=3.9 -y
conda activate .venv
```

### Dependencies
```
pip install -r requirements.txt
```

### Executing program
The final processed datasets `dataset.csv`, `ngrams.csv`, and `bigrams.csv` should already be avaialble in the `datasets-processed` folder. If needed, you can regenerate these files by running
the `processing.py` script with the following command:

#### Data processing
```
python src/processing.py
```

#### Data analysis
To view visualisations for the datasets, run the `analysis.py` script with the following command
```
python src/analysis.py
```

#### Model training
Different machine learning algorithms are grouped across different Python scripts, identified by
a `train-` prefix in the script's name. 
To train a DBSCAN clustering model using the top N n-grams (by absolute difference in counts between class labels) and visualise the results, run the `train-cluster.py` script with the following command:
```
python src/train-cluster.py
```
To train the Logistic Regression models, run the `train-lr.py` script with the following command:
```
python src/train-lr.py
```
To train Gradient Boosting, Histogram-Based Gradient Boosting, and eXtreme Gradient Boosting models, run the `train-gb.py` script with the following command:
```
python src/train-gb.py
```
To train the Multinomial Naive Bayes model, run the `train-nb.py` script with the following command:
```
python src/train-nb.py
```