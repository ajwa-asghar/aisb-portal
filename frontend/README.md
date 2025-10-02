# AI Skill Bridge Admin Dashboard

A professional management dashboard for the AI Skill Bridge project, providing interfaces to manage students, control agents, and monitor the workflow.

## Features

- **Dashboard Overview**: View system status, student pipeline, and agent statuses
- **Student Management**: Search, filter, and manage student applications
- **Agent Control Panel**: Run individual agents or the full workflow
- **Workflow Visualization**: Track the progress of the AI Skill Bridge workflow
- **Professional UI**: Clean, modern interface built with Material UI

## Technology Stack

- React 18
- Material UI
- React Router
- Recharts for data visualization
- Axios for API communication

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

1. Clone the repository
2. Navigate to the frontend directory:
   ```
   cd frontend
   ```
3. Install dependencies:
   ```
   npm install
   ```

### Development

Run the development server:

```
npm run dev
```

This will start the Vite development server at http://localhost:3000.

### Building for Production

Build the project:

```
npm run build
```

Preview the production build:

```
npm run preview
```

## Project Structure

```
frontend/
├── public/              # Static assets
├── src/
│   ├── assets/          # Images and other assets
│   ├── components/      # Reusable UI components
│   │   ├── Dashboard/   # Dashboard-specific components
│   │   └── Layout/      # Layout components (sidebar, header)
│   ├── context/         # React context providers
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Page components
│   ├── services/        # API services
│   ├── utils/           # Utility functions
│   ├── App.jsx          # Main application component
│   ├── env.js           # Environment variables
│   ├── index.css        # Global styles
│   └── main.jsx         # Application entry point
├── .env.example         # Example environment variables
├── index.html           # HTML template
├── package.json         # Project dependencies and scripts
└── vite.config.js       # Vite configuration
```

## API Integration

The dashboard communicates with the AI Skill Bridge backend API. The API base URL can be configured in the `.env` file:

```
VITE_API_URL=http://localhost:8000
```

## Backend Integration

This frontend is designed to work with the AI Skill Bridge backend. Make sure the backend server is running at the URL specified in your environment variables.

## License

This project is proprietary and confidential.

