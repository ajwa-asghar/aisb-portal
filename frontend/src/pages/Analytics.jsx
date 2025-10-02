import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  useTheme,
  alpha,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { getStudents } from '../services/api';

const Analytics = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [timeRange, setTimeRange] = useState('month');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await getStudents();
        setStudents(response.students || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Generate mock data based on time range
  const generateTimeData = () => {
    const data = [];
    const now = new Date();
    let points = 30;
    let format = 'MMM D';
    let increment = 1;
    
    if (timeRange === 'week') {
      points = 7;
      format = 'ddd';
    } else if (timeRange === 'year') {
      points = 12;
      format = 'MMM';
      increment = 30;
    }
    
    for (let i = 0; i < points; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - (points - i - 1) * increment);
      
      const formatDate = (date, format) => {
        if (format === 'MMM D') {
          return `${date.toLocaleString('default', { month: 'short' })} ${date.getDate()}`;
        } else if (format === 'ddd') {
          return date.toLocaleString('default', { weekday: 'short' });
        } else if (format === 'MMM') {
          return date.toLocaleString('default', { month: 'short' });
        }
        return date.toDateString();
      };
      
      data.push({
        date: formatDate(date, format),
        applications: Math.floor(Math.random() * 10) + 5,
        interviews: Math.floor(Math.random() * 5),
        accepted: Math.floor(Math.random() * 3)
      });
    }
    
    return data;
  };

  // Generate stage distribution data
  const generateStageData = () => {
    const stageCounts = {};
    
    students.forEach(student => {
      stageCounts[student.stage] = (stageCounts[student.stage] || 0) + 1;
    });
    
    const stageColors = {
      applied: theme.palette.primary.main,
      quiz_sent: theme.palette.primary.light,
      quiz_active: theme.palette.info.main,
      video_requested: theme.palette.warning.light,
      video_pending: theme.palette.warning.main,
      transcribed: theme.palette.success.light,
      qualified: theme.palette.success.main,
      interview_ready: theme.palette.secondary.main,
      quiz_rejected: theme.palette.error.light,
      video_rejected: theme.palette.error.main
    };
    
    const stageLabels = {
      applied: 'Applied',
      quiz_sent: 'Quiz Sent',
      quiz_active: 'Quiz Active',
      video_requested: 'Video Requested',
      video_pending: 'Video Pending',
      transcribed: 'Transcribed',
      qualified: 'Qualified',
      interview_ready: 'Interview Ready',
      quiz_rejected: 'Quiz Rejected',
      video_rejected: 'Video Rejected'
    };
    
    return Object.entries(stageCounts).map(([stage, count]) => ({
      name: stageLabels[stage] || stage,
      value: count,
      fill: stageColors[stage] || theme.palette.grey[500]
    }));
  };

  // Generate score distribution data
  const generateScoreData = () => {
    const scoreRanges = [
      { name: '0-50', range: [0, 50], count: 0 },
      { name: '51-60', range: [51, 60], count: 0 },
      { name: '61-70', range: [61, 70], count: 0 },
      { name: '71-80', range: [71, 80], count: 0 },
      { name: '81-90', range: [81, 90], count: 0 },
      { name: '91-100', range: [91, 100], count: 0 },
    ];
    
    students.forEach(student => {
      if (student.score_quiz !== null && student.score_quiz !== undefined) {
        const score = student.score_quiz;
        const range = scoreRanges.find(r => score >= r.range[0] && score <= r.range[1]);
        if (range) {
          range.count++;
        }
      }
    });
    
    return scoreRanges;
  };

  // Generate skill radar data
  const generateSkillData = () => {
    return [
      { skill: 'Python', score: 80 },
      { skill: 'ML', score: 65 },
      { skill: 'NLP', score: 90 },
      { skill: 'Data', score: 75 },
      { skill: 'Math', score: 60 },
      { skill: 'DevOps', score: 50 },
    ];
  };

  const timeData = generateTimeData();
  const stageData = generateStageData();
  const scoreData = generateScoreData();
  const skillData = generateSkillData();

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            backgroundColor: 'background.paper',
            p: 2,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            boxShadow: 3,
          }}
        >
          <Typography variant="subtitle2" color="text.primary">
            {label}
          </Typography>
          {payload.map((entry, index) => (
            <Box key={`item-${index}`} sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  backgroundColor: entry.color,
                  mr: 1,
                  borderRadius: '50%',
                }}
              />
              <Typography variant="body2" color="text.secondary">
                {entry.name}: {entry.value}
              </Typography>
            </Box>
          ))}
        </Box>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ pb: 4 }} className="fade-in">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="500">
          Analytics Dashboard
        </Typography>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel id="time-range-label">Time Range</InputLabel>
          <Select
            labelId="time-range-label"
            id="time-range"
            value={timeRange}
            label="Time Range"
            onChange={(e) => setTimeRange(e.target.value)}
            size="small"
          >
            <MenuItem value="week">Last Week</MenuItem>
            <MenuItem value="month">Last Month</MenuItem>
            <MenuItem value="year">Last Year</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                Application Trends
              </Typography>
              <Box sx={{ height: 400, mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={timeData}
                    margin={{
                      top: 20,
                      right: 30,
                      left: 20,
                      bottom: 10,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.secondary, 0.2)} />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                    />
                    <YAxis tick={{ fill: theme.palette.text.secondary, fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="applications" 
                      name="Applications" 
                      stroke={theme.palette.primary.main} 
                      activeDot={{ r: 8 }}
                      strokeWidth={2}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="interviews" 
                      name="Interviews" 
                      stroke={theme.palette.warning.main}
                      strokeWidth={2}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="accepted" 
                      name="Accepted" 
                      stroke={theme.palette.success.main}
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                Student Stage Distribution
              </Typography>
              <Box sx={{ height: 300, mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stageData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {stageData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                Quiz Score Distribution
              </Typography>
              <Box sx={{ height: 300, mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={scoreData}
                    margin={{
                      top: 20,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.secondary, 0.2)} />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                    />
                    <YAxis tick={{ fill: theme.palette.text.secondary, fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar 
                      dataKey="count" 
                      name="Students" 
                      fill={theme.palette.primary.main}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                Skill Distribution
              </Typography>
              <Box sx={{ height: 300, mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillData}>
                    <PolarGrid stroke={alpha(theme.palette.text.secondary, 0.2)} />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: theme.palette.text.secondary, fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} />
                    <Radar
                      name="Skills"
                      dataKey="score"
                      stroke={theme.palette.primary.main}
                      fill={alpha(theme.palette.primary.main, 0.6)}
                      fillOpacity={0.6}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                Conversion Rates
              </Typography>
              <Box sx={{ height: 300, mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { stage: 'Applied → Quiz', rate: 75 },
                      { stage: 'Quiz → Video', rate: 60 },
                      { stage: 'Video → Interview', rate: 50 },
                      { stage: 'Interview → Offer', rate: 30 },
                      { stage: 'Overall', rate: 10 },
                    ]}
                    layout="vertical"
                    margin={{
                      top: 5,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.secondary, 0.2)} />
                    <XAxis 
                      type="number" 
                      domain={[0, 100]}
                      tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                    />
                    <YAxis 
                      dataKey="stage" 
                      type="category" 
                      tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                      width={100}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar 
                      dataKey="rate" 
                      name="Conversion Rate %" 
                      fill={theme.palette.secondary.main}
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Analytics;
