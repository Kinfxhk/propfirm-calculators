import { useCallback, useEffect, useRef, useState } from 'react'
import { ConsistencyCalc } from './components/ConsistencyCalc'
import { DrawdownCalc } from './components/DrawdownCalc'
import { PayoutCalc } from './components/PayoutCalc'
import { TRANSLATIONS } from './lib/i18n'
import type { CalculatorTab, Lang } from './lib/types'

const TABS: { id: CalculatorTab; tag: string }[] = [
  { id: 'drawdown', tag: 'DD' },
  { id: 'consistency', tag: 'CON' },
  { id: 'payout', tag: 'PAY' },
]

function getTabFromHash(): CalculatorTab {
  const hash = window.location.hash.replace('#', '').toLowerCase()
  if (hash === 'consistency' || hash === 'payout' || hash === 'drawdown') {
    return hash
  }
  return 'drawdown'
}

function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem('pf-calc-lang')
    if (saved === 'en' || saved === 'zh-HK') return saved
  } catch {
    // ignore
  }
  return 'zh-HK'
}

function getSystemScheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function getRenderedScheme(): 'light' | 'dark' {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
  if (meta?.content === 'dark' || meta?.content === 'light') {
    return meta.content
  }
  return getSystemScheme()
}

export function App() {
  const [activeTab, setActiveTab] = useState<CalculatorTab>(() => getTabFromHash())
  const [lang, setLang] = useState<Lang>(() => getInitialLang())
  const [renderedScheme, setRenderedScheme] = useState<'light' | 'dark'>(() =>
    typeof window !== 'undefined' ? getRenderedScheme() : 'dark',
  )

  const tabRefs = useRef<Record<CalculatorTab, HTMLButtonElement | null>>({
    drawdown: null,
    consistency: null,
    payout: null,
  })
  const panelRefs = useRef<Record<CalculatorTab, HTMLDivElement | null>>({
    drawdown: null,
    consistency: null,
    payout: null,
  })

  const t = TRANSLATIONS[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem('pf-calc-lang', lang)
    } catch {
      // ignore
    }
  }, [lang])

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(getTabFromHash())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // Sync color-scheme across tabs & system changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const syncScheme = () => setRenderedScheme(getRenderedScheme())

    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'color-scheme') return
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
      if (meta) {
        meta.content = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'light dark'
      }
      syncScheme()
    }

    mq.addEventListener('change', syncScheme)
    window.addEventListener('storage', onStorage)
    return () => {
      mq.removeEventListener('change', syncScheme)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  // Support hidden="until-found" beforematch reveal
  useEffect(() => {
    const cleanups: Array<() => void> = []
    for (const tab of TABS) {
      const el = panelRefs.current[tab.id]
      if (!el) continue
      const handler = () => {
        setActiveTab(tab.id)
        window.history.replaceState(null, '', `#${tab.id}`)
      }
      el.addEventListener('beforematch', handler)
      cleanups.push(() => el.removeEventListener('beforematch', handler))
    }
    return () => cleanups.forEach((fn) => fn())
  }, [])

  const selectTab = useCallback((tab: CalculatorTab) => {
    setActiveTab(tab)
    if (window.location.hash !== `#${tab}`) {
      window.history.replaceState(null, '', `#${tab}`)
    }
    tabRefs.current[tab]?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
    })
  }, [])

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TABS.length
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TABS.length) % TABS.length
    else if (e.key === 'Home') nextIdx = 0
    else if (e.key === 'End') nextIdx = TABS.length - 1

    if (nextIdx !== null) {
      e.preventDefault()
      const targetTab = TABS[nextIdx].id
      selectTab(targetTab)
      tabRefs.current[targetTab]?.focus()
    }
  }

  const toggleTheme = () => {
    const current = getRenderedScheme()
    const target: 'light' | 'dark' = current === 'dark' ? 'light' : 'dark'
    const system = getSystemScheme()
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')

    if (target === system) {
      try {
        localStorage.removeItem('color-scheme')
      } catch {
        // ignore
      }
      if (meta) meta.content = 'light dark'
    } else {
      try {
        localStorage.setItem('color-scheme', target)
      } catch {
        // ignore
      }
      if (meta) meta.content = target
    }
    setRenderedScheme(target)
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-title-row">
            <img
              src={`${import.meta.env.BASE_URL}favicon.svg`}
              alt=""
              className="brand-mark"
              width={22}
              height={22}
            />
            <h1>{t.appTitle}</h1>
          </div>
          <p>{t.appSubtitle}</p>
        </div>

        <div className="header-controls">
          <a
            href="https://propfirmsdrama.com/full-comparison/"
            className="icon-btn"
            style={{ textDecoration: 'none' }}
          >
            ← PropFirms Drama
          </a>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setLang(lang === 'zh-HK' ? 'en' : 'zh-HK')}
            aria-label={lang === 'zh-HK' ? 'Switch to English' : '切換至繁體中文'}
          >
            {lang === 'zh-HK' ? t.switchToEn : t.switchToZh}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={
              renderedScheme === 'dark' ? t.themeToggleLight : t.themeToggleDark
            }
            title={renderedScheme === 'dark' ? t.themeToggleLight : t.themeToggleDark}
          >
            <span className="theme-icon-sun" aria-hidden="true">
              ☀
            </span>
            <span className="theme-icon-moon" aria-hidden="true">
              ☾
            </span>
          </button>
        </div>
      </header>

      <nav className="tablist-wrap" aria-label="Calculators">
        <div role="tablist" aria-label={t.appTitle}>
          {TABS.map((tab, idx) => {
            const isSelected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el
                }}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <span className="tab-tag">{tab.tag}</span>
                <span>{t.tabs[tab.id]}</span>
              </button>
            )
          })}
        </div>
      </nav>

      <main>
        <div
          ref={(el) => {
            panelRefs.current.drawdown = el
          }}
          role="tabpanel"
          aria-labelledby="tab-drawdown"
          tabIndex={activeTab === 'drawdown' ? 0 : undefined}
          {...(activeTab !== 'drawdown'
            ? ({ hidden: 'until-found' } as Record<string, string>)
            : {})}
        >
          <DrawdownCalc t={t} lang={lang} />
        </div>

        <div
          ref={(el) => {
            panelRefs.current.consistency = el
          }}
          role="tabpanel"
          aria-labelledby="tab-consistency"
          tabIndex={activeTab === 'consistency' ? 0 : undefined}
          {...(activeTab !== 'consistency'
            ? ({ hidden: 'until-found' } as Record<string, string>)
            : {})}
        >
          <ConsistencyCalc t={t} lang={lang} />
        </div>

        <div
          ref={(el) => {
            panelRefs.current.payout = el
          }}
          role="tabpanel"
          aria-labelledby="tab-payout"
          tabIndex={activeTab === 'payout' ? 0 : undefined}
          {...(activeTab !== 'payout'
            ? ({ hidden: 'until-found' } as Record<string, string>)
            : {})}
        >
          <PayoutCalc t={t} lang={lang} />
        </div>
      </main>

      <footer className="app-footer">
        <span>{t.common.clientSideNote} {t.common.illustrative}</span>
        <a
          href="https://github.com/Kinfxhk/propfirm-calculators"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.common.openSourceLabel} ↗
        </a>
      </footer>
    </div>
  )
}

export default App
