import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { Box, Typography, Grid, CircularProgress, Paper, Button, Chip } from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import CodeIcon from '@mui/icons-material/Code';
import ArticleIcon from '@mui/icons-material/Article';
import FlagIcon from '@mui/icons-material/Flag';
import LinkIcon from '@mui/icons-material/Link';

const getCategoryIcon = (category) => {
  switch (category) {
    case 'Award': return <EmojiEventsIcon color="primary" />;
    case 'Competition': return <CodeIcon color="primary" />;
    case 'Publication': return <ArticleIcon color="primary" />;
    case 'Milestone': return <FlagIcon color="primary" />;
    default: return <EmojiEventsIcon color="primary" />;
  }
};

const AchievementCard = ({ item }) => (
  <Paper
    sx={{
      p: 3,
      height: '100%',
      borderRadius: '12px',
      display: 'flex',
      flexDirection: 'column',
      transition: 'transform 0.3s, box-shadow 0.3s',
      '&:hover': {
        transform: 'translateY(-5px)',
        boxShadow: (theme) => `0px 10px 20px ${theme.palette.primary.main}20`,
      }
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
      {getCategoryIcon(item.category)}
      <Chip label={item.category} sx={{ ml: 1.5, bgcolor: 'rgba(255, 180, 0, 0.1)' }} />
    </Box>
    <Typography variant="h6" sx={{ fontWeight: 600, flexGrow: 1 }}>{item.title}</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
      {item.issuer} - {item.date}
    </Typography>
    {item.link && (
      <Button
        size="small"
        startIcon={<LinkIcon />}
        href={item.link}
        target="_blank"
        rel="noopener noreferrer"
        sx={{ mt: 'auto', alignSelf: 'flex-start' }}
      >
        View Proof
      </Button>
    )}
  </Paper>
);

const Achievements = () => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const achQuery = query(collection(db, "achievements"), orderBy("date", "desc"));
        const querySnapshot = await getDocs(achQuery);
        setAchievements(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching achievements: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAchievements();
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ color: 'text.primary' }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', textAlign: 'center', mb: 5 }}>
        My Achievements
      </Typography>

      <Box sx={{ maxWidth: 'lg', mx: 'auto' }}>
        <Grid container spacing={4}>
          {achievements.map(item => (
            <Grid item key={item.id} xs={12} sm={6} md={4}>
              <AchievementCard item={item} />
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default Achievements;