import React, { useState } from 'react';
import { Container, Typography, Box, Button, CircularProgress } from '@mui/material';
import TweetForm from './TweetForm';
import { motion } from 'framer-motion';

//importing images 
import image1 from './assets/images/image_1.png';
import image2 from './assets/images/image_2.png';
import image3 from './assets/images/image_3.jpg';

//Created an array for images
const photos = [
  {
    //image 1:
    photo_id: 1, //Id for images
    photo_source: image1, //source path
    photo_desc: 'The detection of misinformation is a pressing cybersecurity challenge in the digital era. Misinformation detection poses several challenges, including the vast volume and velocity of social media data, and detecting falsehoods that have been dispersed in true statements. The best solution to automatically detecting this sort of misinformation is through pattern recognising algorithms.', //Text description for image
    photo_link: 'https://www.acma.gov.au/online-disinformation-and-misinformation'
  },
  {
    //image 2:
    photo_id: 2,
    photo_source: image2,
    photo_desc: '“Social media-based misinformation is a complex problem with many consequences for public health.”', 
    photo_link: 'https://www.who.int/news-room/questions-and-answers/item/disinformation-and-public-health'
  },
  {
    //image 3:
    photo_id: 3,
    photo_source: image3,
    photo_desc: '"Fake news stories are 70% more likely to be shared than true stories on Twitter"', 
    photo_link: 'https://worldmetrics.org/misinformation-statistics/'
  }
];

function Homepage({ darkMode }) {

  const [loading, setLoading] = useState(false); //Added loading state for circular loading
  const chartFont = { family: 'Newsreader, Baskerville, serif' }; //for font 
  //For colours 
  const rootStyles = getComputedStyle(document.documentElement);
  const mainBackgroundColor = rootStyles.getPropertyValue('--main-bg-color');
  const chartOrangeColor = rootStyles.getPropertyValue('--chart-orange-color');
  const chartTealColor = rootStyles.getPropertyValue('--chart-teal-color');
  const chartBlueColor = rootStyles.getPropertyValue('--chart-blue-color');
  const chartGoldColor = rootStyles.getPropertyValue('--chart-gold-color');
  //dark mode 
  const darkBackgroundColor = '#121212'; // dark mode background

  return (
    //Font + Background Styling 
    <Box sx={{ 
      fontFamily: chartFont.family, //Font type
      bgcolor: darkMode ? darkBackgroundColor : mainBackgroundColor, // Page background + Dark mode integrated
      minHeight: '100vh', //Full viewport height
      py: 4       
    }}>

    <Container component="main" sx={{ mt: 8, mb: 2, textAlign: 'center' }}> {/*text padding for main elements - included top + bottom spacing + centers text*/}
      
      {/*Main Header*/}
      {/*Added h2 variant for large text*/}
      {/*Animated Menu*/}
      <motion.div
      initial={{ opacity: 0, y: -50 }} //Menu will start transparent and be positioned slightly higher
      animate={{ opacity: 1, y: 0 }}   //Menu will move down and fade in 
      transition={{ duration: 1 }}     //Duration of animation
      >
        <Typography 
          variant="h2" 
          component="h1" 
          gutterBottom 
          sx={{
            fontFamily: chartFont.family, 
            fontWeight: 'bold'
          }}
          >
            Is it Misinformation?
            </Typography>
            </motion.div>


      {/*Main Section Images + Links to Articles*/}
      <Box
        sx={{
          display: 'flex', //Added flexbox for horizontal layout
          flexDirection: { xs: 'column', md: 'row' }, //Responsiveness - will stack vertically on mobile, will align in row on desktop
          alignItems: 'center', //Centers items 
          justifyContent: 'space-between', //Positions images to far left + right - Centers input form 
          mt: 6, //Adds top margin spacing 
          gap: 4, //Adds space between items
          flexWrap: 'wrap', //Wraps elements on very small screens
          fontFamily: chartFont.family, 
          color: chartTealColor 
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
          <Typography sx={{ mt: 1, fontFamily: chartFont.family,}}>
            {photos[0].photo_desc}
          </Typography>
        
        {/*Image's Link Button*/}
          <Button 
          href={photos[0].photo_link} 
          target="_blank" //Link will open in a new tab
          sx={{ mt: 1, fontFamily: chartFont.family, backgroundColor: chartGoldColor, color: 'white'}} //Added top margin
          >
            Read Article
          </Button>
        </Box>

        {/*Center Tweet Input Form*/}
        <Box sx={{ flex: '1.5 1 400px', textAlign: 'center', alignSelf: 'flex-start' }}> {/*Keeps input form centered*/}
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
          <Typography sx={{ mt: 1, fontFamily: chartFont.family,}}>
            {photos[1].photo_desc}
          </Typography>

        {/*Image's Link Button*/}
          <Button 
          href={photos[1].photo_link} 
          target="_blank" //Link will open in a new tab
          sx={{ mt: 1, fontFamily: chartFont.family, backgroundColor: chartGoldColor, color: 'white' }} //Added top margin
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
          <Typography sx={{ mt: 1, fontFamily: chartFont.family,}}>
            {photos[2].photo_desc}
          </Typography>

        {/*Image's Link Button*/}
          <Button 
          href={photos[2].photo_link} 
          target="_blank" //Link will open in a new tab
          sx={{ mt: 1, fontFamily: chartFont.family, backgroundColor: chartGoldColor, color: 'white' }} //Added top margin
          >
            Read Article
          </Button>
          </Box>
        </Box>
      </Box>
    </Container>
    </Box>
  );
}

export default Homepage;

