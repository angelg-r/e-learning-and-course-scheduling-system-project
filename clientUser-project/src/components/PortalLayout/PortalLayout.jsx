import { useState } from 'react'
import './PortalLayout.css'
import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../../context/authUtils'

function PortalLayout({ roleLabel, portalTitle, base, navItems }) {
    const { user } = useAuth()
    const [drawerOpen, setDrawerOpen] = useState(false)

    return (
        <div className="portal-shell">
            <div className="portal-mobile-bar">
                <button
                    type="button"
                    className="portal-mobile-toggle"
                    aria-expanded={drawerOpen}
                    aria-controls="portal-sidebar-nav"
                    onClick={() => setDrawerOpen((prev) => !prev)}
                >
                    <span className="portal-hamburger" aria-hidden="true">
                        {drawerOpen ? '✕' : '☰'}
                    </span>
                    <span>{portalTitle} Menu</span>
                </button>
                <span className="portal-mobile-role">{roleLabel}</span>
            </div>

            {drawerOpen && (
                <div
                    className="portal-drawer-backdrop"
                    aria-hidden="true"
                    onClick={() => setDrawerOpen(false)}
                />
            )}

            <aside
                id="portal-sidebar-nav"
                className={`portal-sidebar ${drawerOpen ? 'is-open' : ''}`}
                aria-label={`${roleLabel} navigation`}
            >
                <div className="portal-sidebar-top">
                    <span className="portal-role-badge">{roleLabel}</span>
                    <button
                        type="button"
                        className="portal-drawer-close"
                        aria-label="Close navigation menu"
                        onClick={() => setDrawerOpen(false)}
                    >
                        ✕
                    </button>
                </div>
                <h2 className="portal-sidebar-title">{portalTitle}</h2>
                {user?.fullName && (
                    <p className="portal-user-meta">
                        Signed in as <strong>{user.fullName}</strong>
                    </p>
                )}

                <nav className="portal-nav">
                    {navItems.map(({ path, label }) => (
                        <NavLink
                            key={path}
                            to={`/${base}/${path}`}
                            onClick={() => setDrawerOpen(false)}
                        >
                            {label}
                        </NavLink>
                    ))}
                </nav>
            </aside>

            <div className="portal-main">
                <Outlet />
            </div>
        </div>
    )
}

export default PortalLayout
