import React from 'react';
import { Container, Typography } from '@mui/material';
import { DataSourcesGraph, ClassCountsGraph, MetadataGraph, NgramsGraph } from './TweetForm';

function Datasetpage() {
  return (
    <Container component="main" sx={{ mt: 8, mb: 2, flex: 1 }}> {/*text padding for main elements - included top + bottom spacing*/}
      <Typography variant="h4" component="h1" gutterBottom> {/*title - used h4 instead of h1 for smaller heading*/} 
        Dataset Page
      </Typography>
      
      {/*Charts*/}
      <div className="dataset-graphs">
        <DataSourcesGraph />
        <ClassCountsGraph />
        <MetadataGraph />
        <NgramsGraph />
      </div>
    </Container>
    );
  }

export default Datasetpage;