#!/usr/bin/env node

/**
 * Convert markdown files to styled HTML pages
 */

const fs = require('fs');
const path = require('path');

// Simple markdown to HTML converter (basic implementation)
function markdownToHTML(markdown) {
  let html = markdown;
  
  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Italic
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  // Code blocks
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>');
  
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // Links
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');
  
  // Lists
  html = html.replace(/^\* (.*$)/gim, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
  
  // Tables (basic)
  html = html.replace(/\|(.+)\|/g, function(match) {
    const cells = match.split('|').filter(c => c.trim());
    return '<tr>' + cells.map(c => `<td>${c.trim()}</td>`).join('') + '</tr>';
  });
  html = html.replace(/(<tr>.*<\/tr>)/s, '<table>$1</table>');
  
  // Paragraphs
  html = html.split('\n\n').map(p => {
    if (!p.match(/^<[h|ul|ol|pre|table]/)) {
      return `<p>${p}</p>`;
    }
    return p;
  }).join('\n');
  
  return html;
}

function createHTMLPage(title, content, filename) {
  const template = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - D0 Referral Campaign</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <nav class="nav">
    <div class="nav-container">
      <a href="index.html" class="nav-logo">← D0 Referral</a>
      <div class="nav-links">
        <a href="executive-summary.html">Summary</a>
        <a href="spec.html">Spec</a>
        <a href="implementation.html">Plan</a>
        <a href="quickstart.html">Start</a>
      </div>
    </div>
  </nav>

  <div class="doc-container">
    <article class="doc-content">
      ${content}
    </article>
  </div>

  <footer class="footer">
    <p>D0 Referral Campaign • <a href="index.html">Back to Index</a></p>
  </footer>
</body>
</html>`;

  return template;
}

// Convert files
const files = [
  { md: '../EXECUTIVE_SUMMARY.md', html: 'executive-summary.html', title: 'Executive Summary' },
  { md: '../SPEC.md', html: 'spec.html', title: 'Technical Specification' },
  { md: '../IMPLEMENTATION_PLAN.md', html: 'implementation.html', title: 'Implementation Plan' },
  { md: '../QUICKSTART.md', html: 'quickstart.html', title: 'Quick Start Guide' },
  { md: '../README.md', html: 'readme.html', title: 'README' },
];

files.forEach(({ md, html, title }) => {
  try {
    const mdPath = path.join(__dirname, md);
    const htmlPath = path.join(__dirname, html);
    
    const markdown = fs.readFileSync(mdPath, 'utf8');
    const htmlContent = markdownToHTML(markdown);
    const fullHTML = createHTMLPage(title, htmlContent, html);
    
    fs.writeFileSync(htmlPath, fullHTML);
    console.log(`✅ Created ${html}`);
  } catch (err) {
    console.error(`❌ Failed to convert ${md}:`, err.message);
  }
});

console.log('\n✨ Conversion complete!');
