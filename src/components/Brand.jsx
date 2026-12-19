import { Link } from 'react-router'
import OptimizedImage from './OptimizedImage'
import { business } from '../config/business'

export default function Brand({ onClick }) {
  return <Link to="/" className="brand" onClick={onClick}>
    <OptimizedImage className="brand-logo" src="/logo.png" alt="" aria-hidden="true" loading="eager" />
    <span>{business.name}<small>GROW GREEN • LIVE GREEN</small></span>
  </Link>
}
