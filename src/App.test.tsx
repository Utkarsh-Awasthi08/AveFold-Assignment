import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { toast } from 'sonner'
import App from './App'

vi.mock('sonner', () => ({
  Toaster: () => null,
  toast: { success: vi.fn(), error: vi.fn() },
}))

describe('profile interactions', () => {
  it('applies a saved theme before React mounts and persists a theme change', async () => {
    const html = readFileSync('index.html', 'utf8')
    const preMountPage = new JSDOM(html, {
      url: 'http://localhost/',
      runScripts: 'dangerously',
      beforeParse(window) {
        window.localStorage.setItem('profile-theme', 'dark')
        Object.defineProperty(window, 'matchMedia', { value: () => ({ matches: false }) })
      },
    })
    expect(preMountPage.window.document.documentElement).toHaveClass('dark')
    preMountPage.window.close()

    render(<App />)
    const toggle = screen.getByRole('button', { name: 'Switch to dark mode' })
    await userEvent.click(toggle)
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('profile-theme')).toBe('dark')
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('toggles a skill preview and closes it with Escape', async () => {
    render(<App />)
    const skill = screen.getByRole('button', { name: /React & Next.js/ })
    await userEvent.click(skill)
    expect(skill).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('heading', { name: 'Real-Time Data Visualization Dashboard' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(skill).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(skill)
    expect(skill).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(skill)
    expect(skill).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(skill)
    const repoLink = screen.getByRole('link', { name: 'View repository' })
    repoLink.focus()
    await userEvent.keyboard('{Escape}')
    expect(skill).toHaveFocus()
    expect(skill).toHaveAttribute('aria-expanded', 'false')
  })

  it('copies the email and reports success', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Copy Email' }))
    expect(writeText).toHaveBeenCalledWith('utkarsha070@gmail.com')
    expect(toast.success).toHaveBeenCalledWith('Email copied to clipboard')
  })

  it('moves through interactive controls once in a logical Tab order', async () => {
    const user = userEvent.setup()
    render(<App />)
    const order = [
      { role: 'button', name: /Switch to dark mode/ },
      { role: 'link', name: /Visit RebbenClipp/ },
      { role: 'button', name: /React & Next.js/ },
      { role: 'button', name: /Java & Spring Boot/ },
      { role: 'button', name: /Node.js & Express.js/ },
      { role: 'link', name: /SpendWise on GitHub/ },
      { role: 'link', name: /PeerLink on GitHub/ },
      { role: 'link', name: /PeerLink live demo/ },
      { role: 'button', name: /Copy Email/ },
      { role: 'button', name: /Save Contact \(.vcf\)/ },
    ]
    for (const { role, name } of order) {
      await user.tab()
      expect(document.activeElement).toBe(screen.getByRole(role, { name }))
    }
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'utkarsha070@gmail.com' }))
  })

  it('exposes the resume links and DevPilot live demo', async () => {
    render(<App />)
    expect(screen.getByRole('link', { name: 'LinkedIn profile' })).toHaveAttribute('href', 'https://www.linkedin.com/in/utkarsh-awasthi-79a349291')
    expect(screen.getByRole('link', { name: 'LeetCode profile' })).toHaveAttribute('href', 'https://leetcode.com/u/utkarsha070/')
    expect(screen.getByRole('link', { name: 'Portfolio site' })).toHaveAttribute('href', 'https://utkarshawasthi.vercel.app')
    expect(screen.getByRole('link', { name: 'Visit RebbenClipp' })).toHaveAttribute('href', 'https://rebbenclipp.com')
    expect(screen.getByRole('link', { name: 'SpendWise on GitHub' })).toHaveAttribute('href', 'https://github.com/Utkarsh-Awasthi08/Expense_Tracker_App')
    expect(screen.getByRole('link', { name: 'PeerLink live demo' })).toHaveAttribute('href', 'https://p2p-peer-link.vercel.app')
    await userEvent.click(screen.getByRole('button', { name: /Java & Spring Boot/ }))
    expect(screen.getByRole('heading', { name: 'DevPilot' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Live demo' })).toHaveAttribute('href', 'https://dev-pilot-mu.vercel.app/')
  })
})
