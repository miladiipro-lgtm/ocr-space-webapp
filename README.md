# OCR Web App

A React + Vite web application that extracts text from images using the OCR.Space API.

## Features

- Paste multiple image URLs (one per line)
- Extract text using OCR.Space API
- Display results in a clean table format
- Export results to CSV
- Responsive design with TailwindCSS
- Loading states and error handling

## Setup

1. Clone this repository
2. Copy `env.example` to `.env` and add your OCR.Space API key:
   ```
   VITE_OCR_API_KEY=your_actual_api_key_here
   ```
3. Get your free API key from [OCR.Space](https://ocr.space/ocrapi)

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deployment

This project is ready for Netlify deployment:

1. Push to GitHub
2. Connect your repository to Netlify
3. Set the build command: `npm run build`
4. Set the publish directory: `dist`
5. Add your environment variable `VITE_OCR_API_KEY` in Netlify's environment variables section

## Environment Variables

- `VITE_OCR_API_KEY`: Your OCR.Space API key (required)

## Technologies

- React 18
- Vite
- TailwindCSS
- OCR.Space API
