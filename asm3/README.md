# Overview
This project is a web application with a React frontend and FastAPI backend, integrating an eXtreme Gradient Boosting Classifer for misinformation detection in social media content.

# Getting Started

Before running the commands, ensure your working directory is set to the root folder of the project, the one that contains the main subfolders `frontend/` and `backend/`.

## Backend

### Setting up the virtual environment
```
conda create --name .venv python=3.9 -y
conda activate .venv
```

### Dependencies
```
pip install -r backend/requirements.txt
```

### Running the FastAPI server
```
python backend/src/main.py
```
This will start the backend FastAPI server on your local machine at port 8000.

## Frontend

### Dependencies
In another terminal window, in the same working directory that is the project root folder, run these commands to install frontend dependencies:
```
cd frontend
npm install
```

### Running the React development server
```
npm start
```
This will start the frontend server on your local machine at port 3000.

Visit [http://localhost:3000](http://localhost:3000) to view the running web application.