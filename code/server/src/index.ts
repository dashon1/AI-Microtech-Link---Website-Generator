import express, { Request, Response } from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import archiver from 'archiver';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, '../data/deployments.json');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const NETLIFY_ACCESS_TOKEN = process.env.NETLIFY_ACCESS_TOKEN;

// Ensure data directory exists
if (!fs.existsSync(path.dirname(DATA_FILE))) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
}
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
  pageCount: number;
  pages: string[];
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
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function writeDeployments(data: DeploymentsData): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Page configurations for multi-page sites
const PAGE_CONFIGS: Record<number, { name: string; title: string; description: string }[]> = {
  1: [{ name: 'index', title: 'Home', description: 'Main landing page' }],
  3: [
    { name: 'index', title: 'Home', description: 'Main landing page with hero and overview' },
    { name: 'about', title: 'About', description: 'About us page with company info and team' },
    { name: 'contact', title: 'Contact', description: 'Contact page with form and location' }
  ],
  5: [
    { name: 'index', title: 'Home', description: 'Main landing page with hero section' },
    { name: 'about', title: 'About', description: 'About us with company story' },
    { name: 'services', title: 'Services', description: 'Services or products offered' },
    { name: 'portfolio', title: 'Portfolio', description: 'Work samples or case studies' },
    { name: 'contact', title: 'Contact', description: 'Contact form and information' }
  ],
  7: [
    { name: 'index', title: 'Home', description: 'Main landing page' },
    { name: 'about', title: 'About', description: 'Company information' },
    { name: 'services', title: 'Services', description: 'Services offered' },
    { name: 'portfolio', title: 'Portfolio', description: 'Work showcase' },
    { name: 'team', title: 'Team', description: 'Team members' },
    { name: 'blog', title: 'Blog', description: 'News and articles' },
    { name: 'contact', title: 'Contact', description: 'Contact information' }
  ]
};

function getPageConfigs(count: number) {
  if (PAGE_CONFIGS[count]) return PAGE_CONFIGS[count];
  // Custom count - generate configs
  const pages = [{ name: 'index', title: 'Home', description: 'Main landing page' }];
  const extras = ['about', 'services', 'portfolio', 'team', 'blog', 'testimonials', 'faq', 'pricing', 'features'];
  for (let i = 1; i < count && i <= extras.length; i++) {
    pages.push({ 
      name: extras[i-1], 
      title: extras[i-1].charAt(0).toUpperCase() + extras[i-1].slice(1),
      description: `${extras[i-1]} page content`
    });
  }
  return pages;
}

// ============ MULTI-PAGE AI CONTENT GENERATION ============

interface PageContent {
  filename: string;
  html: string;
}

async function generateMultiPageContent(prompt: string, siteName: string, pageCount: number): Promise<PageContent[]> {
  const configs = getPageConfigs(pageCount);
  
  if (GEMINI_API_KEY) {
    try {
      return await generateWithGemini(prompt, siteName, configs);
    } catch (error) {
      console.error('Gemini API error, using fallback:', error);
    }
  }
  
  return generateFallbackMultiPage(prompt, siteName, configs);
}

