import React from 'react';
import { Container, Typography } from '@mui/material';

function Datasetpage() {
  return (
    <Container component="main" sx={{ mt: 8, mb: 2, flex: 1 }}> {/*text padding for main elements - included top + bottom spacing*/}
      <Typography variant="h4" component="h1" gutterBottom> {/*title - used h4 instead of h1 for smaller heading*/} 
        Dataset Page
      </Typography>
    </Container>
  );
}

export default Datasetpage;
