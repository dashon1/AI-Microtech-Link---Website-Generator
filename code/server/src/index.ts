import express, { Request, Response } from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import archiver from 'archiver';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { Readable } from 'stream';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, '../data/deployments.json');
const TEMP_DIR = path.join(__dirname, '../temp');

// Environment variables for API integrations
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const NETLIFY_ACCESS_TOKEN = process.env.NETLIFY_ACCESS_TOKEN;

// Ensure directories exist
[path.dirname(DATA_FILE), TEMP_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Initialize deployments file
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ deployments: [] }, null, 2));
}

app.use(cors());
app.use(express.json());

interface Deployment {
  id: string;
  siteName: string;
  siteUrl: string;
  prompt: string;
  userId: string;
  userEmail: string;
  status: 'pending' | 'generating' | 'deploying' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
  netlifyId?: string;
  error?: string;
}

interface DeploymentsData {
  deployments: Deployment[];
}

function readDeployments(): DeploymentsData {
  const data = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

function writeDeployments(data: DeploymentsData): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ============ GOOGLE GEMINI AI INTEGRATION ============

async function generateAIContent(prompt: string, siteName: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    console.log('No Gemini API key found, using fallback content generation');
    return generateFallbackContent(prompt, siteName);
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Generate a complete, modern, and visually appealing HTML webpage. 
              Site Name: ${siteName}
              Requirements: ${prompt}
              
              IMPORTANT: Return ONLY the complete HTML code, starting with <!DOCTYPE html> and ending with </html>.
              Include inline CSS for styling. Make it responsive and professional.
              Use modern design with gradients, shadows, and clean typography.
              Do NOT include any explanations or markdown - just pure HTML.`
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8192
          }
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    let htmlContent = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Clean up the response - remove markdown code blocks if present
    htmlContent = htmlContent.replace(/```html\n?/gi, '').replace(/```\n?/gi, '').trim();
    
    // Validate it's HTML
    if (!htmlContent.includes('<!DOCTYPE html') && !htmlContent.includes('<html')) {
      throw new Error('Invalid HTML response from Gemini');
    }

    return htmlContent;
  } catch (error) {
    console.error('Gemini API error:', error);
    return generateFallbackContent(prompt, siteName);
  }
}

function generateFallbackContent(prompt: string, siteName: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${siteName}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .container {
      background: white;
      padding: 3rem;
      border-radius: 1rem;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      max-width: 800px;
      width: 90%;
    }
    h1 { color: #1a202c; font-size: 2.5rem; margin-bottom: 1rem; }
    .badge {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 1.5rem;
    }
    p { color: #4a5568; line-height: 1.75; margin-bottom: 1.5rem; }
    .prompt-section {
      background: #f7fafc;
      border-left: 4px solid #667eea;
      padding: 1rem 1.5rem;
      border-radius: 0 0.5rem 0.5rem 0;
    }
    .prompt-label {
      font-size: 0.75rem;
      color: #718096;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.5rem;
    }
    .prompt-text { color: #2d3748; font-style: italic; }
    footer {
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid #e2e8f0;
      text-align: center;
      color: #a0aec0;
      font-size: 0.875rem;
    }
  </style>
</head>
<body>
  <div class="container">
    <span class="badge">AI Generated</span>
    <h1>${siteName}</h1>
    <p>This website was generated using AI technology based on your creative prompt.</p>
    <div class="prompt-section">
      <div class="prompt-label">Generated from prompt:</div>
      <div class="prompt-text">"${prompt}"</div>
    </div>
    <footer>Powered by AI Website Generator</footer>
  </div>
</body>
</html>`;
}

// ============ NETLIFY API INTEGRATION ============

interface NetlifySite {
  id: string;
  url: string;
  name: string;
}

async function createNetlifySite(siteName: string): Promise<NetlifySite> {
  if (!NETLIFY_ACCESS_TOKEN) {
    console.log('No Netlify token found, using mock site creation');
    return createMockSite(siteName);
  }

  try {
    const sanitizedName = siteName.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 60);
    
    const response = await fetch('https://api.netlify.com/api/v1/sites', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${NETLIFY_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: `${sanitizedName}-${Date.now()}`
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Netlify API error: ${response.status} - ${errorText}`);
    }

    const site = await response.json();
    return {
      id: site.id,
      url: site.ssl_url || site.url,
      name: site.name
    };
  } catch (error) {
    console.error('Netlify site creation error:', error);
    return createMockSite(siteName);
  }
}

function createMockSite(siteName: string): NetlifySite {
  const siteId = uuidv4();
  const sanitizedName = siteName.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  return {
    id: siteId,
    url: `https://${sanitizedName}-${siteId.slice(0, 8)}.netlify.app`,
    name: `${sanitizedName}-${siteId.slice(0, 8)}`
  };
}

async function deployToNetlify(siteId: string, zipBuffer: Buffer): Promise<{ deployUrl: string }> {
  if (!NETLIFY_ACCESS_TOKEN) {
    console.log('No Netlify token found, using mock deployment');
    return { deployUrl: '' };
  }

  try {
    const response = await fetch(`https://api.netlify.com/api/v1/sites/${siteId}/deploys`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${NETLIFY_ACCESS_TOKEN}`,
        'Content-Type': 'application/zip'
      },
      body: zipBuffer
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Netlify deploy error: ${response.status} - ${errorText}`);
    }

    const deploy = await response.json();
    return { deployUrl: deploy.ssl_url || deploy.url };
  } catch (error) {
    console.error('Netlify deployment error:', error);
    throw error;
  }
}

// ============ ZIP FILE CREATION ============

async function createZipFromHtml(htmlContent: string, deploymentId: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    archive.on('data', (chunk: Buffer) => chunks.push(chunk));
    archive.on('end', () => resolve(Buffer.concat(chunks)));
    archive.on('error', (err: Error) => reject(err));
    
    // Add index.html to the archive
    archive.append(htmlContent, { name: 'index.html' });
    
    archive.finalize();
  });
}

