import React from 'react';
import './App.css';
import Home from './Home.js';
import Dataset from './Dataset.js';

// Error boundary to display fallback UI incase of an error
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.log(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <h1 className="error-msg">Something went wrong.</h1>;
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <Dataset/>
    </ErrorBoundary>
  )
}