# KishanMitra

**Smart Farming. Intelligent Decisions. Better Harvests.**

KishanMitra is an AI-powered agriculture platform designed to help farmers make informed decisions using agricultural data, machine learning, weather intelligence, crop monitoring, and digital farming tools.

The platform brings essential farming resources together in one place, covering crop health, soil management, irrigation, market information, farm planning, and agricultural assistance.

## Overview

Agriculture involves several decisions throughout the crop lifecycle. Farmers need reliable information about crop health, soil conditions, weather, irrigation, fertilizers, market prices, and farm profitability.

KishanMitra aims to simplify these decisions through an integrated digital platform that combines full-stack web development with AI/ML-based agricultural intelligence.

## Key Features

### Farm Management
- Farmer dashboard
- Farm registration and management
- Crop and field information
- Farm planning and activity tracking
- Agricultural reports and analytics

### AI-Powered Crop Intelligence
- Crop disease identification
- Disease severity analysis
- Pest and insect identification
- Weed classification
- Nutrient deficiency analysis
- Crop recommendation
- Crop yield estimation
- Sowing and harvest planning

### Soil and Irrigation Intelligence
- Soil health analysis
- Soil parameter management
- Fertilizer recommendations
- Irrigation planning
- Water requirement estimation
- Climate and weather risk insights

### Weather and Satellite Monitoring
- Weather information
- Crop condition monitoring
- Satellite-based vegetation analysis
- NDVI, NDWI, EVI and SAVI indices
- Crop stress assessment
- Flood and drought monitoring

### Agricultural Market Intelligence
- Mandi price information
- Market price forecasting
- Selling decision support
- Farm cost and profit calculation

### Digital Farming Tools
- Digital farm simulation
- Crop rotation planning
- Crop quality grading
- Storage and shelf-life guidance
- Agricultural document processing
- Crop insurance assistance

### Farmer Support
- Agricultural AI assistant
- Farming knowledge resources
- Government scheme information
- Farm accounting and inventory
- Agriculture marketplace
- Equipment rental
- Farmer networking
- FPO and cooperative support

### Additional Agricultural Domains
- Warehouse and cold storage management
- Supply chain tracking
- QR-based product traceability
- Agriculture finance assistance
- Livestock and dairy intelligence
- Fisheries intelligence
- Greenhouse and hydroponics support

### AI/ML Research Lab
- Agricultural model experimentation
- Model training and evaluation
- Dataset management
- Model performance analysis
- Research-oriented visualization

*Feature availability depends on the implementation and configuration of the current application version.*

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, JSX |
| UI | HTML5, CSS3, Responsive Design |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| AI/ML Service | Python, FastAPI |
| Research Interface | Streamlit |
| Machine Learning | Scikit-learn and applicable ML libraries |
| Version Control | Git and GitHub |
| Deployment | Vercel, Render, MongoDB Atlas |

## Architecture

KishanMitra uses a modular architecture in which the frontend, backend, database, and AI/ML services work together.

```text
                 KISHANMITRA
                      |
              React + Vite
                  Frontend
                      |
              Node.js + Express
                  Backend
                 /       \
                /         \
          MongoDB       FastAPI
          Database     AI/ML Service
                           |
                     ML Models
                           |
                    Predictions
```

The Streamlit research interface is maintained as a separate component where applicable.

## Project Structure

The repository contains the application source code and configuration for its frontend, backend, AI/ML services, and supporting components.

Refer to the actual repository directories for the current implementation and service-specific setup instructions.

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js and npm
- Python 3
- MongoDB or a MongoDB Atlas database
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd KishanMitra
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the actual repository URL.

### 2. Configure Environment Variables

Create environment files according to the existing service configuration.

Never commit actual credentials or `.env` files.

Example configuration names:

```env
MONGODB_URI=
JWT_SECRET=
PORT=
```

Configure frontend and AI service URLs using the environment variable names defined in their respective source code.

### 3. Install Frontend Dependencies

Navigate to the actual frontend directory:

```bash
cd frontend
npm install
npm run dev
```

### 4. Start the Backend

Navigate to the backend directory:

```bash
cd backend
npm install
npm run dev
```

Use the startup script defined in the backend's `package.json` if it differs.

### 5. Start the AI/ML Service

Navigate to the actual AI service directory:

```bash
pip install -r requirements.txt
```

Start the service using its configured FastAPI entry point and deployment command.

### 6. Start the Research Lab

If the Streamlit research component is included in the current checkout, install its dependencies and start it using the configured Streamlit entry point.

**Note:** Directory names, scripts and entry points above must match the actual repository. Check the service-specific configuration before running these commands.

## External Integrations

Depending on configuration and provider availability, the platform can use external services for:

- Weather information
- Agricultural market information
- Satellite and geospatial data
- AI-assisted services
- Image and file storage
- Payment processing

Required API credentials should be configured through secure environment variables.

## Security

- Environment-based secret management
- Authentication and authorization
- Protected API endpoints
- Secure database connection
- Input validation
- Controlled file uploads
- Role-based access restrictions where applicable

## Development

Contributions and improvements should maintain the existing project architecture and coding conventions.

Before submitting changes:

1. Check the existing implementation.
2. Keep frontend and backend changes compatible.
3. Validate API integrations.
4. Run available tests.
5. Verify that existing features continue to work.

## Project Status

KishanMitra is an actively developed agricultural technology project.

Its features, integrations, and deployment configuration may evolve as development continues.

---

**KishanMitra — Smart Farming. Intelligent Decisions. Better Harvests.**
