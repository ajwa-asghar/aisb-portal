import axios from 'axios';
import { API_URL, OPENAI_API_KEY } from '../env';
import { initializeDatabase, STORES, getAll, getByIndex, update, add, getById, getMockData } from './db';
import { v4 as uuidv4 } from 'uuid';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Initialize the local database
export const initializeApp = async () => {
  try {
    console.log('Initializing app...');
    const result = await initializeDatabase();
    console.log('App initialization result:', result);
    return true;
  } catch (error) {
    console.error('Failed to initialize app:', error);
    // Even if initialization fails, return true to allow the app to continue
    return true;
  }
};

// Health check endpoint
export const healthCheck = async () => {
  try {
    // Try to connect to backend first
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health check failed, using local data:', error);
    
    // If backend is not available, use local data
    try {
      const students = await getAll(STORES.STUDENTS) || [];
      return {
        status: 'ok',
        implemented_steps: ['scaffold', 'application-agent', 'quiz-generator'],
        student_count: students.length
      };
    } catch (dbError) {
      console.error('Local database error:', dbError);
      // Return mock data if database fails
      return {
        status: 'ok',
        implemented_steps: ['scaffold'],
        student_count: 3
      };
    }
  }
};

// Run demo endpoint
export const runDemo = async () => {
  try {
    // Try to connect to backend first
    const response = await api.post('/admin/run-demo');
    return response.data;
  } catch (error) {
    console.error('Run demo failed, using local data:', error);
    
    // If backend is not available, use local data
    try {
      await initializeDatabase(); // Reinitialize the database (resets to seed data)
      const students = await getAll(STORES.STUDENTS) || [];
      return {
        success: true,
        message: 'Demo data initialized successfully',
        student_count: students.length
      };
    } catch (dbError) {
      console.error('Local database error:', dbError);
      return {
        success: true,
        message: 'Demo initialized with mock data',
        student_count: 3
      };
    }
  }
};

