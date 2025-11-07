import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import Homepage from './Homepage';
import Datasetpage from './Datasetpage';

function App() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}> {/*controls certain parts of layout - flexbot layout, components are vetically stacked + box size*/} 
      {/*Header*/}
      <AppBar position="static"> {/*AppBar controls top navigation bar - static = stays on top, but scrolls w/ content*/}
        <Toolbar> {/*Container that lays out items horizontally*/}
          <Typography variant="h6" sx={{ flexGrow: 1 }}> {/*Header's Heading - buttons are on the right side*/}
            My MUI App
          </Typography>
          <Button color="inherit" component={Link} to="/">Home</Button> {/*Button for Home page*/}
          <Button color="inherit" component={Link} to="/dataset">Dataset</Button> {/*Button for Dataset page*/}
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
          <Typography variant="body1">Test Footer</Typography> {/*Footer heading*/}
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
