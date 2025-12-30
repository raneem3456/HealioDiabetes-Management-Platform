import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext'

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
    const { user } = useAuth()
    const [settings, setSettings] = useState(null)
    const [loading, setLoading] = useState(true)

    // Default settings
    const defaultSettings = {
        language: 'ar',
        theme: 'light'
    }

    // Load settings when user logs in
    useEffect(() => {
        if (!user?.email) {
            // If no user, use defaults or localStorage
            const saved = localStorage.getItem('appSettings')
            if (saved) {
                try {
                    const parsed = JSON.parse(saved)
                    setSettings(parsed)
                    applySettings(parsed)
                } catch (e) {
                    console.error('Failed to load saved settings:', e)
                    setSettings(defaultSettings)
                    applySettings(defaultSettings)
                }
            } else {
                setSettings(defaultSettings)
                applySettings(defaultSettings)
            }
            setLoading(false)
            return
        }

        loadSettings()
    }, [user?.email])

    const loadSettings = async () => {
        if (!user?.email) return

        setLoading(true)
        try {
            const response = await fetch(`/api/user/settings?email=${encodeURIComponent(user.email)}`)
            if (response.ok) {
                const data = await response.json()
                const interfaceSettings = data.interface || defaultSettings
                setSettings(interfaceSettings)
                applySettings(interfaceSettings)

                // Also save to localStorage as fallback
                localStorage.setItem('appSettings', JSON.stringify(interfaceSettings))
            } else {
                // Fallback to localStorage or defaults
                const saved = localStorage.getItem('appSettings')
                if (saved) {
                    try {
                        const parsed = JSON.parse(saved)
                        setSettings(parsed)
                        applySettings(parsed)
                    } catch {
                        setSettings(defaultSettings)
                        applySettings(defaultSettings)
                    }
                } else {
                    setSettings(defaultSettings)
                    applySettings(defaultSettings)
                }
            }
        } catch (error) {
            console.error('Error loading settings:', error)
            // Fallback to localStorage or defaults
            const saved = localStorage.getItem('appSettings')
            if (saved) {
                try {
                    const parsed = JSON.parse(saved)
                    setSettings(parsed)
                    applySettings(parsed)
                } catch {
                    setSettings(defaultSettings)
                    applySettings(defaultSettings)
                }
            } else {
                setSettings(defaultSettings)
                applySettings(defaultSettings)
            }
        } finally {
            setLoading(false)
        }
    }

    const applySettings = (settingsToApply) => {
        // Apply language
        const language = settingsToApply?.language || 'ar'
        document.documentElement.lang = language
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'

        // Apply theme
        const theme = settingsToApply?.theme || 'light'
        const html = document.documentElement
        const body = document.body

        // Remove existing theme classes
        html.classList.remove('theme-light', 'theme-dark', 'theme-auto')
        body.classList.remove('theme-light', 'theme-dark', 'theme-auto')

        if (theme === 'auto') {
            // Add auto class to track this mode
            html.classList.add('theme-auto')
            body.classList.add('theme-auto')

            // Use system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
            html.classList.add(prefersDark ? 'theme-dark' : 'theme-light')
            body.classList.add(prefersDark ? 'theme-dark' : 'theme-light')

            // Store handler reference for cleanup (if needed)
            if (!window.themeChangeHandler) {
                window.themeChangeHandler = (e) => {
                    if (html.classList.contains('theme-auto')) {
                        html.classList.remove('theme-light', 'theme-dark')
                        body.classList.remove('theme-light', 'theme-dark')
                        html.classList.add(e.matches ? 'theme-dark' : 'theme-light')
                        body.classList.add(e.matches ? 'theme-dark' : 'theme-light')
                    }
                }
                const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
                mediaQuery.addEventListener('change', window.themeChangeHandler)
            }
        } else {
            html.classList.add(`theme-${theme}`)
            body.classList.add(`theme-${theme}`)
        }
    }

    const updateSettings = async (newSettings) => {
        const updatedSettings = {
            ...settings,
            ...newSettings
        }
        setSettings(updatedSettings)
        applySettings(updatedSettings)

        // Save to localStorage immediately
        localStorage.setItem('appSettings', JSON.stringify(updatedSettings))

        // Save to backend if user is logged in
        if (user?.email) {
            try {
                const response = await fetch('/api/user/settings', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: user.email,
                        settings: {
                            interface: updatedSettings
                        }
                    })
                })
                if (!response.ok) {
                    console.error('Failed to save settings to backend')
                }
            } catch (error) {
                console.error('Error saving settings:', error)
            }
        }
    }

    const value = useMemo(() => ({
        settings: settings || defaultSettings,
        loading,
        updateSettings,
        reloadSettings: loadSettings
    }), [settings, loading, user?.email])

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    )
}

export function useSettings() {
    const context = useContext(SettingsContext)
    if (!context) {
        throw new Error('useSettings must be used within SettingsProvider')
    }
    return context
}