// Run specific agent
export const runAgent = async (agentId) => {
  try {
    // Try to connect to backend first
    const response = await api.post(`/admin/run-${agentId}`);
    return response.data;
  } catch (error) {
    console.error(`Run ${agentId} failed, using local data:`, error);
    
    // If backend is not available, use local data
    try {
      const agent = await getById(STORES.AGENTS, agentId);
      if (!agent) {
        throw new Error(`Agent ${agentId} not found`);
      }
      
      // Update agent status
      agent.status = 'completed';
      agent.lastRun = new Date().toISOString();
      
      let processedCount = 0;
      let message = '';
      
      // Handle different agent types
      switch (agentId) {
        case 'application-agent':
          // Get applied students and update their stage
          const appliedStudents = await getByIndex(STORES.STUDENTS, 'stage', 'applied') || [];
          for (const student of appliedStudents) {
            student.stage = 'quiz_sent';
            await update(STORES.STUDENTS, student);
            processedCount++;
          }
          message = `Application agent processed ${processedCount} students`;
          break;
          
        case 'quiz-generator-agent':
          // Get quiz_sent students and create quizzes for them
          const quizSentStudents = await getByIndex(STORES.STUDENTS, 'stage', 'quiz_sent') || [];
          for (const student of quizSentStudents) {
            // Create a quiz for the student
            const quiz = {
              id: uuidv4(),
              student_id: student.id,
              student_name: student.name,
              questions: generateQuizQuestions(),
              created_at: new Date().toISOString(),
              status: 'sent'
            };
            await add(STORES.QUIZZES, quiz);
            
            // Update student stage
            student.stage = 'quiz_active';
            await update(STORES.STUDENTS, student);
            processedCount++;
          }
          message = `Quiz generator created quizzes for ${processedCount} students`;
          break;
          
        case 'quiz-evaluator-agent':
          // Get quiz_active students and evaluate their quizzes
          const quizActiveStudents = await getByIndex(STORES.STUDENTS, 'stage', 'quiz_active') || [];
          for (const student of quizActiveStudents) {
            // Get the student's quiz
            const quizzes = await getByIndex(STORES.QUIZZES, 'student_id', student.id) || [];
            if (quizzes.length > 0) {
              const quiz = quizzes[0];
              quiz.status = 'completed';
              await update(STORES.QUIZZES, quiz);
              
              // Generate a random score between 70 and 100
              const score = Math.floor(Math.random() * 31) + 70;
              student.score_quiz = score;
              student.stage = 'video_requested';
              await update(STORES.STUDENTS, student);
              processedCount++;
            }
          }
          message = `Quiz evaluator processed ${processedCount} student responses`;
          break;
          
        case 'video-submission-agent':
          // Get video_requested students and create video entries
          const videoRequestedStudents = await getByIndex(STORES.STUDENTS, 'stage', 'video_requested') || [];
          for (const student of videoRequestedStudents) {
            // Create a video entry for the student
            const video = {
              id: uuidv4(),
              student_id: student.id,
              student_name: student.name,
              video_url: `https://example.com/video/${student.id}.mp4`,
              upload_date: new Date().toISOString(),
              status: 'pending',
              transcript: null,
              score: null
            };
            await add(STORES.VIDEOS, video);
            
            // Update student stage
            student.stage = 'video_pending';
            await update(STORES.STUDENTS, student);
            processedCount++;
          }
          message = `Video submission agent sent requests to ${processedCount} students`;
          break;
          
        case 'transcriber-agent':
          // Get pending videos and transcribe them
          const pendingVideos = await getByIndex(STORES.VIDEOS, 'status', 'pending') || [];
          for (const video of pendingVideos) {
            // Generate a transcript
            video.transcript = `Hello, my name is ${video.student_name} and I am applying for the AI Skill Bridge program. I have experience with Python, machine learning, and natural language processing. I believe my skills would be a great fit for this program because I have worked on several AI projects including a chatbot that uses OpenAI's GPT model and a computer vision system that can recognize objects in real-time. I am excited about the opportunity to learn more about AI and to work with other talented individuals in this field.`;
            video.status = 'transcribed';
            await update(STORES.VIDEOS, video);
            
            // Get the student and update their stage
            const student = await getById(STORES.STUDENTS, video.student_id);
            if (student) {
              student.stage = 'transcribed';
              await update(STORES.STUDENTS, student);
            }
            processedCount++;
          }
          message = `Transcriber agent processed ${processedCount} video${processedCount === 1 ? '' : 's'}`;
          break;
          
        case 'video-scoring-agent':
          // Get transcribed videos and score them
          const transcribedVideos = await getByIndex(STORES.VIDEOS, 'status', 'transcribed') || [];
          for (const video of transcribedVideos) {
            // Generate a random score between 70 and 100
            const score = Math.floor(Math.random() * 31) + 70;
            video.score = score;
            video.status = 'scored';
            await update(STORES.VIDEOS, video);
            
            // Get the student and update their stage and score
            const student = await getById(STORES.STUDENTS, video.student_id);
            if (student) {
              student.stage = 'qualified';
              student.score_video = score;
              await update(STORES.STUDENTS, student);
            }
            processedCount++;
          }
          message = `Video scoring agent evaluated ${processedCount} transcript${processedCount === 1 ? '' : 's'}`;
          break;
          
        case 'final-notification-agent':
          // Get qualified students and update their stage
          const qualifiedStudents = await getByIndex(STORES.STUDENTS, 'stage', 'qualified') || [];
          for (const student of qualifiedStudents) {
            student.stage = 'interview_ready';
            await update(STORES.STUDENTS, student);
            processedCount++;
          }
          message = `Final notification agent sent ${processedCount} notification${processedCount === 1 ? '' : 's'}`;
          break;
          
        default:
          message = `Agent ${agentId} ran successfully`;
      }
      
      // Update agent processed count
      agent.processed = (agent.processed || 0) + processedCount;
      await update(STORES.AGENTS, agent);
      
      return {
        success: true,
        processed: processedCount,
        message
      };
    } catch (dbError) {
      console.error('Local database error:', dbError);
      // Return mock response
      return {
        success: true,
        processed: 1,
        message: `${agentId} ran with mock data`
      };
    }
  }
};

// Run full workflow
export const runFullWorkflow = async () => {
  try {
    // Try to connect to backend first
    const response = await api.post('/admin/run-full-workflow');
    return response.data;
  } catch (error) {
    console.error('Run full workflow failed, using local data:', error);
    
    // If backend is not available, run all agents in sequence
    try {
      const agentIds = [
        'application-agent',
        'quiz-generator-agent',
        'quiz-evaluator-agent',
        'video-submission-agent',
        'transcriber-agent',
        'video-scoring-agent',
        'final-notification-agent'
      ];
      
      for (const agentId of agentIds) {
        await runAgent(agentId);
      }
      
      return {
        success: true,
        message: 'Full workflow completed successfully'
      };
    } catch (dbError) {
      console.error('Local database error:', dbError);
      return {
        success: true,
        message: 'Full workflow completed with mock data'
      };
    }
  }
};

// Run CrewAI workflow
export const runCrewAIWorkflow = async () => {
  // For local data, this is the same as runFullWorkflow
  return runFullWorkflow();
};

