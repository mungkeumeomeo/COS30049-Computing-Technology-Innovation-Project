import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Box, Button, Drawer, List, ListItem, ListItemIcon,
  ListItemText, IconButton } from '@mui/material';
import { Menu as MenuIcon, Home as HomeIcon, Info as InfoIcon } from '@mui/icons-material';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { mainBackgroundColor, mainFont, headerFont, themeRedColor } from './theme.js';

import Home from './Home.js';
import Dataset from './Dataset.js';

import './App.css';

// Error boundary to display fallback UI incase of an error
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.log(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <p className="error-msg">Something went wrong.</p>;
    }

    return this.props.children;
  }
}

function App() {
  //Add State Hooks 
  const [drawerOpen, setOpenHomeDrawer] = useState(false); //Drawer for open/close
  const location = useLocation(); //for transition between pages 

  //Drawer Toggle
  const HomeDrawerToggle = (open) => (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) return;
    setOpenHomeDrawer(open);
  };

  //Drawer Feature 
  const drawerContent = (
    <Box sx={{ 
      width: 250, 
      fontFamily: mainFont.family,
      bgcolor: mainBackgroundColor 
      }} 
      role="presentation" onClick={HomeDrawerToggle(false)} onKeyDown={HomeDrawerToggle(false)
    }>
      <List>
        <ListItem component={Link} to="/" sx={{ 
          '& .MuiListItemText-primary': { fontFamily: mainFont.family, color: 'black' }, 
          '& .MuiListItemText-primary:hover': { color: themeRedColor }
        }}>
          <ListItemIcon><HomeIcon /></ListItemIcon> 
          <ListItemText primary="Home" />
        </ListItem>
        <ListItem component={Link} to="/dataset" sx={{ 
          '& .MuiListItemText-primary': { fontFamily: mainFont.family, color: 'black' },
          '& .MuiListItemText-primary:hover': { color: themeRedColor } 
        }}>
          <ListItemIcon><InfoIcon /></ListItemIcon>
          <ListItemText primary="Dataset" />
        </ListItem>
      </List>
    </Box>
  );

  //Main Layout
  //Box below controls certain parts of layout - flexbot layout, components are vetically stacked + box size 
  return (
    <ErrorBoundary>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          bgcolor: mainBackgroundColor,
          color: 'black',
          }}>
        {/*Header*/}
        <AppBar position="static" sx={{ boxShadow: 'none' }}> {/*AppBar controls top navigation bar - static = stays on top, but scrolls w/ content*/}
          <Toolbar sx={{
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1,
            fontFamily: mainFont.family,
            backgroundColor: mainBackgroundColor,
            padding: "1% 0 0"
          }}> {/*Container that lays out items horizontally*/}
            {/*Menu icon to open drawer*/}
            <IconButton
            edge="start"
            color="black"
            aria-label="menu"
            onClick={HomeDrawerToggle(true)}
            sx={{
              alignSelf: 'flex-start',
              position: 'absolute',
              top: '5px'
              }} //moves Menu icon to far left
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
            fontFamily: headerFont.family,
            fontSize: '2em',
            color: 'black'
            }}
            >
              Misinformation Detector
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 6, fontWeight: 'bold', color: 'black' }} className="nav-bar"> {/*Added another container that centers buttons horizontally + added spacing between buttons*/}
              <Button color="inherit" component={Link} to="/" className="nav-btn" sx={{
                fontFamily: mainFont.family,
                fontSize: '1em',
                textTransform: 'none',
                '&:hover': {
                  textDecoration: 'underline',
                },
              }}>
                Home
              </Button> {/*Button for Home page*/}
              <Button color="inherit" component={Link} to="/dataset" className="nav-btn" sx={{
                fontFamily: mainFont.family,
                fontSize: '1em',
                textTransform: 'none',
                '&:hover': {
                  textDecoration: 'underline',
                },
              }}>
                Dataset
              </Button> {/*Button for Dataset page*/}
            </Box>
          </Toolbar>
        </AppBar>
        {/*Drawer*/}
        <Drawer anchor="left" open={drawerOpen} onClose={HomeDrawerToggle(false)} slotProps={{
            paper: {
              sx: {
                bgcolor: mainBackgroundColor, // your background color
                color: '#333',                 // optional text color
                fontFamily: mainFont.family,   // font for content
              }
            }
          }}>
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
                <Home /> {/*Home page*/}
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
                  <Dataset /> {/*Dataset page*/}
                </motion.div>
              }
            />
          </Routes>
        </AnimatePresence>
        {/*Footer*/}
        <Box
          component="footer" //Indicates that this box will be a <footer> element
          sx={{
            bgcolor: mainBackgroundColor,
            py: 3, //top + bottom vertical padding
            display: 'flex', //Used flexbox to arrange items vertically
            justifyContent: 'space-between', //Positions items to the far left + right
            px: 4, //Adds horizontal spacing to both left and right sides
            mt: 'auto', //if content too short, pushes footer to the bottom
            borderTop: '1px solid black',
            ml: 4, mr: 4,
            padding: '20px 0'
          }}
        >
          {/*Text on Left*/}
          <Typography
          variant="body1"
          sx={{ fontFamily: mainFont.family }}>
            COS30049 - Computing Technology Innovation Project
          </Typography>
      
          {/*Text on Right*/}
          <Typography
          variant="body1"
          sx={{ fontFamily: mainFont.family }}
          >
            Session 06 Group 2
          </Typography>
        </Box>
      </Box>
    </ErrorBoundary>
  );
}

export default App;

