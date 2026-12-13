import { t } from '../../i18n/index.js'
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
    return <main className="mx-auto max-w-lg px-5 py-24 text-center"><span className="mx-auto mb-6 flex size-16 items-center justify-center rounded-panel bg-mint text-primary-700"><Icon name="alert" className="size-8" /></span><h1>{t('thisPageNeedsAFreshStart')}</h1><p className="mt-4 text-muted">{t('weCouldntDisplayThisPageReloadItTo')}</p><div className="mt-7 flex flex-wrap justify-center gap-3"><button type="button" className={buttonClass} onClick={() => window.location.reload()}>{t('reloadPage')}</button><Link to="/" className={secondaryClass}>{t('goHome')}</Link></div></main>
  }
}