// ============ API ENDPOINTS ============

// Health check with API status
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    integrations: {
      gemini: !!GEMINI_API_KEY,
      netlify: !!NETLIFY_ACCESS_TOKEN
    }
  });
});

// Get all deployments
app.get('/api/deployments', (req: Request, res: Response) => {
  try {
    const data = readDeployments();
    res.json(data.deployments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read deployments' });
  }
});

// Get deployment by ID
app.get('/api/deployments/:id', (req: Request, res: Response) => {
  try {
    const data = readDeployments();
    const deployment = data.deployments.find(d => d.id === req.params.id);
    if (!deployment) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    res.json(deployment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read deployment' });
  }
});

// Create new deployment (main workflow)
app.post('/api/deploy', async (req: Request, res: Response) => {
  const { siteName, prompt, userId, userEmail } = req.body;

  if (!siteName || !prompt) {
    return res.status(400).json({ error: 'siteName and prompt are required' });
  }

  const deploymentId = uuidv4();
  const data = readDeployments();

  const deployment: Deployment = {
    id: deploymentId,
    siteName,
    siteUrl: '',
    prompt,
    userId: userId || 'anonymous',
    userEmail: userEmail || 'anonymous@example.com',
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  data.deployments.push(deployment);
  writeDeployments(data);

  res.json({ 
    deploymentId, 
    message: 'Deployment started',
    status: 'pending'
  });

  // Process deployment asynchronously
  processDeployment(deploymentId, siteName, prompt);
});

async function processDeployment(deploymentId: string, siteName: string, prompt: string) {
  const updateStatus = (status: Deployment['status'], updates: Partial<Deployment> = {}) => {
    const data = readDeployments();
    const idx = data.deployments.findIndex(d => d.id === deploymentId);
    if (idx !== -1) {
      data.deployments[idx] = { ...data.deployments[idx], status, ...updates };
      writeDeployments(data);
    }
  };

  try {
    // Step 1: Generate AI content
    console.log(`[${deploymentId}] Generating AI content...`);
    updateStatus('generating');
    const htmlContent = await generateAIContent(prompt, siteName);
    console.log(`[${deploymentId}] Content generated (${htmlContent.length} bytes)`);

    // Step 2: Create ZIP file
    console.log(`[${deploymentId}] Creating ZIP archive...`);
    const zipBuffer = await createZipFromHtml(htmlContent, deploymentId);
    console.log(`[${deploymentId}] ZIP created (${zipBuffer.length} bytes)`);

    // Step 3: Create Netlify site
    console.log(`[${deploymentId}] Creating Netlify site...`);
    updateStatus('deploying');
    const site = await createNetlifySite(siteName);
    console.log(`[${deploymentId}] Site created: ${site.name}`);

    // Step 4: Deploy to Netlify
    if (NETLIFY_ACCESS_TOKEN) {
      console.log(`[${deploymentId}] Deploying to Netlify...`);
      const deploy = await deployToNetlify(site.id, zipBuffer);
      console.log(`[${deploymentId}] Deployed successfully`);
    }

    // Step 5: Update deployment record
    updateStatus('completed', {
      siteUrl: site.url,
      netlifyId: site.id,
      completedAt: new Date().toISOString()
    });
    console.log(`[${deploymentId}] Deployment completed: ${site.url}`);

  } catch (error) {
    console.error(`[${deploymentId}] Deployment failed:`, error);
    updateStatus('failed', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
}

// Get deployment status (for polling)
app.get('/api/deploy/:id/status', (req: Request, res: Response) => {
  try {
    const data = readDeployments();
    const deployment = data.deployments.find(d => d.id === req.params.id);
    if (!deployment) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    res.json({
      id: deployment.id,
      status: deployment.status,
      siteUrl: deployment.siteUrl,
      completedAt: deployment.completedAt,
      error: deployment.error
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get status' });
  }
});

// Delete deployment
app.delete('/api/deployments/:id', (req: Request, res: Response) => {
  try {
    const data = readDeployments();
    const idx = data.deployments.findIndex(d => d.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    data.deployments.splice(idx, 1);
    writeDeployments(data);
    res.json({ message: 'Deployment deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete deployment' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Gemini API: ${GEMINI_API_KEY ? 'Configured' : 'Not configured (using fallback)'}`);
  console.log(`Netlify API: ${NETLIFY_ACCESS_TOKEN ? 'Configured' : 'Not configured (using mock)'}`);
});