async function generateWithGemini(prompt: string, siteName: string, configs: typeof PAGE_CONFIGS[1]): Promise<PageContent[]> {
  const pages: PageContent[] = [];
  const navLinks = configs.map(c => `<a href="${c.name === 'index' ? 'index.html' : c.name + '.html'}">${c.title}</a>`).join(' | ');
  
  for (const config of configs) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Generate a complete HTML page for a multi-page website.
              
Site Name: ${siteName}
Page: ${config.title} (${config.description})
Overall Theme: ${prompt}
Navigation Links: ${navLinks}

Requirements:
- Return ONLY complete HTML starting with <!DOCTYPE html>
- Include inline CSS with consistent styling across all pages
- Include navigation bar with links to: ${configs.map(c => c.title).join(', ')}
- Make it responsive and modern with gradients and shadows
- This is the ${config.title} page - content should match ${config.description}
- Use consistent color scheme and typography
- NO markdown, NO explanations - pure HTML only`
            }]
          }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 8192 }
        })
      }
    );

    if (!response.ok) throw new Error(`Gemini API error: ${response.status}`);
    
    const data = await response.json() as any;
    let html = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    html = html.replace(/```html\n?/gi, '').replace(/```\n?/gi, '').trim();
    
    pages.push({
      filename: config.name === 'index' ? 'index.html' : `${config.name}.html`,
      html
    });
  }
  
  return pages;
}

function generateFallbackMultiPage(prompt: string, siteName: string, configs: typeof PAGE_CONFIGS[1]): PageContent[] {
  const navLinks = configs.map(c => 
    `<a href="${c.name === 'index' ? 'index.html' : c.name + '.html'}" class="nav-link">${c.title}</a>`
  ).join('\n          ');

  const baseStyles = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', sans-serif; background: #f8fafc; color: #1a202c; }
    nav { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 1rem 2rem; }
    nav .container { max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; }
    nav .logo { color: white; font-size: 1.5rem; font-weight: bold; text-decoration: none; }
    nav .nav-links { display: flex; gap: 1.5rem; }
    .nav-link { color: white; text-decoration: none; opacity: 0.9; transition: opacity 0.2s; }
    .nav-link:hover { opacity: 1; }
    .hero { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 5rem 2rem; text-align: center; }
    .hero h1 { font-size: 3rem; margin-bottom: 1rem; }
    .hero p { font-size: 1.25rem; opacity: 0.9; max-width: 600px; margin: 0 auto; }
    .section { padding: 4rem 2rem; max-width: 1200px; margin: 0 auto; }
    .section h2 { font-size: 2rem; margin-bottom: 2rem; text-align: center; color: #667eea; }
    .card-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; }
    .card { background: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
    .card h3 { color: #667eea; margin-bottom: 1rem; }
    .btn { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 0.75rem 2rem; border-radius: 0.5rem; text-decoration: none; margin-top: 1rem; }
    footer { background: #1a202c; color: white; text-align: center; padding: 2rem; margin-top: 4rem; }
    .form-group { margin-bottom: 1.5rem; }
    .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 500; }
    .form-group input, .form-group textarea { width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; }
    .team-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 2rem; }
    .team-member { text-align: center; }
    .team-member .avatar { width: 120px; height: 120px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 50%; margin: 0 auto 1rem; display: flex; align-items: center; justify-content: center; color: white; font-size: 2rem; }
  `;

  const pageContents: Record<string, string> = {
    index: `
    <div class="hero">
      <h1>${siteName}</h1>
      <p>${prompt}</p>
      <a href="about.html" class="btn" style="margin-top: 2rem;">Learn More</a>
    </div>
    <section class="section">
      <h2>Welcome</h2>
      <div class="card-grid">
        <div class="card"><h3>Quality</h3><p>We deliver exceptional quality in everything we do.</p></div>
        <div class="card"><h3>Innovation</h3><p>Constantly pushing boundaries with creative solutions.</p></div>
        <div class="card"><h3>Support</h3><p>24/7 support to help you succeed.</p></div>
      </div>
    </section>`,
    about: `
    <div class="hero" style="padding: 3rem 2rem;">
      <h1>About Us</h1>
      <p>Learn more about our story and mission</p>
    </div>
    <section class="section">
      <h2>Our Story</h2>
      <div class="card" style="max-width: 800px; margin: 0 auto;">
        <p style="line-height: 1.8; margin-bottom: 1rem;">Founded with a vision to transform ideas into reality, ${siteName} has been at the forefront of innovation. Our journey began with a simple belief: that great things happen when passion meets purpose.</p>
        <p style="line-height: 1.8;">Today, we continue to push boundaries, delivering excellence in ${prompt.toLowerCase()}. Our team of dedicated professionals works tirelessly to exceed expectations and create lasting impact.</p>
      </div>
    </section>`,
    services: `
    <div class="hero" style="padding: 3rem 2rem;">
      <h1>Our Services</h1>
      <p>What we offer</p>
    </div>
    <section class="section">
      <h2>Services</h2>
      <div class="card-grid">
        <div class="card"><h3>Consulting</h3><p>Expert guidance to help you navigate challenges and opportunities.</p><a href="contact.html" class="btn">Get Started</a></div>
        <div class="card"><h3>Development</h3><p>Custom solutions built with cutting-edge technology.</p><a href="contact.html" class="btn">Get Started</a></div>
        <div class="card"><h3>Strategy</h3><p>Data-driven strategies for sustainable growth.</p><a href="contact.html" class="btn">Get Started</a></div>
      </div>
    </section>`,
    portfolio: `
    <div class="hero" style="padding: 3rem 2rem;">
      <h1>Our Work</h1>
      <p>Featured projects and case studies</p>
    </div>
    <section class="section">
      <h2>Portfolio</h2>
      <div class="card-grid">
        <div class="card"><h3>Project Alpha</h3><p>A comprehensive digital transformation initiative.</p></div>
        <div class="card"><h3>Project Beta</h3><p>Innovative solution for modern challenges.</p></div>
        <div class="card"><h3>Project Gamma</h3><p>Award-winning creative campaign.</p></div>
      </div>
    </section>`,
    team: `
    <div class="hero" style="padding: 3rem 2rem;">
      <h1>Our Team</h1>
      <p>Meet the people behind ${siteName}</p>
    </div>
    <section class="section">
      <div class="team-grid">
        <div class="team-member"><div class="avatar">JD</div><h3>John Doe</h3><p>CEO & Founder</p></div>
        <div class="team-member"><div class="avatar">JS</div><h3>Jane Smith</h3><p>CTO</p></div>
        <div class="team-member"><div class="avatar">MJ</div><h3>Mike Johnson</h3><p>Design Lead</p></div>
        <div class="team-member"><div class="avatar">SW</div><h3>Sarah Wilson</h3><p>Marketing Director</p></div>
      </div>
    </section>`,
    blog: `
    <div class="hero" style="padding: 3rem 2rem;">
      <h1>Blog</h1>
      <p>Latest news and insights</p>
    </div>
    <section class="section">
      <h2>Recent Posts</h2>
      <div class="card-grid">
        <div class="card"><h3>Getting Started Guide</h3><p>Everything you need to know to begin your journey.</p><a href="#" class="btn">Read More</a></div>
        <div class="card"><h3>Industry Trends 2024</h3><p>What to expect in the coming year.</p><a href="#" class="btn">Read More</a></div>
        <div class="card"><h3>Success Stories</h3><p>How our clients achieved their goals.</p><a href="#" class="btn">Read More</a></div>
      </div>
    </section>`,
    contact: `
    <div class="hero" style="padding: 3rem 2rem;">
      <h1>Contact Us</h1>
      <p>Get in touch with our team</p>
    </div>
    <section class="section">
      <div class="card" style="max-width: 600px; margin: 0 auto;">
        <h2 style="margin-bottom: 2rem;">Send a Message</h2>
        <form>
          <div class="form-group"><label>Name</label><input type="text" placeholder="Your name"></div>
          <div class="form-group"><label>Email</label><input type="email" placeholder="your@email.com"></div>
          <div class="form-group"><label>Message</label><textarea rows="4" placeholder="Your message"></textarea></div>
          <button type="submit" class="btn" style="width: 100%; border: none; cursor: pointer;">Send Message</button>
        </form>
      </div>
    </section>`,
    testimonials: `
    <div class="hero" style="padding: 3rem 2rem;">
      <h1>Testimonials</h1>
      <p>What our clients say</p>
    </div>
    <section class="section">
      <div class="card-grid">
        <div class="card"><p style="font-style: italic;">"Exceptional service and results!"</p><p style="margin-top: 1rem; color: #667eea;">- Client A</p></div>
        <div class="card"><p style="font-style: italic;">"Transformed our business completely."</p><p style="margin-top: 1rem; color: #667eea;">- Client B</p></div>
      </div>
    </section>`,
    faq: `
    <div class="hero" style="padding: 3rem 2rem;">
      <h1>FAQ</h1>
      <p>Frequently asked questions</p>
    </div>
    <section class="section">
      <div class="card" style="max-width: 800px; margin: 0 auto;">
        <div style="margin-bottom: 2rem;"><h3>How do I get started?</h3><p>Simply contact us and we'll guide you through the process.</p></div>
        <div style="margin-bottom: 2rem;"><h3>What are your rates?</h3><p>Our pricing varies based on project scope. Contact us for a quote.</p></div>
        <div><h3>Do you offer support?</h3><p>Yes, we provide 24/7 support for all our clients.</p></div>
      </div>
    </section>`,
    pricing: `
    <div class="hero" style="padding: 3rem 2rem;">
      <h1>Pricing</h1>
      <p>Plans for every need</p>
    </div>
    <section class="section">
      <div class="card-grid">
        <div class="card" style="text-align: center;"><h3>Starter</h3><p style="font-size: 2rem; color: #667eea; margin: 1rem 0;">$29/mo</p><p>Perfect for small projects</p><a href="contact.html" class="btn">Choose</a></div>
        <div class="card" style="text-align: center; border: 2px solid #667eea;"><h3>Professional</h3><p style="font-size: 2rem; color: #667eea; margin: 1rem 0;">$99/mo</p><p>For growing businesses</p><a href="contact.html" class="btn">Choose</a></div>
        <div class="card" style="text-align: center;"><h3>Enterprise</h3><p style="font-size: 2rem; color: #667eea; margin: 1rem 0;">Custom</p><p>Tailored solutions</p><a href="contact.html" class="btn">Contact</a></div>
      </div>
    </section>`,
    features: `
    <div class="hero" style="padding: 3rem 2rem;">
      <h1>Features</h1>
      <p>What makes us different</p>
    </div>
    <section class="section">
      <div class="card-grid">
        <div class="card"><h3>Fast Performance</h3><p>Optimized for speed and efficiency.</p></div>
        <div class="card"><h3>Secure</h3><p>Enterprise-grade security built in.</p></div>
        <div class="card"><h3>Scalable</h3><p>Grows with your business needs.</p></div>
        <div class="card"><h3>Support</h3><p>24/7 dedicated assistance.</p></div>
      </div>
    </section>`
  };

  return configs.map(config => {
    const content = pageContents[config.name] || pageContents.index;
    return {
      filename: config.name === 'index' ? 'index.html' : `${config.name}.html`,
      html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.title} - ${siteName}</title>
  <style>${baseStyles}</style>
</head>
<body>
  <nav>
    <div class="container">
      <a href="index.html" class="logo">${siteName}</a>
      <div class="nav-links">
        ${navLinks}
      </div>
    </div>
  </nav>
  ${content}
  <footer>
    <p>&copy; ${new Date().getFullYear()} ${siteName}. Generated by AI Website Generator.</p>
  </footer>
</body>
</html>`
    };
  });
}

// ============ NETLIFY API ============

interface NetlifySite { id: string; url: string; name: string; }

async function createNetlifySite(siteName: string): Promise<NetlifySite> {
  if (!NETLIFY_ACCESS_TOKEN) {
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
      body: JSON.stringify({ name: `${sanitizedName}-${Date.now()}` })
    });

    if (!response.ok) throw new Error(`Netlify API error: ${response.status}`);
    const site = await response.json() as any;
    return { id: site.id, url: site.ssl_url || site.url, name: site.name };
  } catch (error) {
    console.error('Netlify error:', error);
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

async function deployToNetlify(siteId: string, zipBuffer: Buffer): Promise<void> {
  if (!NETLIFY_ACCESS_TOKEN) return;

  const response = await fetch(`https://api.netlify.com/api/v1/sites/${siteId}/deploys`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${NETLIFY_ACCESS_TOKEN}`,
      'Content-Type': 'application/zip'
    },
    body: zipBuffer
  });

  if (!response.ok) throw new Error(`Netlify deploy error: ${response.status}`);
}

