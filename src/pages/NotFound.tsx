import { Link } from 'react-router-dom'
import { btn, Empty } from '../components/ui'

export default function NotFound() {
  return <div className="wrap py-10 md:py-16"><Empty top title="This page is off the menu" text="The link may be old, or the address has a typo."><Link to="/" className={btn()}>Go home</Link><Link to="/explore" className={btn('line')}>Explore food</Link></Empty></div>
}
