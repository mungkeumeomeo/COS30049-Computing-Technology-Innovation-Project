import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import Homepage from './Homepage';
import Datasetpage from './Datasetpage';

function App() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}> {/*controls certain parts of layout - flexbot layout, components are vetically stacked + box size*/} 
      {/*Header*/}
      <AppBar position="static"  sx={{ bgcolor: 'primary.main', py: 2 }}> {/*AppBar controls top navigation bar - static = stays on top, but scrolls w/ content*/}
        <Toolbar sx={{ flexDirection: 'column', alignItems: 'center', gap: 1 }}> {/*Container that lays out items horizontally*/}
          <Typography variant="h4" component="h1" gutterBottom> {/*Header's Heading - used h4 for bigger text*/}
            Misinformation Detector
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}> {/*Added another container that centers buttons horizontally + added spacing between buttons*/}
            <Button color="inherit" component={Link} to="/">Home</Button> {/*Button for Home page*/}
            <Button color="inherit" component={Link} to="/dataset">Dataset</Button> {/*Button for Dataset page*/}
          </Box>
        </Toolbar>
      </AppBar>

      {/*Main Content*/}
      <Box sx={{ flex: 1 }}> {/*Box will grow to fill remaining space between footer + header*/}
        <Routes>
          <Route path="/" element={<Homepage />} /> {/*Home page*/}
          <Route path="/dataset" element={<Datasetpage />} /> {/*Dataset page*/}
        </Routes>
      </Box>

      {/*Footer*/}
      <Box
        component="footer" //Indicates that this box will be a <footer> element
        sx={{
          bgcolor: 'background.paper', //Sets the background color to the theme’s paper color
          py: 3, //top + bottom vertical padding 
          display: 'flex', //Used flexbox to arrange items vertically 
          justifyContent: 'space-between', //Positions items to the far left + right
          px: 4, //Adds horizontal spacing to both left and right sides 
          mt: 'auto', //if content too short, pushes footer to the bottom
        }}
      >
        {/*Text on Left*/}
        <Typography variant="body1">
          COS30049 - Computing Technology Innovation Project
        </Typography>
        
        {/*Text on Right*/}
        <Typography variant="body1">
          Session 06 Group 2
        </Typography>
      </Box>
    </Box>
  );
}

export default App;
