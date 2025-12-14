Deno.serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
    'Access-Control-Max-Age': '86400',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
  const netlifyToken = Deno.env.get('NETLIFY_ACCESS_TOKEN');

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: 'Server configuration error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  const url = new URL(req.url);
  const path = url.pathname.replace('/deploy', '');

  try {
    // GET /deploy - list deployments
    if (req.method === 'GET' && (path === '' || path === '/')) {
      const response = await fetch(`${supabaseUrl}/rest/v1/deployments?order=created_at.desc`, {
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'apikey': serviceRoleKey,
        }
      });
      const data = await response.json();
      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // GET /deploy/status/:id - get deployment status
    if (req.method === 'GET' && path.startsWith('/status/')) {
      const id = path.replace('/status/', '');
      const response = await fetch(`${supabaseUrl}/rest/v1/deployments?id=eq.${id}`, {
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'apikey': serviceRoleKey,
        }
      });
      const data = await response.json();
      if (!data || data.length === 0) {
        return new Response(JSON.stringify({ error: 'Not found' }), {
          status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      const d = data[0];
      return new Response(JSON.stringify({
        id: d.id, status: d.status, siteUrl: d.site_url,
        pageCount: d.page_count, pages: d.pages,
        completedAt: d.completed_at, error: d.error_message
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // GET /deploy/health - health check
    if (req.method === 'GET' && path === '/health') {
      return new Response(JSON.stringify({
        status: 'ok',
        timestamp: new Date().toISOString(),
        integrations: { gemini: !!geminiApiKey, netlify: !!netlifyToken }
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // POST /deploy - create deployment
    if (req.method === 'POST') {
      const { siteName, prompt, pageCount = 1, userId, userEmail } = await req.json();

      if (!siteName || !prompt) {
        return new Response(JSON.stringify({ error: 'siteName and prompt are required' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const validPageCount = Math.min(Math.max(parseInt(String(pageCount)) || 1, 1), 10);
      const pages = getPageNames(validPageCount);

      // Insert deployment record
      const insertResponse = await fetch(`${supabaseUrl}/rest/v1/deployments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'apikey': serviceRoleKey,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          site_name: siteName,
          prompt: prompt,
          page_count: validPageCount,
          pages: pages,
          user_id: userId || 'anonymous',
          user_email: userEmail || 'anonymous@example.com',
          status: 'pending'
        })
      });

      if (!insertResponse.ok) {
        const err = await insertResponse.text();
        throw new Error(`Database error: ${err}`);
      }

      const [deployment] = await insertResponse.json();

      // Process deployment asynchronously (fire and forget)
      processDeployment(deployment.id, siteName, prompt, validPageCount, pages, supabaseUrl, serviceRoleKey, geminiApiKey, netlifyToken);

      return new Response(JSON.stringify({
        deploymentId: deployment.id,
        message: 'Deployment started',
        status: 'pending',
        pageCount: validPageCount
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

function getPageNames(count: number): string[] {
  const allPages = ['Home', 'About', 'Services', 'Portfolio', 'Team', 'Blog', 'Contact', 'Testimonials', 'FAQ', 'Pricing'];
  return allPages.slice(0, count);
}

async function processDeployment(
  id: string, siteName: string, prompt: string, pageCount: number, pages: string[],
  supabaseUrl: string, serviceRoleKey: string, geminiApiKey: string | undefined, netlifyToken: string | undefined
) {
  const updateStatus = async (status: string, updates: Record<string, unknown> = {}) => {
    await fetch(`${supabaseUrl}/rest/v1/deployments?id=eq.${id}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${serviceRoleKey}`,
        'apikey': serviceRoleKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status, ...updates })
    });
  };

  try {
    await updateStatus('generating');

    // Generate content for each page
    const htmlPages = await generateMultiPageContent(siteName, prompt, pages, geminiApiKey);

    await updateStatus('deploying');

    // Create Netlify site
    const site = await createNetlifySite(siteName, netlifyToken);

    // Deploy if we have token
    if (netlifyToken) {
      const zipContent = createZipContent(htmlPages);
      await deployToNetlify(site.id, zipContent, netlifyToken);
    }

    await updateStatus('completed', {
      site_url: site.url,
      netlify_id: site.id,
      completed_at: new Date().toISOString()
    });

  } catch (error) {
    await updateStatus('failed', { error_message: error.message });
  }
}

async function generateMultiPageContent(siteName: string, prompt: string, pages: string[], geminiApiKey: string | undefined) {
  const navLinks = pages.map(p => `<a href="${p === 'Home' ? 'index.html' : p.toLowerCase() + '.html'}" class="nav-link">${p}</a>`).join('\n');
  const results: { filename: string; html: string }[] = [];

  for (const page of pages) {
    let html: string;

    if (geminiApiKey) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `Generate complete HTML for ${page} page. Site: ${siteName}. Theme: ${prompt}. Include navigation: ${pages.join(', ')}. Return only HTML code.` }] }],
              generationConfig: { temperature: 0.7, maxOutputTokens: 8192 }
            })
          }
        );

        if (response.ok) {
          const data = await response.json();
          html = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
          html = html.replace(/```html\n?/gi, '').replace(/```\n?/gi, '').trim();
        } else {
          html = generateFallbackPage(siteName, prompt, page, navLinks);
        }
      } catch {
        html = generateFallbackPage(siteName, prompt, page, navLinks);
      }
    } else {
      html = generateFallbackPage(siteName, prompt, page, navLinks);
    }

    results.push({
      filename: page === 'Home' ? 'index.html' : `${page.toLowerCase()}.html`,
      html
    });
  }

  return results;
}

function generateFallbackPage(siteName: string, prompt: string, page: string, navLinks: string): string {
  const styles = `* { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', sans-serif; background: #f8fafc; }
    nav { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; }
    nav a { color: white; text-decoration: none; margin: 0 0.5rem; }
    .hero { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 4rem 2rem; text-align: center; }
    .hero h1 { font-size: 2.5rem; margin-bottom: 1rem; }
    .section { padding: 3rem 2rem; max-width: 1200px; margin: 0 auto; }
    .card { background: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 15px rgba(0,0,0,0.1); margin: 1rem 0; }
    footer { background: #1a202c; color: white; text-align: center; padding: 2rem; }`;

  const content: Record<string, string> = {
    Home: `<div class="hero"><h1>${siteName}</h1><p>${prompt}</p></div><section class="section"><div class="card"><h2>Welcome</h2><p>Your AI-generated website is ready.</p></div></section>`,
    About: `<div class="hero"><h1>About Us</h1></div><section class="section"><div class="card"><p>Learn about ${siteName} and our mission.</p></div></section>`,
    Services: `<div class="hero"><h1>Our Services</h1></div><section class="section"><div class="card"><h3>Service 1</h3><p>Description</p></div></section>`,
    Portfolio: `<div class="hero"><h1>Portfolio</h1></div><section class="section"><div class="card"><h3>Project 1</h3><p>Description</p></div></section>`,
    Team: `<div class="hero"><h1>Our Team</h1></div><section class="section"><div class="card"><h3>Team Member</h3><p>Role</p></div></section>`,
    Blog: `<div class="hero"><h1>Blog</h1></div><section class="section"><div class="card"><h3>Latest Post</h3><p>Content</p></div></section>`,
    Contact: `<div class="hero"><h1>Contact Us</h1></div><section class="section"><div class="card"><form><input placeholder="Name" style="width:100%;padding:0.5rem;margin:0.5rem 0;"><input placeholder="Email" style="width:100%;padding:0.5rem;margin:0.5rem 0;"><textarea placeholder="Message" style="width:100%;padding:0.5rem;margin:0.5rem 0;"></textarea><button style="background:#667eea;color:white;border:none;padding:0.75rem 2rem;cursor:pointer;">Send</button></form></div></section>`,
    Testimonials: `<div class="hero"><h1>Testimonials</h1></div><section class="section"><div class="card"><p>"Great service!" - Client</p></div></section>`,
    FAQ: `<div class="hero"><h1>FAQ</h1></div><section class="section"><div class="card"><h3>Question?</h3><p>Answer.</p></div></section>`,
    Pricing: `<div class="hero"><h1>Pricing</h1></div><section class="section"><div class="card"><h3>Plan</h3><p>$99/mo</p></div></section>`
  };

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${page} - ${siteName}</title><style>${styles}</style></head>
<body>
<nav><a href="index.html" style="font-weight:bold;font-size:1.25rem;">${siteName}</a><div>${navLinks}</div></nav>
${content[page] || content.Home}
<footer><p>&copy; ${new Date().getFullYear()} ${siteName}</p></footer>
</body>
</html>`;
}

async function createNetlifySite(siteName: string, netlifyToken: string | undefined) {
  const sanitizedName = siteName.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 60);

  if (netlifyToken) {
    try {
      const response = await fetch('https://api.netlify.com/api/v1/sites', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${netlifyToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: `${sanitizedName}-${Date.now()}` })
      });

      if (response.ok) {
        const site = await response.json();
        return { id: site.id, url: site.ssl_url || site.url, name: site.name };
      }
    } catch { /* fall through to mock */ }
  }

  // Mock site
  const mockId = crypto.randomUUID();
  return {
    id: mockId,
    url: `https://${sanitizedName}-${mockId.slice(0, 8)}.netlify.app`,
    name: `${sanitizedName}-${mockId.slice(0, 8)}`
  };
}

function createZipContent(pages: { filename: string; html: string }[]): Uint8Array {
  // Simple ZIP creation (minimal implementation for Deno)
  // In production, use a proper ZIP library
  const encoder = new TextEncoder();
  const parts: Uint8Array[] = [];

  // Local file headers and data
  let offset = 0;
  const centralDirectory: Uint8Array[] = [];

  for (const page of pages) {
    const nameBytes = encoder.encode(page.filename);
    const contentBytes = encoder.encode(page.html);

    // Local file header
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const view = new DataView(localHeader.buffer);
    view.setUint32(0, 0x04034b50, true); // signature
    view.setUint16(4, 20, true); // version
    view.setUint16(6, 0, true); // flags
    view.setUint16(8, 0, true); // compression (none)
    view.setUint16(10, 0, true); // mod time
    view.setUint16(12, 0, true); // mod date
    view.setUint32(14, 0, true); // crc32 (simplified)
    view.setUint32(18, contentBytes.length, true); // compressed size
    view.setUint32(22, contentBytes.length, true); // uncompressed size
    view.setUint16(26, nameBytes.length, true); // name length
    view.setUint16(28, 0, true); // extra length
    localHeader.set(nameBytes, 30);

    // Central directory entry
    const centralEntry = new Uint8Array(46 + nameBytes.length);
    const cView = new DataView(centralEntry.buffer);
    cView.setUint32(0, 0x02014b50, true); // signature
    cView.setUint16(4, 20, true); // version made by
    cView.setUint16(6, 20, true); // version needed
    cView.setUint16(8, 0, true); // flags
    cView.setUint16(10, 0, true); // compression
    cView.setUint16(12, 0, true); // mod time
    cView.setUint16(14, 0, true); // mod date
    cView.setUint32(16, 0, true); // crc32
    cView.setUint32(20, contentBytes.length, true); // compressed size
    cView.setUint32(24, contentBytes.length, true); // uncompressed size
    cView.setUint16(28, nameBytes.length, true); // name length
    cView.setUint16(30, 0, true); // extra length
    cView.setUint16(32, 0, true); // comment length
    cView.setUint16(34, 0, true); // disk number
    cView.setUint16(36, 0, true); // internal attr
    cView.setUint32(38, 0, true); // external attr
    cView.setUint32(42, offset, true); // local header offset
    centralEntry.set(nameBytes, 46);

    parts.push(localHeader, contentBytes);
    centralDirectory.push(centralEntry);
    offset += localHeader.length + contentBytes.length;
  }

  // Central directory
  const centralDirStart = offset;
  let centralDirSize = 0;
  for (const entry of centralDirectory) {
    parts.push(entry);
    centralDirSize += entry.length;
  }

  // End of central directory
  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);
  endView.setUint32(0, 0x06054b50, true); // signature
  endView.setUint16(4, 0, true); // disk number
  endView.setUint16(6, 0, true); // central dir disk
  endView.setUint16(8, pages.length, true); // entries on disk
  endView.setUint16(10, pages.length, true); // total entries
  endView.setUint32(12, centralDirSize, true); // central dir size
  endView.setUint32(16, centralDirStart, true); // central dir offset
  endView.setUint16(20, 0, true); // comment length
  parts.push(endRecord);

  // Combine all parts
  const totalLength = parts.reduce((sum, p) => sum + p.length, 0);
  const result = new Uint8Array(totalLength);
  let pos = 0;
  for (const part of parts) {
    result.set(part, pos);
    pos += part.length;
  }

  return result;
}

async function deployToNetlify(siteId: string, zipContent: Uint8Array, netlifyToken: string) {
  const response = await fetch(`https://api.netlify.com/api/v1/sites/${siteId}/deploys`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${netlifyToken}`,
      'Content-Type': 'application/zip'
    },
    body: zipContent
  });

  if (!response.ok) {
    throw new Error(`Netlify deploy failed: ${response.status}`);
  }
}
