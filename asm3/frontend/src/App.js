import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Box, Button, Drawer, List, ListItem, ListItemIcon,
  ListItemText, IconButton, Switch, Snackbar, Alert, CircularProgress, LinearProgress, Divider, Container
} from '@mui/material';
import { Menu as MenuIcon, Home as HomeIcon, Info as InfoIcon } from '@mui/icons-material';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

//importing other pages
import Homepage from './Homepage';
import Datasetpage from './Datasetpage';

//for images 
import image1 from './assets/images/image_1.png';
import image2 from './assets/images/image_2.png';
import image3 from './assets/images/image_3.jpg';

function App() {
  //Add State Hooks 
  const [drawerOpen, setOpenHomeDrawer] = useState(false); //Drawer for open/close
  const [darkMode, setHomeDarkMode] = useState(false); //Dark mode toggle
  const [snackbarOpen, setOpenHomeSnackbar] = useState(false); //Feedback snackbar
  const [loading, setHomeLoading] = useState(false); //Shows loading
  const location = useLocation(); //for transition between pages 

  //Styling
  //For Font
  const chartFont = { family: 'Newsreader, Baskerville, serif' }; //for font 
  //For colours 
  const rootStyles = getComputedStyle(document.documentElement);
  const mainBackgroundColor = rootStyles.getPropertyValue('--main-bg-color');
  const chartOrangeColor = rootStyles.getPropertyValue('--chart-orange-color');
  const chartTealColor = rootStyles.getPropertyValue('--chart-teal-color');
  const chartBlueColor = rootStyles.getPropertyValue('--chart-blue-color');
  const chartGoldColor = rootStyles.getPropertyValue('--chart-gold-color');

  //Drawer Toggle
  const HomeDrawerToggle = (open) => (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) return;
    setOpenHomeDrawer(open);
  };
  
  //Dark Mode Toggle 
  const HomeDarkModeToggle = () => {
    setHomeDarkMode(!darkMode); //Switches the theme
    setOpenHomeSnackbar(true); //Shows feedback via message
  };
  
  //Snackbar Closer Feature 
  const HomeSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') return;
    setOpenHomeSnackbar(false);
  };

  //Drawer Feature 
  const drawerContent = (
    <Box sx={{ width: 250, fontFamily: chartFont.family }} role="presentation" onClick={HomeDrawerToggle(false)} onKeyDown={HomeDrawerToggle(false)}>
      <List>
        <ListItem button component={Link} to="/">
          <ListItemIcon><HomeIcon /></ListItemIcon> 
          <ListItemText primary="Home" />
        </ListItem>
        <ListItem button component={Link} to="/dataset">
          <ListItemIcon><InfoIcon /></ListItemIcon>
          <ListItemText primary="Dataset" />
        </ListItem>
      </List>
      <Divider />
      <List>
        <ListItem>
          <ListItemText primary="Dark Mode" />
          <Switch checked={darkMode} onChange={HomeDarkModeToggle} />
        </ListItem>
      </List>
    </Box>
  );

  //Main Layout
  //Box below controls certain parts of layout - flexbot layout, components are vetically stacked + box size + Darkmode colours 
  return (
      <Box  
        sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          minHeight: '100vh',
          bgcolor: darkMode ? 'grey.900' : 'background.default',
          color: darkMode ? 'common.white' : 'common.black'
          }}> 

      {/*Header*/}
      <AppBar position="static"> {/*AppBar controls top navigation bar - static = stays on top, but scrolls w/ content*/}
        <Toolbar sx={{ flexDirection: 'column', alignItems: 'center', gap: 1, fontFamily: chartFont.family, color: mainBackgroundColor }}> {/*Container that lays out items horizontally*/}
          {/*Menu icon to open drawer*/}
          <IconButton 
          edge="start" 
          color="inherit" 
          aria-label="menu" 
          onClick={HomeDrawerToggle(true)}
          sx={{ alignSelf: 'flex-start' }} //moves Menu icon to far left 
          >
            <MenuIcon />
          </IconButton>    
          {/*Main Heading*/} 
          {/*Header's Heading - used h2 for bigger text*/}
          <Typography 
          variant="h2" 
          component="h1" 
          gutterBottom 
          sx={{
          fontFamily: chartFont.family, 
          fontWeight: 'bold',
          }}
          >
            Misinformation Detector
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3, fontFamily: chartFont.family, fontWeight: 'bold' }}> {/*Added another container that centers buttons horizontally + added spacing between buttons*/}
            <Button color="inherit" component={Link} to="/">Home</Button> {/*Button for Home page*/}
            <Button color="inherit" component={Link} to="/dataset">Dataset</Button> {/*Button for Dataset page*/}
          </Box>
        </Toolbar>
      </AppBar>

      {/*Drawer*/}
      <Drawer anchor="left" open={drawerOpen} onClose={HomeDrawerToggle(false)}>
        {drawerContent}
      </Drawer>

      {/*Main Content*/}
      {/*Included Animation when routing*/}
      <AnimatePresence exitBeforeEnter>
        <Routes location={location} key={location.pathname}>
          <Route
          path="/"
          element={
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6 }}
          >
          <Homepage darkMode={darkMode} loading={loading} setLoading={setHomeLoading} /> {/*Home page*/}
        </motion.div>
      }
    />
    <Route
      path="/dataset"
      element={
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.6 }}
        >
          <Datasetpage /> {/*Dataset page*/}
        </motion.div>
      }
    />
  </Routes>
</AnimatePresence>

      {/*Footer*/}
      <Box
        component="footer" //Indicates that this box will be a <footer> element
        sx={{
          bgcolor: darkMode ? 'grey.800' : 'grey.200', //Sets background colour for dark mode
          color: darkMode ? 'grey.100' : 'grey.800',
          py: 3, //top + bottom vertical padding 
          display: 'flex', //Used flexbox to arrange items vertically 
          justifyContent: 'space-between', //Positions items to the far left + right
          px: 4, //Adds horizontal spacing to both left and right sides 
          mt: 'auto', //if content too short, pushes footer to the bottom
          boxShadow: '0 -2px 5px rgba(0,0,0,0.1)', //Added subtle shadow
        }}
      >
        {/*Text on Left*/}
        <Typography 
        variant="body1" 
        sx={{ fontFamily: chartFont.family, color: chartTealColor }}>
          COS30049 - Computing Technology Innovation Project
        </Typography>
        
        {/*Text on Right*/}
        <Typography 
        variant="body1"
        sx={{ fontFamily: chartFont.family, color: chartTealColor }}
        >
          Session 06 Group 2
        </Typography>
      </Box>

      {/*Feedback via Snackbar*/}
        <Snackbar open={snackbarOpen} autoHideDuration={4000} onClose={HomeSnackbarClose}>
          <Alert onClose={HomeSnackbarClose} severity="success" sx={{ width: '100%', fontFamily: chartFont.family }}>
            {darkMode ? 'Dark mode enabled!' : 'Light mode enabled!'}
          </Alert>
        </Snackbar>
      </Box>
  );
}

export default App;

