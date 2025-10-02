import React from 'react';
import { 
  Grid, 
  Typography, 
  Box, 
  Card, 
  CardContent, 
  Button,
  useTheme,
  alpha
} from '@mui/material';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import StatusCard from '../components/Dashboard/StatusCard';
import AgentStatusCard from '../components/Dashboard/AgentStatusCard';
import WorkflowStatus from '../components/Dashboard/WorkflowStatus';

// Ultra-simplified version with no state management or side effects
const Dashboard = () => {
  const theme = useTheme();

  // Mock data for the dashboard
  const mockStageData = [
    { name: 'Applied', count: 12, fill: theme.palette.primary.main },
    { name: 'Quiz Sent', count: 8, fill: theme.palette.primary.light },
    { name: 'Quiz Active', count: 5, fill: theme.palette.info.main },
    { name: 'Video Req', count: 3, fill: theme.palette.warning.light },
    { name: 'Video Pending', count: 2, fill: theme.palette.warning.main },
    { name: 'Transcribed', count: 2, fill: theme.palette.success.light },
    { name: 'Qualified', count: 1, fill: theme.palette.success.main },
    { name: 'Interview', count: 1, fill: theme.palette.secondary.main },
  ];

  // Mock data for pie chart
  const pieData = [
    { name: 'Applied', value: 12, color: theme.palette.primary.main },
    { name: 'In Progress', value: 18, color: theme.palette.warning.main },
    { name: 'Qualified', value: 3, color: theme.palette.success.main },
    { name: 'Rejected', value: 7, color: theme.palette.error.main },
  ];

  // Mock data for trend chart
  const trendData = [
    { date: 'Sep 1', applications: 2, interviews: 0 },
    { date: 'Sep 5', applications: 5, interviews: 0 },
    { date: 'Sep 10', applications: 8, interviews: 1 },
    { date: 'Sep 15', applications: 12, interviews: 2 },
    { date: 'Sep 20', applications: 18, interviews: 3 },
    { date: 'Sep 25', applications: 24, interviews: 4 },
    { date: 'Sep 30', applications: 30, interviews: 6 },
  ];

  // Mock data for agent performance
  const agentPerformanceData = [
    { name: 'Application', success: 95, failure: 5 },
    { name: 'Quiz Gen', success: 90, failure: 10 },
    { name: 'Quiz Eval', success: 85, failure: 15 },
    { name: 'Video Sub', success: 80, failure: 20 },
    { name: 'Transcript', success: 75, failure: 25 },
    { name: 'Video Score', success: 70, failure: 30 },
    { name: 'Final', success: 100, failure: 0 },
  ];

  const agents = [
    {
      id: 'application-agent',
      name: 'Application Agent',
      description: 'Processes new applications and sends quiz invitations',
      status: 'completed',
      lastRun: '2025-09-28T10:30:00',
      processed: 12
    },
    {
      id: 'quiz-generator-agent',
      name: 'Quiz Generator',
      description: 'Generates personalized quizzes for applicants',
      status: 'idle',
      lastRun: '2025-09-28T11:15:00',
      processed: 8
    },
    {
      id: 'quiz-evaluator-agent',
      name: 'Quiz Evaluator',
      description: 'Evaluates quiz responses and determines next steps',
      status: 'idle',
      lastRun: '2025-09-28T12:00:00',
      processed: 5
    },
    {
      id: 'video-submission-agent',
      name: 'Video Submission',
      description: 'Manages video submission process for qualified candidates',
      status: 'idle',
      lastRun: '2025-09-28T13:30:00',
      processed: 3
    }
  ];

  const workflowSteps = [
    {
      label: 'Application Processing',
      description: 'Process new applications and send quiz invitations',
      stats: { 'Processed': '12', 'Success Rate': '100%' }
    },
    {
      label: 'Quiz Generation & Evaluation',
      description: 'Generate quizzes, collect responses, and evaluate results',
      stats: { 'Quizzes': '8', 'Pass Rate': '62.5%' }
    },
    {
      label: 'Video Submission',
      description: 'Request and collect video submissions from qualified candidates',
      stats: { 'Requested': '3', 'Submitted': '2' }
    },
    {
      label: 'Video Evaluation',
      description: 'Transcribe and evaluate video submissions',
      stats: { 'Evaluated': '2', 'Pass Rate': '50%' }
    },
    {
      label: 'Final Selection',
      description: 'Send interview invitations to qualified candidates',
      stats: { 'Selected': '1', 'Completion': '100%' }
    }
  ];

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

  return (
    <Box sx={{ pb: 4 }} className="fade-in">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="500">
          AI Skill Bridge Dashboard
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          sx={{ 
            boxShadow: 2,
            '&:hover': {
              boxShadow: 4,
            }
          }}
        >
          Run Demo
        </Button>
      </Box>

      {/* Status Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard 
            title="Total Students" 
            value="12" 
            icon="students" 
            change="+5" 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard 
            title="Active Quizzes" 
            value="5" 
            icon="quizzes" 
            change="+2" 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard 
            title="Video Submissions" 
            value="2" 
            icon="videos" 
            change="+1" 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard 
            title="Interview Ready" 
            value="1" 
            icon="interviews" 
            change="0" 
          />
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                Student Pipeline
              </Typography>
              <Box sx={{ height: 400, mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={mockStageData}
                    margin={{
                      top: 20,
                      right: 30,
                      left: 20,
                      bottom: 60,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.secondary, 0.2)} />
                    <XAxis 
                      dataKey="name" 
                      angle={-45} 
                      textAnchor="end"
                      height={70}
                      tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                    />
                    <YAxis 
                      tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ paddingTop: 20 }} />
                    <Bar 
                      dataKey="count" 
                      name="Students" 
                      radius={[4, 4, 0, 0]}
                      barSize={35}
                    >
                      {mockStageData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                Student Distribution
              </Typography>
              <Box sx={{ height: 400, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend 
                      layout="horizontal" 
                      verticalAlign="bottom" 
                      align="center" 
                      wrapperStyle={{ paddingTop: 20 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Workflow Status */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <WorkflowStatus workflowSteps={workflowSteps} activeStep={2} />
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                System Status
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Status
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                  Operational
                </Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  OpenAI API
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    fontWeight: 'bold', 
                    color: 'success.main'
                  }}
                >
                  Configured
                </Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Implemented Steps
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                  {['scaffold', 'application-agent', 'quiz-generator'].map((step) => (
                    <Box 
                      key={step}
                      sx={{ 
                        backgroundColor: 'primary.light',
                        color: 'primary.contrastText',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1,
                        fontSize: '0.75rem',
                        fontWeight: 500
                      }}
                    >
                      {step}
                    </Box>
                  ))}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Agent Status Cards */}
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 500 }}>
        Agent Status
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {agents.map((agent) => (
          <Grid item xs={12} sm={6} md={3} key={agent.id}>
            <AgentStatusCard agent={agent} />
          </Grid>
        ))}
      </Grid>

      {/* Additional Charts */}
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 500 }}>
        Analytics
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                Application Trends
              </Typography>
              <Box sx={{ height: 300, mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={trendData}
                    margin={{
                      top: 10,
                      right: 30,
                      left: 0,
                      bottom: 0,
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
                    <Area 
                      type="monotone" 
                      dataKey="applications" 
                      name="Applications" 
                      stroke={theme.palette.primary.main} 
                      fill={alpha(theme.palette.primary.main, 0.2)} 
                      activeDot={{ r: 8 }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="interviews" 
                      name="Interviews" 
                      stroke={theme.palette.secondary.main} 
                      fill={alpha(theme.palette.secondary.main, 0.2)} 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                Agent Performance
              </Typography>
              <Box sx={{ height: 300, mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={agentPerformanceData}
                    margin={{
                      top: 20,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                    layout="vertical"
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.secondary, 0.2)} />
                    <XAxis 
                      type="number" 
                      tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                    />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                      width={80}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar 
                      dataKey="success" 
                      name="Success" 
                      stackId="a" 
                      fill={theme.palette.success.main} 
                      radius={[0, 4, 4, 0]}
                    />
                    <Bar 
                      dataKey="failure" 
                      name="Failure" 
                      stackId="a" 
                      fill={theme.palette.error.main} 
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

export default Dashboard;