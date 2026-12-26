import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Leaf } from 'lucide-react'
import { categories } from '../data/categories'
import { plants } from '../data/plants'
import PlantCard from '../components/PlantCard'
import WhatsAppIcon from '../components/WhatsAppIcon'
import FAQAccordion from '../components/FAQAccordion'
import { business } from '../config/business'
import { faqs } from '../data/faqs'
import { buildWhatsAppSupportUrl } from '../services/whatsappService'
import '../about.css'
import '../faq.css'
import OptimizedImage from '../components/OptimizedImage'

const bannerImages = [
  { src: '/banners/nursery-home-banner.png', alt: 'Sri Satya Janaki Durga Nursery Gardens wide promotional banner with nursery services and contact details', aspectRatio: '1729 / 576' },
  { src: '/banners/nursery-branded-entrance.png', alt: 'Sri Satya Janaki Durga Nursery Gardens branded entrance', aspectRatio: '1140 / 540' },
]

const nurseryVideos = [
  { src: '/videos/nursery-tour-1.mp4', alt: 'Sri Satya Janaki Durga Nursery Gardens video 1' },
  { src: '/videos/nursery-tour-2.mp4', alt: 'Sri Satya Janaki Durga Nursery Gardens video 2' },
]

const featuredPhotos = [
  { src: '/featured/rose-plant.jpg', alt: 'Red roses growing on a rose plant' },
  { src: '/featured/chrysanthemums.jpg', alt: 'White and pink chrysanthemum flowers' },
  { src: '/featured/flowering-shrubs.jpg', alt: 'Colorful flowering shrubs at the nursery' },
  { src: '/featured/marigolds.jpg', alt: 'Orange and yellow marigold flowers' },
]

const galleryPreview = [
  { src: '/gallery/nursery-award-recognition.png', alt: 'Recognition ceremony at the nursery' },
  { src: '/gallery/nursery-philathropic-recognition.png', alt: 'Nursery recognition event' },
  { src: '/gallery/national-excellence-award.png', alt: 'National excellence award' },
]

const homeNurseryPhotos = [
  { src: '/gallery/portulacaria-groundcover.png', alt: 'Low-growing ornamental plant in a nursery pot' },
  { src: '/gallery/ficus-root-planter.png', alt: 'Ornamental tree with exposed roots in a planter' },
  { src: '/gallery/ficus-banyan-roots.png', alt: 'Ficus tree with exposed roots at the nursery' },
  { src: '/gallery/potted-avocado-tree.png', alt: 'Potted fruit tree growing among nursery plants' },
  { src: '/gallery/variegated-topiary-plant.png', alt: 'Variegated ornamental topiary tree' },
  { src: '/gallery/pink-bougainvillea-nursery.png', alt: 'Pink flowering plants and topiary at the nursery' },
]

const landscapingPhotos = [
  { src: '/gallery/landscaping-topiary-display.png', alt: 'Rows of shaped topiary trees and ornamental plants' },
  { src: '/gallery/landscaping-flower-beds.png', alt: 'Colorful flower beds and topiary in the nursery garden' },
]