// ============ ZIP CREATION ============

async function createMultiPageZip(pages: PageContent[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    archive.on('data', (chunk: Buffer) => chunks.push(chunk));
    archive.on('end', () => resolve(Buffer.concat(chunks)));
    archive.on('error', reject);
    
    pages.forEach(page => archive.append(page.html, { name: page.filename }));
    archive.finalize();
  });
}

// ============ API ENDPOINTS ============

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    integrations: { gemini: !!GEMINI_API_KEY, netlify: !!NETLIFY_ACCESS_TOKEN }
  });
});

app.get('/api/deployments', (_req: Request, res: Response) => {
  try {
    res.json(readDeployments().deployments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read deployments' });
  }
});

app.get('/api/deployments/:id', (req: Request, res: Response) => {
  try {
    const deployment = readDeployments().deployments.find(d => d.id === req.params.id);
    if (!deployment) return res.status(404).json({ error: 'Deployment not found' });
    res.json(deployment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read deployment' });
  }
});

app.post('/api/deploy', async (req: Request, res: Response) => {
  const { siteName, prompt, pageCount = 1, userId, userEmail } = req.body;

  if (!siteName || !prompt) {
    return res.status(400).json({ error: 'siteName and prompt are required' });
  }

  const validPageCount = Math.min(Math.max(parseInt(pageCount) || 1, 1), 10);
  const deploymentId = uuidv4();
  const data = readDeployments();
  const configs = getPageConfigs(validPageCount);

  const deployment: Deployment = {
    id: deploymentId,
    siteName,
    siteUrl: '',
    prompt,
    pageCount: validPageCount,
    pages: configs.map(c => c.title),
    userId: userId || 'anonymous',
    userEmail: userEmail || 'anonymous@example.com',
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  data.deployments.push(deployment);
  writeDeployments(data);

  res.json({ deploymentId, message: 'Deployment started', status: 'pending', pageCount: validPageCount });

  processDeployment(deploymentId, siteName, prompt, validPageCount);
});

async function processDeployment(deploymentId: string, siteName: string, prompt: string, pageCount: number) {
  const updateStatus = (status: Deployment['status'], updates: Partial<Deployment> = {}) => {
    const data = readDeployments();
    const idx = data.deployments.findIndex(d => d.id === deploymentId);
    if (idx !== -1) {
      data.deployments[idx] = { ...data.deployments[idx], status, ...updates };
      writeDeployments(data);
    }
  };

  try {
    console.log(`[${deploymentId}] Generating ${pageCount} pages...`);
    updateStatus('generating');
    const pages = await generateMultiPageContent(prompt, siteName, pageCount);
    console.log(`[${deploymentId}] Generated ${pages.length} pages`);

    console.log(`[${deploymentId}] Creating ZIP...`);
    const zipBuffer = await createMultiPageZip(pages);
    console.log(`[${deploymentId}] ZIP created (${zipBuffer.length} bytes)`);

    console.log(`[${deploymentId}] Creating Netlify site...`);
    updateStatus('deploying');
    const site = await createNetlifySite(siteName);
    console.log(`[${deploymentId}] Site: ${site.name}`);

    if (NETLIFY_ACCESS_TOKEN) {
      console.log(`[${deploymentId}] Deploying...`);
      await deployToNetlify(site.id, zipBuffer);
    }

    updateStatus('completed', {
      siteUrl: site.url,
      netlifyId: site.id,
      completedAt: new Date().toISOString()
    });
    console.log(`[${deploymentId}] Completed: ${site.url}`);

  } catch (error) {
    console.error(`[${deploymentId}] Failed:`, error);
    updateStatus('failed', { error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

app.get('/api/deploy/:id/status', (req: Request, res: Response) => {
  try {
    const deployment = readDeployments().deployments.find(d => d.id === req.params.id);
    if (!deployment) return res.status(404).json({ error: 'Deployment not found' });
    res.json({
      id: deployment.id,
      status: deployment.status,
      siteUrl: deployment.siteUrl,
      pageCount: deployment.pageCount,
      pages: deployment.pages,
      completedAt: deployment.completedAt,
      error: deployment.error
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get status' });
  }
});

app.delete('/api/deployments/:id', (req: Request, res: Response) => {
  try {
    const data = readDeployments();
    const idx = data.deployments.findIndex(d => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Deployment not found' });
    data.deployments.splice(idx, 1);
    writeDeployments(data);
    res.json({ message: 'Deployment deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete deployment' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Gemini API: ${GEMINI_API_KEY ? 'Configured' : 'Using fallback'}`);
  console.log(`Netlify API: ${NETLIFY_ACCESS_TOKEN ? 'Configured' : 'Using mock'}`);
});
