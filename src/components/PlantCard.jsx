import { useState } from 'react'
import { Link } from 'react-router'
import { categories } from '../data/categories'
import { buildWhatsAppOrderUrl } from '../services/whatsappService'
import WhatsAppIcon from './WhatsAppIcon'
import OptimizedImage from './OptimizedImage'
import '../plant-catalog.css'
export default function PlantCard({ plant, className = '' }) {
  const [quantity, setQuantity] = useState(1)
  const categoryNames = [plant.category, ...(plant.additionalCategories || [])]
    .map(id => categories.find(category => category.id === id)?.name || id)
  return <article className={`plant-card ${className}`.trim()}>
    <Link to={`/plants/${plant.id}`} className="plant-image"><OptimizedImage src={plant.image} alt={plant.name}/><span>{categoryNames.join(' · ')}</span></Link>
    <div className="plant-card-body"><h3><Link to={`/plants/${plant.id}`}>{plant.name}</Link></h3>{plant.teluguName && <p className="plant-telugu"><span>Telugu:</span> {plant.teluguName}</p>}{plant.scientificName && <p className="muted plant-scientific">{plant.scientificName}</p>}<p className="plant-description">{plant.description}</p><div className="plant-meta"><span>Price on enquiry</span><span>{plant.availability || 'Confirm availability'}</span></div><div className="plant-card-actions"><label>Qty <input type="number" min="1" step="1" value={quantity} onChange={event=>setQuantity(Math.max(1,Number.parseInt(event.target.value,10)||1))} aria-label={`Quantity of ${plant.name}`}/></label><a className="button button-whatsapp" href={buildWhatsAppOrderUrl(plant,quantity)} target="_blank" rel="noreferrer"><WhatsAppIcon size={18}/> Enquire</a></div></div>
  </article>
}
