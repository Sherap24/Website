# 🚀 PORTFOLIO SETUP & DEPLOYMENT GUIDE

Complete guide to get your portfolio live in under 15 minutes.

## ⚡ Quick Setup (5 minutes)

### 1. Install Dependencies
```bash
cd portfolio
npm install
```

### 2. Replace Placeholder Assets
You MUST replace these files before deploying:

**Required:**
- `public/headshot.jpg` - Your professional headshot (800x800px)
- `public/resume.pdf` - Your actual resume PDF
- `public/projects/winning-xi.png` - Project screenshot (1200x800px)
- `public/projects/whos-that.png` - Project screenshot (1200x800px)
- `public/projects/quickquant.png` - Project screenshot (1200x800px)

### 3. Update Personal Info
Edit `src/content/siteData.ts`:

```typescript
personal: {
  name: "Your Name",           // Line 3
  email: "you@example.com",    // Line 29
  github: "https://github.com/yourusername",
  linkedin: "https://linkedin.com/in/yourusername",
  twitter: "https://twitter.com/yourusername",
}
```

### 4. Run Locally
```bash
npm run dev
```
Visit http://localhost:3000 - your site is live locally!

---

## 🎨 Customization Guide

### Update Content (Most Common)

**Add a New Project** (60 seconds):
1. Open `src/content/siteData.ts`
2. Add to `projects` array:
```typescript
{
  title: "My New Project",
  slug: "my-new-project",
  tagline: "Short tagline",
  description: "Full description...",
  techTags: ["Tech1", "Tech2"],
  metrics: "Key stat • Another stat",
  founderCare: "Why this matters in 1 line",
  imagePath: "/projects/my-new-project.png",
  githubUrl: "https://github.com/...",
  demoUrl: "",
  featured: true,
}
```
3. Add image to `public/projects/my-new-project.png`

**Update Bio**:
- Edit `siteData.about.bio` (line 79)
- Edit `siteData.personal.intro` (line 17)

**Update Social Links**:
- Edit `siteData.personal` object (lines 29-33)

### Change Colors

Edit `tailwind.config.js`:
```javascript
colors: {
  accent: {
    DEFAULT: '#3b82f6', // Change this
    dark: '#2563eb',    // And this
  },
}
```

Popular alternatives:
- Purple: `#8b5cf6` / `#7c3aed`
- Green: `#10b981` / `#059669`
- Orange: `#f59e0b` / `#d97706`
- Pink: `#ec4899` / `#db2777`

### Change Default Theme

Edit `src/app/layout.tsx` line 47:
```typescript
<ThemeProvider defaultTheme="dark">  // Change to "light" or "system"
```

---

## 🚢 Deploy to Vercel (5 minutes)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/portfolio.git
git push -u origin main
```

### Step 2: Deploy on Vercel
1. Go to https://vercel.com
2. Click "Add New..." → "Project"
3. Import your GitHub repository
4. Click "Deploy" (Vercel auto-detects Next.js)
5. Wait 2-3 minutes
6. Done! Your site is live at `your-project.vercel.app`

### Step 3: Add Custom Domain (Optional)
1. In Vercel dashboard → Settings → Domains
2. Add your domain (e.g., `asahisherpa.com`)
3. Update DNS at your registrar:
   - Type: `A` Record
   - Name: `@`
   - Value: `76.76.21.21`
4. Add CNAME:
   - Name: `www`
   - Value: `cname.vercel-dns.com`
5. Wait 10-60 minutes for DNS propagation
6. SSL automatically provisions

---

## 📝 Content Best Practices

### Writing Project Descriptions
✅ **Good:**
"Built a prediction system that consistently outperforms bookmakers with 10,000+ simulations per tournament."

❌ **Bad:**
"Used Python to create a machine learning model for predicting sports outcomes."

**Why?** The first focuses on impact and scale. The second is vague.

### Metrics That Matter
- Scale: "1,000+ articles/day"
- Speed: "<100ms inference time"
- Accuracy: "Consistently outperforms bookmakers"
- Competition: "2nd place (2 years)"

### Founder Care Lines
Answer: "Why should a busy founder care about this?"

Examples:
- "Real-time recognition from one example—minimal data requirements, maximum deployment flexibility."
- "Production-grade semantic search that scales—fast retrieval matters when markets move in milliseconds."

---

## 🛠️ Advanced Customization

### Add Google Analytics
1. Get GA4 tracking ID
2. Create `src/app/analytics.tsx`:
```typescript
import Script from 'next/script'