export default function Home() {
  const [activeBanner, setActiveBanner] = useState(0)
  const [activeVideo, setActiveVideo] = useState(0)
  const videoRefs = useRef([])

  const changeVideo = index => {
    videoRefs.current[activeVideo]?.pause()
    setActiveVideo(index)
  }

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const intervalId = window.setInterval(() => {
      setActiveBanner(current => (current + 1) % bannerImages.length)
    }, 5000)

    return () => window.clearInterval(intervalId)
  }, [])

  useEffect(() => {
    const revealElements = document.querySelectorAll('.home-reveal, .home-reveal-item')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      revealElements.forEach(element => element.classList.add('is-visible'))
      return undefined
    }

    document.documentElement.classList.add('home-motion-ready')
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' })

    revealElements.forEach(element => observer.observe(element))
    return () => {
      observer.disconnect()
      document.documentElement.classList.remove('home-motion-ready')
    }
  }, [])

  return <main className="home-page-content">
    <section className="hero hero-carousel" aria-label="Nursery banner slideshow" style={{ aspectRatio: bannerImages[activeBanner].aspectRatio }}>
      <h1 className="visually-hidden">Sri Satya Janaki Durga Nursery Gardens in Kadiam</h1>
      <div className="hero-banner-slides">
        {bannerImages.map((image, index) => <OptimizedImage
          key={image.src}
          src={image.src}
          alt={image.alt}
          aria-hidden={index !== activeBanner}
          className={`hero-banner-slide${index === activeBanner ? ' hero-banner-slide-active' : ''}`}
          loading={index === activeBanner ? 'eager' : 'lazy'}
          fetchPriority={index === activeBanner ? 'high' : 'auto'}
        />)}
      </div>
    </section>
    <section className="section nursery-video-section" aria-label="Nursery videos">
      <div className="nursery-video-carousel">
        <div className="nursery-video-track" style={{ transform: `translateX(-${activeVideo * 100}%)` }}>
          {nurseryVideos.map((video, index) => <div className="nursery-video-slide" key={video.src} aria-hidden={index !== activeVideo}>
            <div className="nursery-video-frame">
              <video
                ref={element => { videoRefs.current[index] = element }}
                autoPlay={index === activeVideo}
                muted
                controls={index === activeVideo}
                playsInline
                preload={index === activeVideo ? 'metadata' : 'none'}
                aria-label={video.alt}
                tabIndex={index === activeVideo ? 0 : -1}
                onEnded={() => setActiveVideo(current => (current + 1) % nurseryVideos.length)}
              >
                <source src={video.src} type="video/mp4" />
                Your browser does not support video playback.
              </video>
            </div>
          </div>)}
        </div>
      </div>
      <div className="nursery-video-controls">
        <button type="button" onClick={() => changeVideo((activeVideo + nurseryVideos.length - 1) % nurseryVideos.length)}>Previous video</button>
        <p aria-live="polite">Video {activeVideo + 1} of {nurseryVideos.length}</p>
        <button type="button" onClick={() => changeVideo((activeVideo + 1) % nurseryVideos.length)}>Next video</button>
      </div>
    </section>
    <section className="section section-soft home-about" aria-labelledby="home-about-title">
      <div className="section-heading home-reveal">
        <div><p className="eyebrow">ABOUT US</p><h2 id="home-about-title">About {business.name}</h2></div>
      </div>
      <div className="about-intro home-reveal">
        <div className="about-copy">
          <h2>Welcome to our nursery</h2>
          <p>Welcome to <strong>{business.name}</strong>, your trusted destination for beautiful plants and greenery.</p>
          <p>We are passionate about bringing nature closer to your home, garden, and surroundings. Our nursery offers a wide variety of premium-quality ornamental plants, decorative topiary trees, flowering plants, fruit-bearing plants, and landscaping greenery.</p>
          <p>From beautifully shaped decorative trees to vibrant flowering plants and healthy fruit plants, we provide plants that add beauty, freshness, and life to every space.</p>
        </div>
        <div className="about-photos">
          <OptimizedImage className="about-photo-main" src="/about/decorative-topiary.jpg" alt={`Decorative topiary trees at ${business.name}`}/>
        </div>
      </div>
      <div className="about-values home-reveal">
        <article><h2>Our Mission</h2><p>Our mission is to promote a greener and healthier environment by providing quality plants and helping everyone create beautiful green spaces.</p></article>
        <article><h2>Our Vision</h2><p>To become a trusted destination for plant lovers, gardening enthusiasts, and landscaping professionals.</p></article>
      </div>
      <div className="about-reasons home-reveal">
        <h2>Why Choose Us?</h2>
        <ul>{[
          'Wide Collection of Plants',
          'Premium Quality & Healthy Plants',
          'Beautiful Decorative & Topiary Trees',
          'Flowering and Fruit Plants',
          'Quality Customer Service',
          'Greenery for Every Space',
        ].map(reason => <li key={reason}>{reason}</li>)}</ul>
      </div>
      <p className="about-closing home-reveal"><strong>{business.name} – Where Green Dreams Grow!</strong></p>
    </section>
    <section className="section home-nursery-photos" aria-labelledby="home-nursery-photos-title">
      <div className="section-heading home-reveal">
        <div><p className="eyebrow">A GLIMPSE OF OUR NURSERY</p><h2 id="home-nursery-photos-title">Plants and greenery for every space</h2></div>
        <Link to="/gallery" className="text-link">Explore the gallery <ArrowRight size={16}/></Link>
      </div>
      <div className="home-nursery-photo-grid">
        {homeNurseryPhotos.map(photo => <Link className="home-reveal-item" to="/gallery" key={photo.src}>
          <OptimizedImage src={photo.src} alt={photo.alt}/>
        </Link>)}
      </div>
    </section>
    <section className="section section-soft home-landscaping-section" aria-labelledby="home-landscaping-title">
      <div className="section-heading home-reveal">
        <div><p className="eyebrow">GARDEN AND LANDSCAPE INSPIRATION</p><h2 id="home-landscaping-title">Landscaping</h2></div>
        <Link to="/gardening" className="text-link">Explore gardening <ArrowRight size={16}/></Link>
      </div>
      <div className="home-landscaping-grid">
        {landscapingPhotos.map(photo => <Link className="home-reveal-item" to="/gallery" key={photo.src}>
          <OptimizedImage src={photo.src} alt={photo.alt}/>
        </Link>)}
      </div>
    </section>
    <section className="section">
      <div className="section-heading home-reveal"><div><p className="eyebrow">FIND YOUR PLANT</p><h2>Explore plant categories</h2></div><Link to="/plants" className="text-link">View all plants <ArrowRight size={16}/></Link></div>
      <div className="category-grid">{categories.slice(0,8).map((category,index)=><Link className="category-tile home-reveal-item" to={`/plants?category=${category.id}`} key={category.id}><span>0{index+1}</span><h3>{category.name}</h3><p>{category.description}</p></Link>)}</div>
    </section>
    <section className="section section-soft">
      <div className="section-heading home-reveal"><div><p className="eyebrow">NURSERY PICKS</p><h2>Featured plants</h2></div><Link to="/plants" className="text-link">Browse catalogue <ArrowRight size={16}/></Link></div>
      <div className="home-featured-photos" role="group" aria-label="Featured flower and nursery photos">
        {featuredPhotos.map(photo => <OptimizedImage className="home-reveal-item" key={photo.src} src={photo.src} alt={photo.alt}/>)}
      </div>
      <div className="plant-grid home-featured-card-grid">{plants.filter(plant => plant.id !== 'snake-plant').slice(0,2).map(plant=><PlantCard className="home-reveal-item" key={plant.id} plant={plant}/>)}</div>
    </section>
    <section className="section home-gallery-preview" aria-labelledby="home-gallery-title">
      <div className="section-heading home-reveal">
        <div><p className="eyebrow">OUR GALLERY</p><h2 id="home-gallery-title">See life at the nursery</h2></div>
        <Link to="/gallery" className="text-link">View full gallery <ArrowRight size={16}/></Link>
      </div>
      <div className="home-gallery-grid">{galleryPreview.map(photo => <Link className="home-reveal-item" to="/gallery" key={photo.src}><OptimizedImage src={photo.src} alt={photo.alt}/></Link>)}</div>
    </section>
    <section className="section section-soft home-faq-preview" aria-labelledby="home-faq-title">
      <div className="section-heading home-reveal">
        <div><p className="eyebrow">QUICK ANSWERS</p><h2 id="home-faq-title">Frequently asked questions</h2></div>
        <Link to="/faqs" className="text-link">View all FAQs <ArrowRight size={16}/></Link>
      </div>
      <div className="faq-list home-faq-list">{faqs.slice(0, 5).map(faq => <FAQAccordion faq={faq} key={faq.id}/>)}</div>
    </section>
    <section className="cta home-reveal">
      <Leaf size={30}/><div><p className="eyebrow light">NEED HELP CHOOSING?</p><h2>Let's find the right plants for your space.</h2><p>Contact the nursery to check current varieties, prices and availability.</p></div>
      <a className="button button-light" href={buildWhatsAppSupportUrl()} target="_blank" rel="noreferrer"><WhatsAppIcon size={17}/> Ask on WhatsApp</a>
    </section>
  </main>
}
