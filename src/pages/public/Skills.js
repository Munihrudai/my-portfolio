import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { Box, Typography, Grid, CircularProgress, Paper, LinearProgress } from '@mui/material';

const SkillBar = ({ name, level }) => (
  <Box sx={{ mb: 3 }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
      <Typography variant="body1" sx={{ fontWeight: 500 }}>{name}</Typography>
      <Typography variant="body1" color="text.secondary">{level}%</Typography>
    </Box>
    <LinearProgress
      variant="determinate"
      value={level}
      sx={{
        height: 8,
        borderRadius: 5,
        '& .MuiLinearProgress-bar': {
          backgroundColor: 'primary.main',
        },
      }}
    />
  </Box>
);

const Skills = () => {
  const [technicalSkills, setTechnicalSkills] = useState([]);
  const [nonTechnicalSkills, setNonTechnicalSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const skillsQuery = query(collection(db, "skills"), orderBy("name"));
        const querySnapshot = await getDocs(skillsQuery);
        
        const allSkills = querySnapshot.docs.map(doc => doc.data());

        setTechnicalSkills(allSkills.filter(skill => skill.category === 'Technical'));
        setNonTechnicalSkills(allSkills.filter(skill => skill.category === 'Non-Technical'));

      } catch (error) {
        console.error("Error fetching skills: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSkills();
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ color: 'text.primary' }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', textAlign: 'center', mb: 5 }}>
        My Skills
      </Typography>

      <Box sx={{ maxWidth: 'lg', mx: 'auto' }}>
        <Grid container spacing={5}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, borderRadius: '12px', height: '100%' }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>Technical Skills</Typography>
              {technicalSkills.map((skill, index) => (
                <SkillBar key={index} name={skill.name} level={parseInt(skill.level, 10)} />
              ))}
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, borderRadius: '12px', height: '100%' }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>Non-Technical Skills</Typography>
              {nonTechnicalSkills.map((skill, index) => (
                <SkillBar key={index} name={skill.name} level={parseInt(skill.level, 10)} />
              ))}
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default Skills;