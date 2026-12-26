import { Link } from 'react-router'
import { Mail, MapPin, Phone } from 'lucide-react'
import { business } from '../config/business'
import { navigationLinks } from '../data/navigation'
import { buildWhatsAppSupportUrl, getCallUrl } from '../services/whatsappService'
import Brand from './Brand'
import SocialBrandIcon from './SocialBrandIcon'
import WhatsAppIcon from './WhatsAppIcon'

export default function Footer() {
  return <footer className="footer">
    <div className="footer-brand">
      <Brand/>
      <p>Plants, gardening and greenery for every space.</p>
    </div>
    <nav className="footer-navigation" aria-label="Footer navigation">
      <h4>Explore</h4>
      {navigationLinks.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
    </nav>
    <div className="footer-contact">
      <h4>Visit / Contact</h4>
      <a className="footer-address" href={business.directionsUrl} target="_blank" rel="noreferrer"><MapPin size={18} aria-hidden="true"/><span>{business.address}</span></a>
      <div className="footer-phone-list" aria-label="Phone numbers">
        {business.phoneNumbers.map((phone, index) => (
          <a key={phone.digits} href={getCallUrl(index)}><Phone size={15} aria-hidden="true"/><span><strong>{phone.name}</strong><br/>{phone.display}</span></a>
        ))}
      </div>
      <a className="footer-business-email" href={`mailto:${business.email}`}><Mail size={15} aria-hidden="true"/>{business.email}</a>
      <div className="footer-business-links">
        <strong>Websites</strong>
        {business.websites.map(website => <a key={website.url} href={website.url} target="_blank" rel="noreferrer">{website.label}</a>)}
      </div>
      <div className="footer-business-links">
        <strong>Follow us</strong>
        {business.socialMedia.map(profile => <a key={profile.platform} href={profile.url} target="_blank" rel="noreferrer">
          <SocialBrandIcon platform={profile.platform} size={16}/>
          <span>{profile.platform}: {profile.handle}</span>
        </a>)}
      </div>
      <p className="footer-services"><strong>Services</strong><br/>{business.services.join(' • ')}</p>
      <div className="footer-contact-actions" role="group" aria-label="Contact options">
        <a className="footer-contact-button" href={getCallUrl()} aria-label={`Call ${business.name}`}><Phone size={17} aria-hidden="true"/><span>Call</span></a>
        <a className="footer-contact-button footer-whatsapp-button" href={buildWhatsAppSupportUrl()} target="_blank" rel="noreferrer" aria-label={`Message ${business.name} on WhatsApp`}><WhatsAppIcon size={18}/><span>WhatsApp</span></a>
      </div>
    </div>
  </footer>
}