export function Analytics() {
  return (
    <>
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX" />
      <Script id="google-analytics">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-XXXXXXXXXX');
        `}
      </Script>
    </>
  )
}
```
3. Import in `layout.tsx`

### Add Contact Form (Formspree)
1. Sign up at https://formspree.io
2. Get your form endpoint
3. Replace mailto in `src/app/contact/page.tsx`:
```typescript
<form action="https://formspree.io/f/YOUR_ID" method="POST">
  <input type="email" name="email" required />
  <textarea name="message" required></textarea>
  <button type="submit">Send</button>
</form>
```

### Add Blog Section
1. Create `src/app/blog/page.tsx`
2. Add to `siteData.nav`
3. Use markdown files or a CMS like Contentful

---

## 🐛 Troubleshooting

**Build errors?**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

**Images not showing?**
- Verify files are in `public/` directory
- Check file names match exactly (case-sensitive)
- Clear browser cache (Cmd/Ctrl + Shift + R)

**Theme toggle not working?**
- Clear browser localStorage
- Check browser console for errors
- Try different browser

**Vercel deployment failed?**
- Check build logs in Vercel dashboard
- Ensure all TypeScript errors are fixed
- Run `npm run build` locally first

---

## ✅ Pre-Launch Checklist

Before sharing your portfolio, verify:

- [ ] All placeholder images replaced
- [ ] Resume PDF uploaded and working
- [ ] Personal info updated (name, email, links)
- [ ] All project links work
- [ ] Mobile responsive (test on phone)
- [ ] Dark mode works correctly
- [ ] No console errors
- [ ] All pages load correctly
- [ ] Forms/contact methods work
- [ ] Meta descriptions set (for SEO)
- [ ] Favicon added (optional)
- [ ] Analytics installed (optional)

---

## 📊 Performance Tips

**Optimize Images:**
```bash
# Use TinyPNG, ImageOptim, or Squoosh
# Target: <500KB per image
```

**Check Performance:**
- Lighthouse in Chrome DevTools
- WebPageTest.org
- GTmetrix

**Target Scores:**
- Performance: 90+
- Accessibility: 95+
- Best Practices: 90+
- SEO: 90+

---

## 🎯 What Makes This Portfolio Stand Out

1. **Content-Driven Architecture**
   - Single file (`siteData.ts`) controls everything
   - Add projects in 60 seconds
   - No scattered content across files

2. **Founder-Focused**
   - "Founder care" lines explain impact
   - Metrics that matter
   - Built for 15-second scanning

3. **Production-Grade**
   - Full TypeScript
   - Mobile-first responsive
   - Accessibility built-in
   - Fast performance

4. **Easy Maintenance**
   - Clear file structure
   - Reusable components
   - Comprehensive documentation

---

## 🆘 Need Help?

**Common Questions:**
- "How do I add a blog?" → See Advanced Customization section
- "Can I change colors?" → Yes! See Change Colors section
- "How do I add more pages?" → Create file in `src/app/page-name/page.tsx`
- "Form integration?" → See Advanced Customization → Contact Form

**Still stuck?**
- Check the README.md
- Google the error message
- Ask ChatGPT/Claude for help with specific errors

---

## 🚀 Go Live!

You're ready to deploy. Remember:

1. Replace placeholder assets
2. Update personal info
3. Test locally (`npm run dev`)
4. Push to GitHub
5. Deploy on Vercel
6. Share your portfolio!

**Your portfolio is now live and ready to impress founders and recruiters. Good luck!** 🎉
