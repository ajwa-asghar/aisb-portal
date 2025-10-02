// Simple IndexedDB wrapper for local data storage
const DB_NAME = 'AISkillBridgeDB';
const DB_VERSION = 1;
const STORES = {
  STUDENTS: 'students',
  QUIZZES: 'quizzes',
  VIDEOS: 'videos',
  AGENTS: 'agents',
  SETTINGS: 'settings'
};

let db = null;

// Initialize the database
export const initDB = () => {
  return new Promise((resolve, reject) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = (event) => {
        console.error('IndexedDB error:', event.target.error);
        reject('Could not open database');
      };

      request.onsuccess = (event) => {
        db = event.target.result;
        console.log('Database opened successfully');
        resolve(db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Create object stores
        if (!db.objectStoreNames.contains(STORES.STUDENTS)) {
          const studentsStore = db.createObjectStore(STORES.STUDENTS, { keyPath: 'id' });
          studentsStore.createIndex('stage', 'stage', { unique: false });
          studentsStore.createIndex('email', 'email', { unique: true });
        }
        
        if (!db.objectStoreNames.contains(STORES.QUIZZES)) {
          const quizzesStore = db.createObjectStore(STORES.QUIZZES, { keyPath: 'id' });
          quizzesStore.createIndex('student_id', 'student_id', { unique: false });
          quizzesStore.createIndex('status', 'status', { unique: false });
        }
        
        if (!db.objectStoreNames.contains(STORES.VIDEOS)) {
          const videosStore = db.createObjectStore(STORES.VIDEOS, { keyPath: 'id' });
          videosStore.createIndex('student_id', 'student_id', { unique: false });
          videosStore.createIndex('status', 'status', { unique: false });
        }
        
        if (!db.objectStoreNames.contains(STORES.AGENTS)) {
          db.createObjectStore(STORES.AGENTS, { keyPath: 'id' });
        }
        
        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
          db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
        }
      };
    } catch (error) {
      console.error('Error initializing database:', error);
      reject(error);
    }
  });
};

// Generic CRUD operations
const getStore = (storeName, mode = 'readonly') => {
  if (!db) {
    throw new Error('Database not initialized. Call initDB() first.');
  }
  const transaction = db.transaction(storeName, mode);
  return transaction.objectStore(storeName);
};

export const add = (storeName, data) => {
  return new Promise((resolve, reject) => {
    try {
      const store = getStore(storeName, 'readwrite');
      const request = store.add(data);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    } catch (error) {
      console.error(`Error adding to ${storeName}:`, error);
      reject(error);
    }
  });
};

export const getAll = (storeName) => {
  return new Promise((resolve, reject) => {
    try {
      const store = getStore(storeName);
      const request = store.getAll();
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    } catch (error) {
      console.error(`Error getting all from ${storeName}:`, error);
      // Return empty array instead of rejecting to prevent app crashes
      resolve([]);
    }
  });
};

export const getById = (storeName, id) => {
  return new Promise((resolve, reject) => {
    try {
      const store = getStore(storeName);
      const request = store.get(id);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    } catch (error) {
      console.error(`Error getting by id from ${storeName}:`, error);
      resolve(null);
    }
  });
};

export const update = (storeName, data) => {
  return new Promise((resolve, reject) => {
    try {
      const store = getStore(storeName, 'readwrite');
      const request = store.put(data);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    } catch (error) {
      console.error(`Error updating in ${storeName}:`, error);
      reject(error);
    }
  });
};

export const remove = (storeName, id) => {
  return new Promise((resolve, reject) => {
    try {
      const store = getStore(storeName, 'readwrite');
      const request = store.delete(id);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    } catch (error) {
      console.error(`Error removing from ${storeName}:`, error);
      reject(error);
    }
  });
};

export const getByIndex = (storeName, indexName, value) => {
  return new Promise((resolve, reject) => {
    try {
      const store = getStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    } catch (error) {
      console.error(`Error getting by index from ${storeName}:`, error);
      resolve([]);
    }
  });
};

