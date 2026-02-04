# Asahi Sherpa - Portfolio Website

A modern, accessible, and performant portfolio website built with Next.js, TypeScript, and Tailwind CSS.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

## 📁 Project Structure

```
portfolio/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── layout.tsx          # Root layout with theme provider
│   │   ├── page.tsx            # Home page
│   │   ├── projects/page.tsx   # Projects page
│   │   ├── resume/page.tsx     # Resume page
│   │   ├── about/page.tsx      # About page
│   │   ├── contact/page.tsx    # Contact page
│   │   └── globals.css         # Global styles
│   ├── components/             # Reusable components
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── ThemeProvider.tsx
│   │   ├── ThemeToggle.tsx
│   │   ├── ProjectCard.tsx
│   │   ├── ProjectGrid.tsx
│   │   ├── SectionHeader.tsx
│   │   └── Badge.tsx
│   └── content/
│       └── siteData.ts         # Single source of truth for all content
├── public/                     # Static assets
│   ├── resume.pdf              # Your resume PDF
│   ├── headshot.jpg            # Your headshot
│   └── projects/               # Project screenshots
│       ├── winning-xi.png
│       ├── whos-that.png
│       └── quickquant.png
└── [config files]
```

## ✏️ How to Update Content

### Add a New Project (60 seconds)

1. Open `src/content/siteData.ts`
2. Add a new object to the `projects` array:

```typescript
{
  title: "Project Name",
  slug: "project-slug",
  tagline: "One-line description",
  description: "Full description of the project...",
  techTags: ["React", "TypeScript", "API"],
  metrics: "Key metric • Another metric",
  founderCare: "Why founders should care about this in 1 line",
  imagePath: "/projects/project-slug.png",
  githubUrl: "https://github.com/username/repo",
  demoUrl: "https://demo-url.com", // Optional
  featured: true, // Shows on home page
}
```

3. Add project image to `public/projects/project-slug.png`
4. Save and refresh - done!

### Update Personal Info

Edit `src/content/siteData.ts` → `personal` object:
- Name, headline, tagline, intro
- Email, GitHub, LinkedIn, Twitter links
- Resume path, headshot path

### Add/Remove Pages

To add a new page:
1. Create `src/app/new-page/page.tsx`
2. Add route to `siteData.nav` array
3. Page automatically appears in navigation

### Update Theme Colors

Edit `tailwind.config.js` → `theme.extend.colors.accent`

## 🎨 Asset Guidelines

### Images
- **Headshot**: 800x800px minimum, square aspect ratio
- **Project screenshots**: 1200x800px recommended
- **Format**: PNG or JPG
- **Optimization**: Use tools like TinyPNG before adding

### Resume
- Save as `public/resume.pdf`
- Keep file size under 2MB
- Ensure it's ADA compliant

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. Push code to GitHub
2. Visit [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Select your GitHub repository
5. Vercel auto-detects Next.js - click "Deploy"
6. Done! Your site is live.

### Custom Domain

1. In Vercel dashboard, go to Settings → Domains
2. Add your custom domain (e.g., `asahisherpa.com`)
3. Update DNS records as instructed by Vercel
4. SSL certificate is automatically provisioned

### Environment Variables

No environment variables needed for basic deployment.

For analytics or form services:
1. Add variables in Vercel dashboard → Settings → Environment Variables
2. Prefix with `NEXT_PUBLIC_` to expose to browser

## 🛠️ Development Commands

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## ♿ Accessibility Features

- Semantic HTML throughout
- Keyboard navigation support
- ARIA labels on interactive elements
- Visible focus states
- Color contrast ratios meet WCAG AA standards
- Reduced motion support via CSS

## 🎯 Performance Optimizations

- Lightweight bundle (no heavy libraries)
- Next.js Image optimization
- CSS-only animations
- Minimal JavaScript
- Static generation where possible

## 📝 Content Management Tips

### Best Practices
- Keep project descriptions under 150 words
- Use action verbs in metrics ("Processed 1K+ articles/day" not "Can process...")
- Tech tags: limit to 4-6 most relevant
- Featured projects: showcase your best 3 works

### Writing Style
- Be specific with numbers and metrics
- Focus on impact, not just features
- Write for skimmers (headlines, bullets matter)
- Avoid jargon unless target audience uses it

## 🔧 Customization

### Changing Fonts
1. Edit `src/app/layout.tsx`
2. Import new Google Font
3. Apply to className in layout

### Adding Animations
1. Define keyframes in `tailwind.config.js`
2. Use in components via className
3. Respect `prefers-reduced-motion`

### Contact Form Integration
To use a form service (Formspree, Basin, Web3Forms):
1. Sign up for service and get endpoint
2. Create form component in `src/components/ContactForm.tsx`
3. Replace mailto link in `src/app/contact/page.tsx`

## 🐛 Troubleshooting

**Images not loading?**
- Check file paths (case-sensitive)
- Ensure images are in `public/` directory
- Verify Next.js Image component src paths

**Theme toggle not working?**
- Clear browser localStorage
- Check browser console for hydration errors

**Build fails?**
- Run `npm run build` locally first
- Check TypeScript errors
- Verify all imports are correct

## 📄 License

This is a personal portfolio template. Feel free to fork and customize for your own use.

## 🤝 Support

Questions? Reach out:
- Email: asahi@example.com
- GitHub Issues: [Create an issue](https://github.com/asahisherpa/portfolio/issues)

---

Built with ⚡ by Asahi Sherpa
