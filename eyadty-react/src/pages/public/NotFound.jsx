import { t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../utility/constants'
import Icon from '../../components/common/Icon'
import { buttonClass, secondaryClass } from '../../utility/styles'

function NotFound() {
  const { i18n } = useTranslation()
  useEffect(() => { document.title = t('pageNotFoundEyadty') }, [i18n.language])
  return (
    <section aria-labelledby="not-found-heading" className="mx-auto max-w-lg py-12 text-center sm:py-20">
      <p className="mb-5 text-7xl font-bold tracking-tight text-primary-700/25" aria-hidden="true">404</p>
      <h1 id="not-found-heading">{t('pageNotFound')}</h1>
      <p className="mt-4 leading-relaxed text-muted">{t('thisPageMayHaveMovedOrTheLink')}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
      <Link to={ROUTES.HOME} className={buttonClass}>{t('backToHome')}</Link>
      <Link to={ROUTES.DOCTORS} className={secondaryClass}><Icon name="search" className="size-4" />{t('findADoctor')}</Link>
      </div>
    </section>
  )
}

export default NotFound