// Seed initial data
export const seedData = async () => {
  try {
    console.log('Seeding data...');
    
    // Seed students
    const students = [
      {
        id: '1',
        name: 'Test Admin',
        email: 'ajwaasghar22@gmail.com',
        stage: 'applied',
        score_quiz: null,
        score_video: null,
        created_at: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Student A',
        email: 'studenta@example.com',
        stage: 'quiz_sent',
        score_quiz: null,
        score_video: null,
        created_at: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Student B',
        email: 'studentb@example.com',
        stage: 'quiz_active',
        score_quiz: null,
        score_video: null,
        created_at: new Date().toISOString()
      }
    ];
    
    // Add students
    try {
      const existingStudents = await getAll(STORES.STUDENTS);
      if (!existingStudents || existingStudents.length === 0) {
        for (const student of students) {
          await add(STORES.STUDENTS, student);
        }
        console.log('Students seeded successfully');
      }
    } catch (error) {
      console.error('Error seeding students:', error);
    }
    
    // Seed agents
    const agents = [
      {
        id: 'application-agent',
        name: 'Application Agent',
        description: 'Processes new applications and sends quiz invitations',
        status: 'idle',
        lastRun: null,
        processed: 0
      },
      {
        id: 'quiz-generator-agent',
        name: 'Quiz Generator',
        description: 'Generates personalized quizzes for applicants',
        status: 'idle',
        lastRun: null,
        processed: 0
      },
      {
        id: 'quiz-evaluator-agent',
        name: 'Quiz Evaluator',
        description: 'Evaluates quiz responses and determines next steps',
        status: 'idle',
        lastRun: null,
        processed: 0
      },
      {
        id: 'video-submission-agent',
        name: 'Video Submission',
        description: 'Manages video submission process for qualified candidates',
        status: 'idle',
        lastRun: null,
        processed: 0
      },
      {
        id: 'transcriber-agent',
        name: 'Transcriber',
        description: 'Transcribes video submissions using OpenAI',
        status: 'idle',
        lastRun: null,
        processed: 0
      },
      {
        id: 'video-scoring-agent',
        name: 'Video Scoring',
        description: 'Evaluates video transcripts and scores candidates',
        status: 'idle',
        lastRun: null,
        processed: 0
      },
      {
        id: 'final-notification-agent',
        name: 'Final Notification',
        description: 'Sends final notifications to candidates',
        status: 'idle',
        lastRun: null,
        processed: 0
      }
    ];
    
    // Add agents
    try {
      const existingAgents = await getAll(STORES.AGENTS);
      if (!existingAgents || existingAgents.length === 0) {
        for (const agent of agents) {
          await add(STORES.AGENTS, agent);
        }
        console.log('Agents seeded successfully');
      }
    } catch (error) {
      console.error('Error seeding agents:', error);
    }
    
    // Store OpenAI API key
    const apiKey = {
      key: 'openai_api_key',
      value: 'AIzaSyADu5jepRnY4MI4UzD_RxKBXOykTiGYxXw'
    };
    
    try {
      try {
        await update(STORES.SETTINGS, apiKey);
      } catch (error) {
        await add(STORES.SETTINGS, apiKey);
      }
      console.log('API key stored successfully');
    } catch (error) {
      console.error('Error storing API key:', error);
    }
    
    return true;
  } catch (error) {
    console.error('Error seeding data:', error);
    return false;
  }
};

// Mock data function for when database fails
export const getMockData = (type) => {
  switch (type) {
    case 'students':
      return [
        {
          id: '1',
          name: 'Test Admin',
          email: 'ajwaasghar22@gmail.com',
          stage: 'applied',
          score_quiz: null,
          score_video: null,
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          name: 'Student A',
          email: 'studenta@example.com',
          stage: 'quiz_sent',
          score_quiz: null,
          score_video: null,
          created_at: new Date().toISOString()
        },
        {
          id: '3',
          name: 'Student B',
          email: 'studentb@example.com',
          stage: 'quiz_active',
          score_quiz: null,
          score_video: null,
          created_at: new Date().toISOString()
        }
      ];
    case 'agents':
      return [
        {
          id: 'application-agent',
          name: 'Application Agent',
          description: 'Processes new applications and sends quiz invitations',
          status: 'idle',
          lastRun: null,
          processed: 0
        },
        {
          id: 'quiz-generator-agent',
          name: 'Quiz Generator',
          description: 'Generates personalized quizzes for applicants',
          status: 'idle',
          lastRun: null,
          processed: 0
        },
        {
          id: 'quiz-evaluator-agent',
          name: 'Quiz Evaluator',
          description: 'Evaluates quiz responses and determines next steps',
          status: 'idle',
          lastRun: null,
          processed: 0
        },
        {
          id: 'video-submission-agent',
          name: 'Video Submission',
          description: 'Manages video submission process for qualified candidates',
          status: 'idle',
          lastRun: null,
          processed: 0
        }
      ];
    default:
      return [];
  }
};

// Initialize and seed database
export const initializeDatabase = async () => {
  try {
    console.log('Initializing database...');
    await initDB();
    await seedData();
    return true;
  } catch (error) {
    console.error('Database initialization error:', error);
    return false;
  }
};

// Export store names for use in other modules
export { STORES };