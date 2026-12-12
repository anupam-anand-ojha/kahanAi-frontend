# KahanAI — AI-Powered Storytelling Platform

**KahanAI** is an AI-powered storytelling platform designed to transform creative ideas into immersive, personalized stories. It combines generative AI with an interactive reading experience, allowing users to explore different fictional worlds and generate stories across multiple genres.

The platform focuses on delivering an engaging storytelling experience through modern UI design, AI integration, and smooth animations.

## Key Features

- **AI-Powered Story Generation:** Generate original stories using Google's Gemini API.
- **Multiple Story Genres:** Explore Fantasy, Horror, Science Fiction, Adventure, and other storytelling categories.
- **Interactive Storytelling:** Transform creative prompts into engaging narratives.
- **Immersive Reading Experience:** Enjoy a visually engaging interface designed for comfortable story reading.
- **Responsive Interface:** Optimized experience across desktop, tablet, and mobile devices.
- **Smooth Animations:** Enhanced interactions and transitions using Framer Motion and GSAP.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Styling | Tailwind CSS, DaisyUI |
| Animations | Framer Motion, GSAP |
| Backend | Node.js, Express.js |
| AI Integration | Google Gemini API |
| Communication | REST APIs |
| Deployment | Vercel, Render |

## Project Architecture

KahanAI follows a frontend-backend architecture:

- **Frontend:** Handles user interactions, story creation interface, and content presentation.
- **Backend:** Manages API requests, story generation logic, and communication with the Gemini API.
- **AI Layer:** Processes user prompts and generates creative story content.

## Getting Started

### Prerequisites

- Node.js
- npm
- Google Gemini API Key

### Frontend Installation

```bash
git clone https://github.com/anupam-anand-ojha/kahanAi-frontend.git

cd kahanAi-frontend

npm install
```

Create a `.env` file in the frontend root directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the development server:

```bash
npm run dev
```

### Backend Configuration

Clone the backend repository and install dependencies:

```bash
git clone <YOUR_BACKEND_REPOSITORY_URL>

cd kahanAi-backend

npm install
```

Create a `.env` file:

```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm run dev
```

## Live Application

**[Visit KahanAI](https://kahanai.vercel.app/)**

## Future Enhancements

- AI-powered personalized storytelling.
- Advanced conversational storytelling agent.
- Context-aware story continuation.
- Retrieval-Augmented Generation (RAG) for contextual story creation.
- Personalized story collections and user libraries.

## Developer

**Anupam Anand Ojha**

Full Stack Developer | AI Enthusiast

- **Portfolio:** https://anupamanand.vercel.app/
- **LinkedIn:** https://www.linkedin.com/in/anupamanand-/

---

Turning imagination into immersive experiences through AI.

