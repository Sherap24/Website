#!/bin/bash

# Create public directory structure
mkdir -p public/projects

# Create placeholder SVGs for images
# Headshot placeholder
cat > public/headshot.jpg << 'EOF'
<!-- This is a placeholder. Replace with actual headshot.jpg (800x800px recommended) -->
EOF

# Project placeholders
cat > public/projects/winning-xi.png << 'EOF'
<!-- This is a placeholder. Replace with actual project screenshot (1200x800px recommended) -->
EOF

cat > public/projects/whos-that.png << 'EOF'
<!-- This is a placeholder. Replace with actual project screenshot (1200x800px recommended) -->
EOF

cat > public/projects/quickquant.png << 'EOF'
<!-- This is a placeholder. Replace with actual project screenshot (1200x800px recommended) -->
EOF

# Resume placeholder
cat > public/resume.pdf << 'EOF'
%PDF-1.4
% Placeholder PDF - Replace with actual resume
EOF

echo "✅ Placeholder files created in /public"
echo ""
echo "⚠️  IMPORTANT: Replace these placeholders with actual files:"
echo "   - public/headshot.jpg (800x800px)"
echo "   - public/resume.pdf (your actual resume)"
echo "   - public/projects/*.png (1200x800px project screenshots)"
