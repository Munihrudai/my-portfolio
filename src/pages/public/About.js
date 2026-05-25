import React, { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import {
  Box,
  Typography,
  Grid,
  Avatar,
  Button,
  Paper,
  CircularProgress
} from '@mui/material';

import DownloadIcon from '@mui/icons-material/Download';
import MusicNoteIcon from '@mui/icons-material/MusicNote';
import CardTravelIcon from '@mui/icons-material/CardTravel';
import TheatersIcon from '@mui/icons-material/Theaters';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';

const About = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const docRef = doc(db, 'content', 'siteConfig');
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setContent(docSnap.data());
        } else {
          setContent({});
        }
      } catch (error) {
        console.error('Error fetching content:', error);
      }

      setLoading(false);
    };

    fetchContent();
  }, []);

  // Convert interests string into array safely
  const userInterests = content?.interests
    ? content.interests
        .split(',')
        .map(item => item.trim())
        .filter(item => item !== '')
    : [];

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mt: 5
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ color: 'text.primary' }}>
      {/* Heading */}
      <Box sx={{ textAlign: 'center', mb: 5 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{ fontWeight: 'bold' }}
        >
          About Me
        </Typography>

        <Typography
          variant="body1"
          color="text.secondary"
          sx={{
            mt: 1,
            maxWidth: '600px',
            mx: 'auto'
          }}
        >
          {content?.aboutIntro ||
            'Here is a brief introduction about myself and my work.'}
        </Typography>
      </Box>

      {/* About Section */}
      <Grid container spacing={5} alignItems="center">
        {/* Image */}
        <Grid item xs={12} md={5}>
          <Box
            sx={{
              p: 2,
              bgcolor: 'background.paper',
              borderRadius: '16px',
              width: 'fit-content',
              margin: 'auto'
            }}
          >
            <Box sx={{ position: 'relative' }}>
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  height: '100%',
                  width: '30px',
                  bgcolor: 'primary.main',
                  borderRadius: '8px 0 0 8px'
                }}
              />

              <Avatar
                src={
                  content?.aboutPictureUrl ||
                  'https://placehold.co/300x350/1a1a1a/ffb400?text=Image'
                }
                variant="square"
                sx={{
                  width: 300,
                  height: 350,
                  position: 'relative',
                  left: '15px'
                }}
              />
            </Box>
          </Box>
        </Grid>

        {/* Details */}
        <Grid item xs={12} md={7}>
          <Typography variant="h5" component="h2">
            {content?.name || 'Your Name'}
          </Typography>

          <Typography
            variant="subtitle1"
            color="text.secondary"
            sx={{ mb: 2 }}
          >
            {content?.tagline || 'Your Tagline'}
          </Typography>

          <Typography
            variant="body1"
            paragraph
            color="text.secondary"
            sx={{ lineHeight: 1.8 }}
          >
            {content?.aboutMe ||
              'Add your detailed bio in the admin dashboard.'}
          </Typography>

          {content?.resumeUrl && (
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              href={content.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              View CV
            </Button>
          )}
        </Grid>
      </Grid>

      {/* Interests Section */}
      <Box sx={{ mt: 8 }}>
        <Typography
          variant="h5"
          sx={{
            mb: 3,
            fontWeight: 'bold'
          }}
        >
          My Interests
        </Typography>

        <Grid container spacing={2}>
          {userInterests.length > 0 ? (
            userInterests.map((interest, index) => {
              const lowerInterest = interest.toLowerCase();

              const icon =
                lowerInterest.includes('music') ? (
                  <MusicNoteIcon fontSize="large" />
                ) : lowerInterest.includes('travel') ? (
                  <CardTravelIcon fontSize="large" />
                ) : lowerInterest.includes('movie') ? (
                  <TheatersIcon fontSize="large" />
                ) : lowerInterest.includes('photo') ? (
                  <PhotoCameraIcon fontSize="large" />
                ) : (
                  <MusicNoteIcon fontSize="large" />
                );

              return (
                <Grid item xs={6} sm={3} key={index}>
                  <Paper
                    elevation={3}
                    sx={{
                      p: 3,
                      textAlign: 'center',
                      borderRadius: '12px',
                      transition: '0.3s',
                      '&:hover': {
                        transform: 'translateY(-5px)'
                      }
                    }}
                  >
                    {icon}

                    <Typography
                      sx={{
                        mt: 1,
                        textTransform: 'capitalize',
                        fontWeight: 500
                      }}
                    >
                      {interest}
                    </Typography>
                  </Paper>
                </Grid>
              );
            })
          ) : (
            <Typography color="text.secondary">
              No interests added yet.
            </Typography>
          )}
        </Grid>
      </Box>
    </Box>
  );
};

export default About;