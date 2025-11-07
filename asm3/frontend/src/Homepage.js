import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import TweetForm from './TweetForm';

function Homepage() {
  return (
    <Container component="main" sx={{ mt: 8, mb: 2, flex: 1 }}> {/*text padding for main elements - included top + bottom spacing*/}
      <Typography variant="h2" component="h1" gutterBottom> {/*main title*/} 
        Home Page
      </Typography>
      <Typography variant="h5" component="h2" gutterBottom> {/*text description that goes under main title*/}
        Project introduction/overview
      </Typography>
      <Box sx={{ mt: 2 }}> {/*creates a top margin before the next content*/} 
        <TweetForm /> {/*Inserts Tweet form for user input*/} 
      </Box>
    </Container>
  ); 
}

export default Homepage;
