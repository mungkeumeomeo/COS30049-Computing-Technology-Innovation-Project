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
        component="footer"
        sx={{
          bgcolor: 'background.paper',
          py: 3, //top + bottom vertical padding 
          textAlign: 'center', //centers the text 
          mt: 'auto', //if content too short, pushes footer to the bottom
        }}
      >
        <Container maxWidth="lg"> {/*sets max width, so content doesn't stretch too much*/}
          <Typography variant="body1">Test Footer !!!</Typography> {/*Footer heading*/}
          <Typography variant="body2" color="text.secondary"> {/*Copyright heading*/}
            {'Copyright © '}
            {new Date().getFullYear()}
            {'.'}
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}

export default App;


//TEST - DELETE : 

