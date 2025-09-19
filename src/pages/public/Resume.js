import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc, orderBy, query } from 'firebase/firestore';
import { db } from '../../firebase';
import { Box, Typography, Grid, CircularProgress, Paper } from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';

const TimelineItem = ({ item, isLast }) => (
  <Box sx={{ position: 'relative', pl: 4, pb: isLast ? 0 : 4 }}>
    {!isLast && (
      <Box sx={{ position: 'absolute', top: '12px', left: '11px', height: '100%', borderLeft: '2px solid', borderColor: 'primary.main', opacity: 0.3 }} />
    )}
    <Box sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: 24,
      height: 24,
      borderRadius: '50%',
      bgcolor: 'primary.main',
      color: 'background.default',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 'bold',
      fontSize: '0.8rem',
      zIndex: 1,
    }}>
      {item.order}
    </Box>
    <Typography variant="body2" sx={{ bgcolor: 'rgba(255, 180, 0, 0.1)', display: 'inline-block', px: 1.5, py: 0.5, borderRadius: '4px', mb: 1 }}>
      {item.period}
    </Typography>
    <Typography variant="h6" component="h3" sx={{ fontWeight: 500 }}>
      {item.title}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      {item.organization}
    </Typography>
  </Box>
);

const Resume = () => {
  const [resumeContent, setResumeContent] = useState(null);
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const contentDocRef = doc(db, 'content', 'siteConfig');
        const contentDocSnap = await getDoc(contentDocRef);
        if (contentDocSnap.exists()) {
          setResumeContent(contentDocSnap.data());
        }

        const eduQuery = query(collection(db, "education"), orderBy("order", "asc"));
        const eduSnapshot = await getDocs(eduQuery);
        setEducation(eduSnapshot.docs.map(doc => doc.data()));

        const expQuery = query(collection(db, "experience"), orderBy("order", "asc"));
        const expSnapshot = await getDocs(expQuery);
        setExperience(expSnapshot.docs.map(doc => doc.data()));

      } catch (error) {
        console.error("Error fetching resume data: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ color: 'text.primary' }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', textAlign: 'center' }}>
        Resume
      </Typography>

      <Box sx={{ maxWidth: 'md', mx: 'auto' }}>
        <Paper sx={{ mt: 4, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: '12px', overflow: 'hidden' }}>
            <Box
            component="img"
            src={resumeContent?.resumeImageUrl || "https://placehold.co/800x1100/1a1a1a/ffb400?text=Upload+Your+Resume"}
            alt="My Resume"
            sx={{ width: '100%', display: 'block', borderRadius: '8px' }}
            />
        </Paper>
      </Box>

      {/* This Box now centers the Education & Experience grid */}
      <Box sx={{ maxWidth: 'lg', mx: 'auto', mt: 5 }}>
        <Grid container spacing={5}>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <SchoolIcon sx={{ mr: 1.5, color: 'primary.main', fontSize: '2rem' }} />
              <Typography variant="h5" sx={{ fontWeight: 600 }}>Education</Typography>
            </Box>
            <Box>
              {education.map((item, index) => (
                <TimelineItem key={index} item={item} isLast={index === education.length - 1} />
              ))}
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <BusinessCenterIcon sx={{ mr: 1.5, color: 'primary.main', fontSize: '2rem' }} />
              <Typography variant="h5" sx={{ fontWeight: 600 }}>Experience</Typography>
            </Box>
            <Box>
              {experience.map((item, index) => (
                <TimelineItem key={index} item={item} isLast={index === experience.length - 1} />
              ))}
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default Resume;