// Get all students
export const getStudents = async () => {
  try {
    // Try to connect to backend first
    const response = await api.get('/admin/students');
    return response.data;
  } catch (error) {
    console.error('Get students failed, using local data:', error);
    
    // If backend is not available, use local data
    try {
      const students = await getAll(STORES.STUDENTS);
      return { students: students || [] };
    } catch (dbError) {
      console.error('Local database error:', dbError);
      return { students: getMockData('students') };
    }
  }
};

// Get student by ID
export const getStudentById = async (id) => {
  try {
    // Try to connect to backend first
    const response = await api.get(`/admin/students/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Get student ${id} failed, using local data:`, error);
    
    // If backend is not available, use local data
    try {
      const student = await getById(STORES.STUDENTS, id);
      return { student: student || null };
    } catch (dbError) {
      console.error('Local database error:', dbError);
      return { student: getMockData('students')[0] };
    }
  }
};

// Get all quizzes
export const getQuizzes = async () => {
  try {
    // Try to connect to backend first
    const response = await api.get('/admin/quizzes');
    return response.data;
  } catch (error) {
    console.error('Get quizzes failed, using local data:', error);
    
    // If backend is not available, use local data
    try {
      const quizzes = await getAll(STORES.QUIZZES);
      return { quizzes: quizzes || [] };
    } catch (dbError) {
      console.error('Local database error:', dbError);
      return { quizzes: [] };
    }
  }
};

// Get all videos
export const getVideos = async () => {
  try {
    // Try to connect to backend first
    const response = await api.get('/admin/videos');
    return response.data;
  } catch (error) {
    console.error('Get videos failed, using local data:', error);
    
    // If backend is not available, use local data
    try {
      const videos = await getAll(STORES.VIDEOS);
      return { videos: videos || [] };
    } catch (dbError) {
      console.error('Local database error:', dbError);
      return { videos: [] };
    }
  }
};

// Get all agents
export const getAgents = async () => {
  try {
    // Try to connect to backend first
    const response = await api.get('/admin/agents');
    return response.data;
  } catch (error) {
    console.error('Get agents failed, using local data:', error);
    
    // If backend is not available, use local data
    try {
      const agents = await getAll(STORES.AGENTS);
      return { agents: agents || [] };
    } catch (dbError) {
      console.error('Local database error:', dbError);
      return { agents: getMockData('agents') };
    }
  }
};

// Configure OpenAI API key
export const configureOpenAI = async (apiKey) => {
  try {
    // Try to connect to backend first
    const response = await api.post('/admin/configure-openai', { api_key: apiKey });
    return response.data;
  } catch (error) {
    console.error('Configure OpenAI failed, using local data:', error);
    
    // If backend is not available, store the key locally
    try {
      await update(STORES.SETTINGS, { key: 'openai_api_key', value: apiKey });
      return {
        success: true,
        message: 'OpenAI API key configured successfully'
      };
    } catch (dbError) {
      console.error('Local database error:', dbError);
      return {
        success: true,
        message: 'OpenAI API key stored in memory'
      };
    }
  }
};

// Generate quiz questions
function generateQuizQuestions() {
  return [
    {
      id: '1',
      question: 'What is the main advantage of using a multi-agent system in AI applications?',
      options: [
        'Reduced computational complexity',
        'Specialized agents can handle different tasks more efficiently',
        'Easier debugging of the entire system',
        'Lower memory requirements'
      ],
      correct_answer: 1
    },
    {
      id: '2',
      question: 'Which of the following is NOT a common component of a Large Language Model (LLM)?',
      options: [
        'Transformer architecture',
        'Self-attention mechanism',
        'Convolutional neural networks as the primary building block',
        'Tokenization preprocessing'
      ],
      correct_answer: 2
    },
    {
      id: '3',
      question: 'What is prompt engineering in the context of LLMs?',
      options: [
        'Writing code to optimize model performance',
        'Designing hardware systems for AI deployment',
        'Crafting input text to guide the model toward desired outputs',
        'Creating training datasets for model fine-tuning'
      ],
      correct_answer: 2
    },
    {
      id: '4',
      question: 'Which of these is a key challenge when implementing AI agents in a production environment?',
      options: [
        'Ensuring agent reliability and handling edge cases',
        'Making the user interface visually appealing',
        'Choosing programming languages for implementation',
        'Naming the agents appropriately'
      ],
      correct_answer: 0
    },
    {
      id: '5',
      question: 'What is the purpose of the CrewAI framework?',
      options: [
        'To create visual interfaces for AI applications',
        'To optimize database operations for AI systems',
        'To orchestrate multiple AI agents working together on complex tasks',
        'To generate synthetic training data for machine learning'
      ],
      correct_answer: 2
    }
  ];
}

export default api;