import { Component, type ReactNode } from 'react'
import { Button, Empty } from './ui'

/** Catches a page that could not load or broke, so the visitor never faces an empty screen. */
class Catch extends Component<{ at: string; children: ReactNode }, { bad: boolean; off: boolean }> {
  state = { bad: false, off: false }
  static getDerivedStateFromError() { return { bad: true, off: !navigator.onLine } }
  componentDidUpdate(was: { at: string }) { if (this.state.bad && was.at !== this.props.at) this.setState({ bad: false }) }
  retry = () => { if (navigator.onLine) location.reload(); else this.setState({ off: true }) }
  render() {
    if (!this.state.bad) return this.props.children
    return <div className="wrap py-10 md:py-16" role="alert"><Empty top title="This page did not load" text={this.state.off ? 'You seem to be offline. Check your connection, then try again.' : 'Something went wrong on the way. One more try usually fixes it.'}><Button onClick={this.retry}>Try again</Button></Empty></div>
  }
}
export default Catch

/** After an update the old page files are gone. Load the new version once instead of failing. */
export const healStalePages = () => window.addEventListener('vite:preloadError', () => {
  if (!navigator.onLine) return
  try {
    if (Date.now() - Number(sessionStorage.getItem('foodzy-reload')) < 20_000) return
    sessionStorage.setItem('foodzy-reload', String(Date.now()))
    location.reload()
  } catch { /* storage is blocked: the message with a button is shown instead */ }
})
