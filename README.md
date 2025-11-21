# PDF Rule Checker

A professional full-stack web application that analyzes PDF documents against user-defined rules using Large Language Model (LLM) technology.

## 🚀 Features

- **PDF Upload**: Secure file upload with validation (2-10 pages, up to 10MB)
- **Rule Definition**: Flexible rule system with examples and validation
- **AI-Powered Analysis**: Integration with OpenAI GPT or Anthropic Claude
- **Detailed Results**: PASS/FAIL status with evidence, reasoning, and confidence scores
- **Responsive Design**: Mobile-friendly interface with modern UI
- **Production Ready**: Error handling, rate limiting, and security best practices

## 🛠 Tech Stack

### Backend
- **Node.js + Express** - Runtime and web framework
- **Multer** - File upload handling
- **PDF-parse** - Text extraction from PDFs
- **Joi** - Input validation
- **Helmet** - Security headers
- **Express Rate Limit** - Rate limiting
- **Axios** - HTTP client for LLM API calls

### Frontend
- **React 22** - UI framework with hooks
- **Vite** - Build tool and dev server
- **Axios** - API client with interceptors
- **CSS3** - Modern responsive design

### AI/ML
- **OpenAI GPT-3.5/4** or **Anthropic Claude** - Document analysis
- **Structured JSON** - Consistent response format

## 📦 Installation

### Prerequisites
- Node.js 22.0.0 or higher
- LLM API key (Groq or google)

### Quick Setup

1. **Clone and setup:**
   ```bash
   git clone <repository-url>
   cd NIYAMAR
### Terminal 1
   cd backend
   npm i
   npm run dev

### Terminal 2
   cd frontend
   npm i
   npm run dev
