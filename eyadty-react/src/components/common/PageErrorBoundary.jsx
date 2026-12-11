import { Component } from 'react'
import { Link } from 'react-router-dom'
import { buttonClass, secondaryClass } from '../../utility/styles'
import Icon from './Icon'

export default class PageErrorBoundary extends Component {
  state = { failed: false, resetKey: this.props.resetKey }
  static getDerivedStateFromError() { return { failed: true } }
  static getDerivedStateFromProps(props, state) {
    return props.resetKey !== state.resetKey ? { failed: false, resetKey: props.resetKey } : null
  }
  render() {
    if (!this.state.failed) return this.props.children
    return <main className="mx-auto max-w-lg px-5 py-24 text-center"><span className="mx-auto mb-6 flex size-16 items-center justify-center rounded-panel bg-mint text-primary-700"><Icon name="alert" className="size-8" /></span><h1>This page needs a fresh start.</h1><p className="mt-4 text-muted">We couldn’t display this page. Reload it to try again, or return to the home page.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><button type="button" className={buttonClass} onClick={() => window.location.reload()}>Reload page</button><Link to="/" className={secondaryClass}>Go home</Link></div></main>
  }
}
