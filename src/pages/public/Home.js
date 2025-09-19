import React, { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Box, Typography, CircularProgress } from '@mui/material';

const Home = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      const docRef = doc(db, 'content', 'siteConfig');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setContent(docSnap.data());
      } else {
        setContent({ name: "[Your Name]", tagline: "UI/UX Designer" });
      }
      setLoading(false);
    };
    fetchContent();
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}><CircularProgress /></Box>;

  return (
    <Box
      sx={{
        height: 'calc(100vh - 100px)',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        color: 'white',
        position: 'relative',
        borderRadius: '16px',
        overflow: 'hidden',
        p: 3,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: `url(${content?.heroImageUrl || 'https://placehold.co/1920x1080/101010/ffb400?text=Hello'})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.4)',
          zIndex: 1,
        },
        '& > *': {
          zIndex: 2,
        },
      }}
    >
      <Typography variant="h6" sx={{ letterSpacing: '2px' }}>
        Hello, I'm
      </Typography>
      <Typography variant="h2" component="h1" sx={{ fontWeight: 'bold', my: 2 }}>
        {content?.name || "Your Name"}
      </Typography>
      <Typography variant="h5" color="text.secondary">
        I am a {content?.tagline || "UI/UX Designer"}
      </Typography>
    </Box>
  );
};

export default Home;