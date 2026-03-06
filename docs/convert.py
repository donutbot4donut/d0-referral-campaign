#!/usr/bin/env python3
"""
Convert markdown files to styled HTML pages
"""

import os
import re
from pathlib import Path

def markdown_to_html(markdown_text):
    """Basic markdown to HTML converter"""
    html = markdown_text
    
    # Escape HTML entities
    # html = html.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    
    # Code blocks (must come before inline code)
    html = re.sub(r'```(\w*)\n(.*?)\n```', r'<pre><code class="language-\1">\2</code></pre>', html, flags=re.DOTALL)
    
    # Headers
    html = re.sub(r'^#### (.*?)$', r'<h4>\1</h4>', html, flags=re.MULTILINE)
    html = re.sub(r'^### (.*?)$', r'<h3>\1</h3>', html, flags=re.MULTILINE)
    html = re.sub(r'^## (.*?)$', r'<h2>\1</h2>', html, flags=re.MULTILINE)
    html = re.sub(r'^# (.*?)$', r'<h1>\1</h1>', html, flags=re.MULTILINE)
    
    # Bold
    html = re.sub(r'\*\*(.*?)\*\*', r'<strong>\1</strong>', html)
    
    # Italic
    html = re.sub(r'\*(.*?)\*', r'<em>\1</em>', html)
    
    # Inline code
    html = re.sub(r'`([^`]+)`', r'<code>\1</code>', html)
    
    # Links
    html = re.sub(r'\[(.*?)\]\((.*?)\)', r'<a href="\2">\1</a>', html)
    
    # Unordered lists
    lines = html.split('\n')
    in_list = False
    new_lines = []
    
    for line in lines:
        if re.match(r'^[\*\-] ', line):
            if not in_list:
                new_lines.append('<ul>')
                in_list = True
            new_lines.append(f'<li>{line[2:]}</li>')
        else:
            if in_list:
                new_lines.append('</ul>')
                in_list = False
            new_lines.append(line)
    
    if in_list:
        new_lines.append('</ul>')
    
    html = '\n'.join(new_lines)
    
    # Tables
    table_lines = []
    in_table = False
    new_lines = []
    
    for line in html.split('\n'):
        if '|' in line and line.strip().startswith('|'):
            if not in_table:
                new_lines.append('<table>')
                in_table = True
                # Check if next line is separator
                is_header = True
            
            cells = [c.strip() for c in line.strip('|').split('|')]
            if re.match(r'^[\-\s\|]+$', line):
                # Separator line, skip
                continue
            
            if is_header and in_table:
                new_lines.append('<thead><tr>' + ''.join(f'<th>{c}</th>' for c in cells) + '</tr></thead><tbody>')
                is_header = False
            else:
                new_lines.append('<tr>' + ''.join(f'<td>{c}</td>' for c in cells) + '</tr>')
        else:
            if in_table:
                new_lines.append('</tbody></table>')
                in_table = False
            new_lines.append(line)
    
    if in_table:
        new_lines.append('</tbody></table>')
    
    html = '\n'.join(new_lines)
    
    # Horizontal rules
    html = re.sub(r'^---$', '<hr>', html, flags=re.MULTILINE)
    
    # Paragraphs
    paragraphs = html.split('\n\n')
    formatted = []
    
    for p in paragraphs:
        p = p.strip()
        if p and not any(p.startswith(tag) for tag in ['<h', '<ul', '<ol', '<pre', '<table', '<hr', '<li']):
            formatted.append(f'<p>{p}</p>')
        else:
            formatted.append(p)
    
    return '\n\n'.join(formatted)

def create_html_page(title, content):
    """Create full HTML page"""
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title} - D0 Referral Campaign</title>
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
      {content}
    </article>
  </div>

  <footer class="footer">
    <p>D0 Referral Campaign • <a href="index.html">Back to Index</a></p>
  </footer>
</body>
</html>'''

def main():
    docs_dir = Path(__file__).parent
    parent_dir = docs_dir.parent
    
    files = [
        ('EXECUTIVE_SUMMARY.md', 'executive-summary.html', 'Executive Summary'),
        ('SPEC.md', 'spec.html', 'Technical Specification'),
        ('IMPLEMENTATION_PLAN.md', 'implementation.html', 'Implementation Plan'),
        ('QUICKSTART.md', 'quickstart.html', 'Quick Start Guide'),
        ('README.md', 'readme.html', 'README'),
    ]
    
    for md_file, html_file, title in files:
        md_path = parent_dir / md_file
        html_path = docs_dir / html_file
        
        try:
            with open(md_path, 'r', encoding='utf-8') as f:
                markdown = f.read()
            
            html_content = markdown_to_html(markdown)
            full_html = create_html_page(title, html_content)
            
            with open(html_path, 'w', encoding='utf-8') as f:
                f.write(full_html)
            
            print(f'✅ Created {html_file}')
        except Exception as e:
            print(f'❌ Failed to convert {md_file}: {e}')
    
    print('\n✨ Conversion complete!')

if __name__ == '__main__':
    main()
