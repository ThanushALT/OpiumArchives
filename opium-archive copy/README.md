# OPIUM ARCHIVE

A dark, mysterious, and minimalistic website for showcasing clothing designs inspired by the underground aesthetic of Playboi Carti, Ken Carson, and the Opium collective.

## 🎨 Features

- **Dark Theme**: Deep blacks and grays with subtle purple accents
- **Minimalistic Design**: Clean, uncluttered interface focusing on your designs
- **Responsive Layout**: Works perfectly on desktop, tablet, and mobile devices
- **Interactive Gallery**: Filterable showcase of your clothing designs
- **Smooth Animations**: Subtle hover effects and scroll animations
- **Modern Typography**: Clean, readable fonts with proper spacing

## 🚀 Getting Started

1. **Open the website**: Simply open `index.html` in your web browser
2. **Customize content**: Edit the HTML file to add your actual clothing designs
3. **Replace placeholder images**: Add your design images to replace the placeholder content
4. **Update contact information**: Modify the contact section with your details

## 📁 File Structure

```
opium-archive/
├── index.html          # Main HTML structure
├── styles.css          # Dark theme styling and responsive design
├── script.js           # Interactive functionality and animations
└── README.md           # This file
```

## 🎯 Customization Guide

### Adding Your Clothing Designs

1. **Replace placeholder images** in the gallery section:
   ```html
   <div class="placeholder-image">
       <span class="placeholder-text">HOODIE DESIGN</span>
   </div>
   ```
   
   Replace with:
   ```html
   <div class="item-image">
       <img src="path/to/your/design.jpg" alt="Your Design">
   </div>
   ```

2. **Update gallery items** with your actual designs:
   - Change titles in `.item-title`
   - Update descriptions in `.item-description`
   - Modify categories in `data-category` attributes

### Color Scheme Customization

The website uses CSS custom properties for easy color customization. Edit these in `styles.css`:

```css
:root {
    --primary-black: #000000;      /* Main background */
    --secondary-black: #0a0a0a;    /* Secondary backgrounds */
    --accent-gray: #2a2a2a;        /* Accent elements */
    --text-white: #ffffff;         /* Primary text */
    --text-gray: #888888;          /* Secondary text */
    --accent-purple: #8b008b;      /* Purple accents */
}
```

### Typography

The website uses:
- **Inter**: For body text and UI elements
- **JetBrains Mono**: For monospace elements (available but not currently used)

### Contact Information

Update the contact section in `index.html`:
```html
<div class="contact-item">
    <span class="contact-label">EMAIL</span>
    <span class="contact-value">your-email@domain.com</span>
</div>
```

## 🎨 Design Philosophy

The website follows these design principles:

- **Minimalism**: Clean, uncluttered interface
- **Dark Aesthetic**: Deep blacks and subtle grays
- **Mystery**: Subtle animations and hover effects
- **Underground Feel**: Inspired by streetwear and underground culture
- **Professional**: Despite the dark theme, maintains professionalism

## 📱 Responsive Design

The website is fully responsive with breakpoints at:
- **Desktop**: 1200px and above
- **Tablet**: 768px - 1199px
- **Mobile**: Below 768px

## 🔧 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 🚀 Deployment

To deploy your website:

1. **Local Development**: Open `index.html` in your browser
2. **Web Hosting**: Upload all files to your web hosting provider
3. **GitHub Pages**: Push to a GitHub repository and enable Pages
4. **Netlify/Vercel**: Drag and drop the folder for instant deployment

## 📸 Adding Images

1. Create an `images` folder in your project
2. Add your design images (recommended formats: JPG, PNG, WebP)
3. Update the HTML to reference your images:
   ```html
   <img src="images/your-design.jpg" alt="Description">
   ```

## 🎭 Gallery Categories

The current categories are:
- **ALL**: Shows all items
- **HOODIES**: Hoodie designs
- **TEES**: T-shirt designs  
- **ACCESSORIES**: Caps, beanies, etc.

You can modify these in the filter buttons and item categories.

## 💡 Tips

- **Image Optimization**: Compress images for faster loading
- **SEO**: Add meta descriptions and alt text to images
- **Analytics**: Add Google Analytics or similar tracking
- **Social Media**: Add social media links in the contact section

## 🎨 Future Enhancements

Consider adding:
- **Shopping Cart**: E-commerce functionality
- **User Accounts**: Customer login system
- **Blog Section**: Design process and inspiration
- **Newsletter**: Email subscription
- **Social Media Integration**: Instagram feed

## 📞 Support

For questions or customization help, refer to the code comments in each file or modify the design according to your needs.

---

**OPIUM ARCHIVE** - Dark. Mysterious. Exclusive.
