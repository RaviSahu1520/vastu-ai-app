# Vastu AI - Floor Plan Analysis Application

A production-ready single-page web application that analyzes floor plan images and generates comprehensive Vastu Shastra reports using AI.

## 🏛️ Features

- **Image Upload**: Drag-and-drop or click to upload floor plan images
- **Direction Selection**: Visual compass selector for North orientation
- **AI Analysis**: Uses Gemini Vision API for layout extraction
- **Expert Reports**: Generates detailed Vastu reports with GLM-4.7
- **Markdown Rendering**: Beautiful report display with copy/download options
- **Dark Mode**: Automatic theme based on system preferences
- **Rate Limiting**: Built-in protection against API abuse

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 with React and TypeScript
- **Styling**: Tailwind CSS + Custom CSS Variables
- **APIs**: 
  - Google Gemini Vision API (image analysis)
  - GLM-4.7 API (report generation)
- **Markdown**: react-markdown with remark-gfm

## 📁 Project Structure

```
vastu/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── analyze/
│   │   │       └── route.ts      # Main API endpoint
│   │   ├── globals.css           # Design system
│   │   ├── layout.tsx            # Root layout
│   │   └── page.tsx              # Main page
│   ├── components/
│   │   ├── ImageUpload.tsx       # Drag-drop image upload
│   │   ├── DirectionSelector.tsx # North direction picker
│   │   ├── LoadingState.tsx      # Progress indicator
│   │   └── ReportDisplay.tsx     # Markdown report viewer
│   └── lib/
│       ├── gemini.ts             # Gemini Vision integration
│       ├── glm.ts                # GLM-4.7 + Vastu knowledge
│       ├── image-utils.ts        # Image processing
│       └── rate-limiter.ts       # IP-based rate limiting
├── env.example.txt               # Environment template
└── package.json
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env.local` file based on `env.example.txt`:

```env
# Required for Gemini Vision
GEMINI_API_KEY=your_gemini_api_key

# Optional: GLM-4.7 Configuration
GLM_API_URL=https://your-glm-endpoint/v1/chat/completions
GLM_API_KEY=your_glm_api_key

# Set to "true" to use mock GLM responses (no API needed)
USE_MOCK_GLM=true
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔑 API Keys

### Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create or select a project
3. Generate an API key
4. Add to `.env.local` as `GEMINI_API_KEY`

### GLM-4.7 API (Optional)
If you have access to a self-hosted GLM-4.7 instance:
1. Set `GLM_API_URL` to your endpoint
2. Set `GLM_API_KEY` for authentication
3. Set `USE_MOCK_GLM=false`

**Without GLM API**: The app works with mock responses for testing.

## 📖 How It Works

1. **User Upload**: User uploads floor plan image and selects North direction
2. **Gemini Vision**: Extracts room layout as structured JSON (no Vastu analysis)
3. **GLM Processing**: Receives layout JSON + Vastu rules → generates report
4. **Report Display**: Beautiful Markdown report with scores, analysis, remedies

### Architecture Flow

```
User → Image + Notes → API Route
                         ↓
                   Gemini Vision → Layout JSON
                         ↓
                   GLM-4.7 (Vastu Expert) → Report
                         ↓
             Frontend ← Markdown Report
```

## 🎨 Customization

### Color Theme
Edit `src/app/globals.css` to change the color palette:
- `--accent-primary`: Main accent color (default: amber/golden)
- Supports automatic dark mode

### Vastu Rules
Edit `src/lib/glm.ts` to modify Vastu knowledge:
- System prompt contains all Vastu principles
- Customize rules, scoring, or report format

## 🔒 Security

- API keys are server-side only (never exposed to frontend)
- Images are resized before API calls (max 1024px)
- Rate limiting: 10 requests/minute per IP
- Input validation on all API parameters

## 📝 Future Improvements

- [ ] PDF download functionality
- [ ] Save/share report links
- [ ] Multiple floor plan support
- [ ] User accounts and history
- [ ] Mobile app wrapper

## ⚠️ Disclaimer

This application provides Vastu analysis for educational and informational purposes only. For major decisions, consult a qualified Vastu expert in person.

## 📄 License

MIT License - Feel free to use and modify for your projects.
