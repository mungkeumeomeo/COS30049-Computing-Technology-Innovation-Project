import React, { useState } from 'react';
import { Container, Typography, Box, Button, CircularProgress } from '@mui/material';
import TweetForm from './TweetForm';

//Created an array for images
const photos = [
  {
    //image 1:
    photo_id: 1, //Id for images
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
  },
  {
    //image 3:
    photo_id: 3,
    photo_source: 'image3.png',
    photo_desc: 'Description 3', 
    photo_link: 'https://example.com'
  }
];

function Homepage() {

  const [loading, setLoading] = useState(false); //Added loading state for circular loading

  return (
    <Container component="main" sx={{ mt: 8, mb: 2, textAlign: 'center' }}> {/*text padding for main elements - included top + bottom spacing + centers text*/}
      
      {/*Main Header*/}
      <Typography variant="h2" component="h1" gutterBottom> {/*Added h2 variant for large text*/}
        Is it Misinformation?
      </Typography>

      {/*Main Section Images + Links to Articles*/}
      <Box
        sx={{
          display: 'flex', //Added flexbox for horizontal layout
          flexDirection: { xs: 'column', md: 'row' }, //Responsiveness - will stack vertically on mobile, will align in row on desktop
          alignItems: 'center', //Centers items 
          justifyContent: 'space-between', //Positions images to far left + right - Centers input form 
          mt: 6, //Adds top margin spacing 
          gap: 4, //Adds space between items
          flexWrap: 'wrap' //Wraps elements on very small screens
        }}
      >
        {/*Left Image*/}
        {/*Show Images*/}
        <Box sx={{ flex: '1 1 200px', textAlign: 'center' }}>
          <img
            src={photos[0].photo_source}
            alt={photos[0].photo_desc} //For accessibility, added alt text for accessibility
            style={{ width: '100%', maxWidth: 250, height: 'auto' }} //Added responsive sizing
          />

        {/*Show Images' Descriptions*/}
          <Typography sx={{ mt: 1 }}>
            {photos[0].photo_desc}
          </Typography>
        
        {/*Image's Link Button*/}
          <Button 
          href={photos[0].photo_link} 
          target="_blank" //Link will open in a new tab
          sx={{ mt: 1 }} //Added top margin
          >
            Read Article
          </Button>
        </Box>

        {/*Center Tweet Input Form*/}
        <Box sx={{ flex: '1.5 1 400px', textAlign: 'center' }}> {/*Keeps input form centered*/}
          <TweetForm /> {/*Inserts Tweet form for user input*/}
        </Box>

        {/*Right Image 1*/}
        {/*Show Images*/}
        <Box sx={{ flex: '1 1 200px', textAlign: 'center', ml: { md: 4 } }}> {/*Added left margin, so Image won't clash with chart*/}
          <img
            src={photos[1].photo_source}
            alt={photos[1].photo_desc} //For accessibility, added alt text for accessibility
            style={{ width: '100%', maxWidth: 250, height: 'auto' }} //Added responsive sizing
          />

        {/*Show Images' Descriptions*/}
          <Typography sx={{ mt: 1 }}>
            {photos[1].photo_desc}
          </Typography>

        {/*Image's Link Button*/}
          <Button 
          href={photos[1].photo_link} 
          target="_blank" //Link will open in a new tab
          sx={{ mt: 1 }} //Added top margin
          >
            Read Article
          </Button>

        {/*Right Image 2*/}
        {/*Show Images*/}
        <Box sx={{ mt: 4 }}> {/*Added space above image, so there's spacing between the two right images*/}
          <img
            src={photos[2].photo_source}
            alt={photos[2].photo_desc} //For accessibility, added alt text for accessibility
            style={{ width: '100%', maxWidth: 250, height: 'auto' }} //Added responsive sizing
          />

        {/*Show Images' Descriptions*/}
          <Typography sx={{ mt: 1 }}>
            {photos[2].photo_desc}
          </Typography>

        {/*Image's Link Button*/}
          <Button 
          href={photos[2].photo_link} 
          target="_blank" //Link will open in a new tab
          sx={{ mt: 1 }} //Added top margin
          >
            Read Article
          </Button>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}

export default Homepage;
