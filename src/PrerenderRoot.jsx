import { StaticRouter } from 'react-router'
import App from './App'

export default function PrerenderRoot({ location }) {
  return <StaticRouter location={location}><App/></StaticRouter>
}
