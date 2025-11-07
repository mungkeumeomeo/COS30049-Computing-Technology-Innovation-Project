import React from 'react';
import { Container, Typography, Box, Grid, Button } from '@mui/material';
import TweetForm from './TweetForm';

//Created an array for images
const photos = [
  {
    //image 1:
    photo_id: 1, //ID for images
    photo_source: 'image1.png', //source path
    photo_desc: 'Description 1', //Text description for image
    photo_link: 'https://example.com'
  },
  {
    //image 2:
    photo_id: 2,
    photo_source: 'image2.png',
    photo_desc: 'Description 2', 
    photo_link: 'https://example.com'
  }
];

function Homepage() {
  return (
    <Container component="main" sx={{ mt: 8, mb: 2, textAlign: 'center' }}> {/*text padding for main elements - included top + bottom spacing + centers text*/}
      {/*Main Header*/}
      <Typography variant="h2" component="h1" gutterBottom> {/*Added h2 variant for large text*/}
        Is it Misinformation?
      </Typography>

      {/*Tweet Input Form*/}
      <Box sx={{ my: 4 }}> {/*my = 4 creates vertical spacing around Tweet Form*/} 
        <TweetForm /> {/*Inserts Tweet form for user input*/} 
      </Box>

      {/*Main Section Images + Links to Articles*/}
      <Grid container spacing={4} justifyContent="center"> {/*Created a responsive grid container*/} 
        {/*Following line of code loops over every photo in the array*/}
        {photos.map((img) => ( 
        <Grid 
          item 
          key={img.photo_id} //Unique key because React requires it for rendering lists
          xs={12} //Added full width for very small screens - e.g. mobiles
          sm={5}  //Added 5 columns width for small screens - e.g. tablets
          md={4} //Added 4 columns width for medium screens - e.g. desktops
          sx={{ textAlign: 'center' }} //Centers content inside the grid
        >

        {/*Show images*/}
        <img 
          src={img.photo_source} 
          alt={img.photo_desc} //For accessibility, added alt text for accessibility
          style={{ width: '100%', maxWidth: 300, height: 'auto' }} //Added responsive sizing
        />

        {/*Show Images' Descriptions*/}
        <Typography sx={{ mt: 1 }}>
          {img.photo_desc} 
        </Typography>
        
        {/*Image's Link Button*/}
        <Button 
        href={img.photo_link}  
        target="_blank" //Link will open in a new tab
        sx={{ mt: 2 }} //Added top margin
        >
          Read Article
        </Button>
      </Grid>
      ))}
    </Grid>
  </Container>
  ); 
}

export default Homepage;
