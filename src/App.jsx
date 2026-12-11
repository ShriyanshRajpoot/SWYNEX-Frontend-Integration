import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Package, LayoutDashboard, Plus, Search, RefreshCw,
  AlertCircle, Boxes, IndianRupee, Pencil, Trash2,
  X, CheckCircle2, AlertTriangle, TrendingUp,
  Menu, Bell, BarChart3, ArrowDownUp, PlusCircle, MinusCircle, Download, ShoppingCart, Settings as SettingsIcon, RotateCcw, Moon, Sun
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/products'

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [stockFilter, setStockFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activePage, setActivePage] = useState('dashboard')
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('stockwise-theme') || 'light'
    } catch {
      return 'light'
    }
  })
  const [adjustmentProductId, setAdjustmentProductId] = useState('')
  const [adjustmentType, setAdjustmentType] = useState('add')
  const [adjustmentAmount, setAdjustmentAmount] = useState('')
  const [adjustmentReason, setAdjustmentReason] = useState('')
  const [adjusting, setAdjusting] = useState(false)
  const [minimumStock, setMinimumStock] = useState(() => {
    try {
      const saved = localStorage.getItem('stockwise-minimum-stock')
      return saved !== null ? Math.max(0, Number(saved) || 0) : 10
    } catch {
      return 10
    }
  })
  const [targetStock, setTargetStock] = useState(() => {
    try {
      const saved = localStorage.getItem('stockwise-target-stock')
      return saved !== null ? Math.max(1, Number(saved) || 1) : 25
    } catch {
      return 25
    }
  })
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')

  const [form, setForm] = useState({
    name: '', sku: '', category: '', quantity: '', price: ''
  })

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch(API_URL)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch products')
      }

      setProducts(Array.isArray(data) ? data : data.products || [])
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  useEffect(() => {
    try {
      localStorage.setItem('stockwise-minimum-stock', String(minimumStock))
      localStorage.setItem('stockwise-target-stock', String(targetStock))
    } catch {
      // The page still works if browser storage is unavailable.
    }
  }, [minimumStock, targetStock])

  useEffect(() => {
    try {
      localStorage.setItem('stockwise-theme', theme)
    } catch {
      // The theme still works for the current session if storage is unavailable.
    }
  }, [theme])

  const openAddModal = () => {
    setEditingProduct(null)
    setForm({ name: '', sku: '', category: '', quantity: '', price: '' })
    setActionError('')
    setModalOpen(true)
  }

  const openEditModal = (product) => {
    setEditingProduct(product)
    setForm({
      name: product.name || '',
      sku: product.sku || '',
      category: product.category || '',
      quantity: String(product.quantity ?? ''),
      price: String(product.price ?? '')
    })
    setActionError('')
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setActionError('')
    setNotice('')

    try {
      const url = editingProduct
        ? `${API_URL}/${editingProduct._id}`
        : API_URL

      const response = await fetch(url, {
        method: editingProduct ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity),
          price: Number(form.price)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        const message = Array.isArray(data.errors)
          ? data.errors.map((item) => item.msg).join(', ')
          : data.message || 'Unable to save product'
        throw new Error(message)
      }

      setModalOpen(false)
      setNotice(editingProduct ? 'Product updated successfully!' : 'Product added successfully!')
      await fetchProducts()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleStockAdjustment = async (e) => {
    e.preventDefault()
    const product = products.find((item) => item._id === adjustmentProductId)
    const amount = Number(adjustmentAmount)

    if (!product) {
      setActionError('Please select a product.')
      return
    }

    if (!Number.isInteger(amount) || amount <= 0) {
      setActionError('Enter a quantity greater than zero.')
      return
    }

    const currentQuantity = Number(product.quantity || 0)
    const newQuantity = adjustmentType === 'add'
      ? currentQuantity + amount
      : currentQuantity - amount

    if (newQuantity < 0) {
      setActionError('The reduction cannot be greater than the current stock.')
      return
    }

    setAdjusting(true)
    setActionError('')
    setNotice('')

    try {
      const response = await fetch(`${API_URL}/${product._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: product.name,
          sku: product.sku,
          category: product.category,
          quantity: newQuantity,
          price: Number(product.price || 0)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        const message = Array.isArray(data.errors)
          ? data.errors.map((item) => item.msg).join(', ')
          : data.message || 'Unable to adjust stock'
        throw new Error(message)
      }

      setNotice(`Stock updated successfully. ${product.name} now has ${newQuantity} units.`)
      setAdjustmentAmount('')
      setAdjustmentReason('')
      await fetchProducts()
    } catch (err) {
      setActionError(err.message || 'Unable to adjust stock')
    } finally {
      setAdjusting(false)
    }
  }

  const deleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return

    setNotice('')
    setActionError('')

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete product')
      }

      setNotice('Product deleted successfully!')
      await fetchProducts()
    } catch (err) {
      setActionError(err.message)
    }
  }

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category).filter(Boolean))].sort(),
    [products]
  )

  const smartReorderProducts = useMemo(
    () => products
      .filter((product) => Number(product.quantity || 0) <= minimumStock)
      .sort((a, b) => Number(a.quantity || 0) - Number(b.quantity || 0)),
    [products, minimumStock]
  )

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const matchesSearch = `${product.name} ${product.sku} ${product.category}`
        .toLowerCase()
        .includes(search.toLowerCase())
      const quantity = Number(product.quantity || 0)
      const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter
      const matchesStock =
        stockFilter === 'all' ||
        (stockFilter === 'in-stock' && quantity > 10) ||
        (stockFilter === 'low-stock' && quantity > 0 && quantity <= 10) ||
        (stockFilter === 'out-of-stock' && quantity <= 0)

      return matchesSearch && matchesCategory && matchesStock
    })

    return result.sort((a, b) => {
      if (sortBy === 'quantity-low') return Number(a.quantity) - Number(b.quantity)
      if (sortBy === 'quantity-high') return Number(b.quantity) - Number(a.quantity)
      if (sortBy === 'price-high') return Number(b.price) - Number(a.price)
      if (sortBy === 'price-low') return Number(a.price) - Number(b.price)
      return String(a.name || '').localeCompare(String(b.name || ''))
    })
  }, [products, search, categoryFilter, stockFilter, sortBy])

  const totalProducts = products.length
  const totalQuantity = products.reduce(
    (total, product) => total + Number(product.quantity || 0), 0
  )
  const totalValue = products.reduce(
    (total, product) =>
      total + Number(product.quantity || 0) * Number(product.price || 0), 0
  )
  const lowStockProducts = products.filter(
    (product) => Number(product.quantity) > 0 && Number(product.quantity) <= 10
  )
  const outOfStockProducts = products.filter(
    (product) => Number(product.quantity) <= 0
  )
  const lowStock = lowStockProducts.length
  const alertProducts = [...outOfStockProducts, ...lowStockProducts]

  const categoryAnalytics = categories.map((category) => {
    const categoryProducts = products.filter((product) => product.category === category)
    const value = categoryProducts.reduce(
      (sum, product) => sum + Number(product.quantity || 0) * Number(product.price || 0), 0
    )
    return { category, count: categoryProducts.length, value }
  })
  const highestCategoryValue = Math.max(...categoryAnalytics.map((item) => item.value), 1)

  const exportReportsCsv = () => {
    const csvEscape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
    const rows = [
      ['Product', 'SKU', 'Category', 'Quantity', 'Unit Price (INR)', 'Inventory Value (INR)', 'Stock Status'],
      ...products.map((product) => {
        const quantity = Number(product.quantity || 0)
        const price = Number(product.price || 0)
        const status = quantity <= 0 ? 'Out of Stock' : quantity <= 10 ? 'Low Stock' : 'In Stock'
        return [
          product.name,
          product.sku,
          product.category,
          quantity,
          price,
          quantity * price,
          status
        ]
      })
    ]

    const csvContent = rows.map((row) => row.map(csvEscape).join(',')).join('\\r\\n')
    const blob = new Blob(['\\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'stockwise-inventory-report.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const navigateTo = (page) => {
    setActivePage(page)
    setMobileMenuOpen(false)
  }

  const handleResetSettings = () => {
    setMinimumStock(10)
    setTargetStock(25)
    setNotice('Settings restored to default values.')
    setActionError('')
  }

  return (
    <div data-theme={theme} className="min-h-screen bg-slate-50 text-slate-800 transition-colors duration-200">
      <style>{`
        [data-theme="dark"] { background: #0f172a !important; color: #e2e8f0 !important; color-scheme: dark; }
        [data-theme="dark"] .bg-slate-50 { background-color: #0f172a !important; }
        [data-theme="dark"] .bg-white, [data-theme="dark"] .bg-white\\/90 { background-color: #1e293b !important; }
        [data-theme="dark"] .bg-slate-100 { background-color: #334155 !important; }
        [data-theme="dark"] .bg-slate-200 { background-color: #475569 !important; }
        [data-theme="dark"] .text-slate-900, [data-theme="dark"] .text-slate-800 { color: #f1f5f9 !important; }
        [data-theme="dark"] .text-slate-700, [data-theme="dark"] .text-slate-600 { color: #cbd5e1 !important; }
        [data-theme="dark"] .text-slate-500, [data-theme="dark"] .text-slate-400 { color: #94a3b8 !important; }
        [data-theme="dark"] .border-slate-200, [data-theme="dark"] .border-slate-100 { border-color: #334155 !important; }
        [data-theme="dark"] .divide-slate-100 > :not([hidden]) ~ :not([hidden]) { border-color: #334155 !important; }
        [data-theme="dark"] input, [data-theme="dark"] select { background-color: #0f172a !important; color: #e2e8f0 !important; border-color: #475569 !important; }
        [data-theme="dark"] input::placeholder { color: #64748b !important; }
        [data-theme="dark"] thead.bg-slate-50, [data-theme="dark"] .hover\\:bg-slate-50:hover { background-color: #334155 !important; }
        [data-theme="dark"] .hover\\:bg-slate-100:hover { background-color: #334155 !important; }
        [data-theme="dark"] .bg-blue-50 { background-color: #172554 !important; }
        [data-theme="dark"] .text-blue-800 { color: #bfdbfe !important; }
        [data-theme="dark"] .text-blue-700 { color: #bfdbfe !important; }
        [data-theme="dark"] .text-blue-600 { color: #93c5fd !important; }
        [data-theme="dark"] .border-blue-100 { border-color: #1e40af !important; }
        [data-theme="dark"] .bg-green-50 { background-color: #052e2b !important; }
        [data-theme="dark"] .text-green-700, [data-theme="dark"] .text-green-600 { color: #86efac !important; }
        [data-theme="dark"] .border-green-200 { border-color: #166534 !important; }
        [data-theme="dark"] .bg-orange-50 { background-color: #431407 !important; }
        [data-theme="dark"] .text-orange-700, [data-theme="dark"] .text-orange-600 { color: #fdba74 !important; }
        [data-theme="dark"] .border-orange-200 { border-color: #9a3412 !important; }
        [data-theme="dark"] .bg-red-50 { background-color: #450a0a !important; }
        [data-theme="dark"] .text-red-700, [data-theme="dark"] .text-red-600 { color: #fca5a5 !important; }
        [data-theme="dark"] .border-red-200 { border-color: #991b1b !important; }
        [data-theme="dark"] .bg-violet-50 { background-color: #2e1065 !important; }
        [data-theme="dark"] .text-violet-600 { color: #c4b5fd !important; }
        [data-theme="dark"] .bg-slate-950 { background-color: #020617 !important; }
        [data-theme="dark"] .shadow-sm, [data-theme="dark"] .shadow-lg { --tw-shadow-color: rgb(0 0 0 / 0.25); }
      `}</style>
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-64 bg-slate-950 p-6 text-white md:block">
        <Brand />
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>
        <button
          onClick={() => navigateTo('dashboard')}
          className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition ${
            activePage === 'dashboard'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/30'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <LayoutDashboard size={19} />
          Dashboard
        </button>
        <p className="mb-4 mt-10 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Management
        </p>
        <button
          onClick={() => navigateTo('products')}
          className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
            activePage === 'products'
              ? 'bg-blue-600 font-medium text-white shadow-lg shadow-blue-950/30'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Boxes size={19} />
          Products
        </button>
        <button
          onClick={() => navigateTo('adjustment')}
          className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
            activePage === 'adjustment'
              ? 'bg-blue-600 font-medium text-white shadow-lg shadow-blue-950/30'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <ArrowDownUp size={19} />
          Stock Adjustment
        </button>
        <button
          onClick={() => navigateTo('reports')}
          className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
            activePage === 'reports'
              ? 'bg-blue-600 font-medium text-white shadow-lg shadow-blue-950/30'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <BarChart3 size={19} />
          Reports
        </button>
        <button
          onClick={() => navigateTo('reorder')}
          className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
            activePage === 'reorder'
              ? 'bg-blue-600 font-medium text-white shadow-lg shadow-blue-950/30'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <ShoppingCart size={19} />
          Smart Reorder
        </button>
        <button
          onClick={() => navigateTo('settings')}
          className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
            activePage === 'settings'
              ? 'bg-blue-600 font-medium text-white shadow-lg shadow-blue-950/30'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <SettingsIcon size={19} />
          Settings
        </button>
        <div className="absolute bottom-7 left-6 text-xs text-slate-500">
          StockWise © 2026
        </div>
      </aside>

      <main className="min-h-screen md:ml-64">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-950 px-5 py-3 text-white md:hidden">
          <Brand />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation"
            className="rounded-lg p-2 hover:bg-slate-800"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="space-y-1 border-b border-slate-200 bg-slate-900 px-5 py-3 text-white md:hidden">
            <button
              onClick={() => navigateTo('dashboard')}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm ${
                activePage === 'dashboard' ? 'bg-blue-600' : 'hover:bg-slate-800'
              }`}
            >
              <LayoutDashboard size={18} />
              Dashboard
            </button>
            <button
              onClick={() => navigateTo('products')}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm ${
                activePage === 'products' ? 'bg-blue-600' : 'hover:bg-slate-800'
              }`}
            >
              <Boxes size={18} />
              Products
            </button>
            <button
              onClick={() => navigateTo('adjustment')}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm ${
                activePage === 'adjustment' ? 'bg-blue-600' : 'hover:bg-slate-800'
              }`}
            >
              <ArrowDownUp size={18} />
              Stock Adjustment
            </button>
            <button
              onClick={() => navigateTo('reports')}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm ${
                activePage === 'reports' ? 'bg-blue-600' : 'hover:bg-slate-800'
              }`}
            >
              <BarChart3 size={18} />
              Reports
            </button>
            <button
              onClick={() => navigateTo('reorder')}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm ${
                activePage === 'reorder' ? 'bg-blue-600' : 'hover:bg-slate-800'
              }`}
            >
              <ShoppingCart size={18} />
              Smart Reorder
            </button>
            <button
              onClick={() => navigateTo('settings')}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm ${
                activePage === 'settings' ? 'bg-blue-600' : 'hover:bg-slate-800'
              }`}
            >
              <SettingsIcon size={18} />
              Settings
            </button>
          </div>
        )}

        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-5 py-5 backdrop-blur md:px-10">
          <div>
            <p className="text-sm font-medium text-blue-600">Welcome to StockWise</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">
              {activePage === 'dashboard' ? 'Dashboard' : activePage === 'products' ? 'Products' : activePage === 'adjustment' ? 'Stock Adjustment' : activePage === 'reports' ? 'Reports' : activePage === 'reorder' ? 'Smart Reorder' : 'Settings'}
            </h2>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-3">
            <button
              type="button"
              onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold transition hover:bg-slate-50"
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
              <span className="hidden sm:inline">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
            </button>
            <button
              onClick={fetchProducts}
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold transition hover:bg-slate-50 disabled:opacity-50 sm:flex-none sm:px-4"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
            <button
              onClick={openAddModal}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 sm:flex-none sm:px-4"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-5 md:p-10">
          {activePage === 'dashboard' && (
            <>
              <div className="mb-7">
                <h3 className="text-lg font-bold">Inventory Overview</h3>
            <p className="mt-1 text-sm text-slate-500">
              Monitor and manage your stock in one place.
            </p>
          </div>

          {notice && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              <CheckCircle2 size={18} />
              <span>{notice}</span>
              <button onClick={() => setNotice('')} className="ml-auto" aria-label="Dismiss message">
                <X size={17} />
              </button>
            </div>
          )}

          {actionError && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} />
              <span>{actionError}</span>
              <button onClick={() => setActionError('')} className="ml-auto" aria-label="Dismiss error">
                <X size={17} />
              </button>
            </div>
          )}

          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total Products" value={totalProducts} icon={<Package />} color="blue" />
            <StatCard title="Total Stock Units" value={totalQuantity} icon={<Boxes />} color="violet" />
            <StatCard title="Inventory Value" value={`₹${totalValue.toLocaleString('en-IN')}`} icon={<IndianRupee />} color="green" />
            <StatCard title="Low Stock Items" value={lowStock} icon={<TrendingUp />} color="orange" />
          </section>

          <section className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <BarChart3 size={20} />
                </div>
                <div>
                  <h3 className="font-bold">Inventory Analytics</h3>
                  <p className="text-sm text-slate-500">Inventory value by category</p>
                </div>
              </div>
              {categoryAnalytics.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">Add products to view category analytics.</p>
              ) : (
                <div className="space-y-4">
                  {categoryAnalytics.map((item) => (
                    <div key={item.category}>
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-slate-700">{item.category}</span>
                        <span className="text-slate-500">₹{item.value.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-blue-600 transition-all"
                          style={{ width: `${(item.value / highestCategoryValue) * 100}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{item.count} product{item.count === 1 ? '' : 's'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600">
                  <Bell size={20} />
                </div>
                <div>
                  <h3 className="font-bold">Stock Alerts</h3>
                  <p className="text-sm text-slate-500">Products that need attention</p>
                </div>
              </div>
              {alertProducts.length === 0 ? (
                <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
                  <CheckCircle2 className="mb-2" size={20} />
                  All products have healthy stock levels.
                </div>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {alertProducts.map((product) => {
                    const quantity = Number(product.quantity || 0)
                    const out = quantity <= 0
                    return (
                      <div key={product._id} className={`flex items-center justify-between gap-3 rounded-xl p-3 ${out ? 'bg-red-50' : 'bg-orange-50'}`}>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">{product.name}</p>
                          <p className="text-xs text-slate-500">{product.sku}</p>
                        </div>
                        <span className={`shrink-0 text-xs font-bold ${out ? 'text-red-600' : 'text-orange-600'}`}>
                          {out ? 'Out of stock' : `${quantity} left`}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </section>

            </>
          )}

          {activePage === 'products' && (
            <section id="product-inventory" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 md:p-6">
              <div className="mb-4">
                <h3 className="text-lg font-bold">Product Inventory</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Search, filter, sort, and manage your products
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="relative sm:col-span-2 xl:col-span-1">
                  <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, SKU, category..."
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  aria-label="Filter by category"
                >
                  <option value="all">All categories</option>
                  {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
                <select
                  value={stockFilter}
                  onChange={(e) => setStockFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  aria-label="Filter by stock status"
                >
                  <option value="all">All stock statuses</option>
                  <option value="in-stock">In stock</option>
                  <option value="low-stock">Low stock</option>
                  <option value="out-of-stock">Out of stock</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  aria-label="Sort products"
                >
                  <option value="name">Sort: Name (A–Z)</option>
                  <option value="quantity-low">Quantity (Low to high)</option>
                  <option value="quantity-high">Quantity (High to low)</option>
                  <option value="price-low">Price (Low to high)</option>
                  <option value="price-high">Price (High to low)</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="py-20 text-center text-slate-500">
                <RefreshCw className="mx-auto mb-3 animate-spin text-blue-600" size={30} />
                Loading inventory...
              </div>
            ) : error ? (
              <div className="px-5 py-16 text-center">
                <AlertCircle className="mx-auto mb-3 text-red-500" size={32} />
                <p className="font-semibold text-slate-800">Unable to load inventory</p>
                <p className="mt-1 text-sm text-slate-500">{error}</p>
                <button onClick={fetchProducts} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
                  Try Again
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Package size={28} />
                </div>
                <p className="font-semibold text-slate-800">
                  {products.length === 0 ? 'Your inventory is empty' : 'No matching products found'}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {products.length === 0 ? 'Add your first product to get started.' : 'Try changing your search or filters.'}
                </p>
                {products.length === 0 && (
                  <button onClick={openAddModal} className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                    + Add Your First Product
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Product</th>
                      <th className="px-6 py-4 font-semibold">SKU</th>
                      <th className="px-6 py-4 font-semibold">Category</th>
                      <th className="px-6 py-4 font-semibold">Quantity</th>
                      <th className="px-6 py-4 font-semibold">Price</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((product) => (
                      <tr key={product._id} className="transition hover:bg-slate-50/80">
                        <td className="px-6 py-4 font-semibold text-slate-800">{product.name}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{product.sku}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{product.category}</td>
                        <td className="px-6 py-4 text-sm font-semibold">{product.quantity}</td>
                        <td className="px-6 py-4 text-sm font-semibold">₹{Number(product.price).toLocaleString('en-IN')}</td>
                        <td className="px-6 py-4"><StockBadge quantity={product.quantity} /></td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditModal(product)}
                              title="Edit product"
                              aria-label={`Edit ${product.name}`}
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => deleteProduct(product._id)}
                              title="Delete product"
                              aria-label={`Delete ${product.name}`}
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400 sm:px-6">
              Showing {filteredProducts.length} of {totalProducts} products
            </div>
            </section>
          )}

          {activePage === 'adjustment' && (
            <section className="mx-auto max-w-3xl">
              <div className="mb-6">
                <h3 className="text-lg font-bold">Stock Adjustment</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Increase or decrease the quantity of an existing product.
                </p>
              </div>

              {notice && (
                <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                  <CheckCircle2 size={18} />
                  <span>{notice}</span>
                  <button onClick={() => setNotice('')} className="ml-auto" aria-label="Dismiss message">
                    <X size={17} />
                  </button>
                </div>
              )}

              {actionError && (
                <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={18} />
                  <span>{actionError}</span>
                  <button onClick={() => setActionError('')} className="ml-auto" aria-label="Dismiss error">
                    <X size={17} />
                  </button>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                {loading ? (
                  <div className="py-12 text-center text-slate-500">
                    <RefreshCw className="mx-auto mb-3 animate-spin text-blue-600" size={30} />
                    Loading products...
                  </div>
                ) : error ? (
                  <div className="py-10 text-center">
                    <AlertCircle className="mx-auto mb-3 text-red-500" size={30} />
                    <p className="font-semibold">Unable to load products</p>
                    <p className="mt-1 text-sm text-slate-500">{error}</p>
                    <button onClick={fetchProducts} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
                      Try Again
                    </button>
                  </div>
                ) : products.length === 0 ? (
                  <div className="py-10 text-center">
                    <Package className="mx-auto mb-3 text-slate-400" size={32} />
                    <p className="font-semibold">No products available</p>
                    <p className="mt-1 text-sm text-slate-500">Add a product before adjusting stock.</p>
                    <button onClick={() => navigateTo('products')} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
                      Go to Products
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleStockAdjustment} className="space-y-5">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">Select Product</label>
                      <select
                        required
                        value={adjustmentProductId}
                        onChange={(e) => setAdjustmentProductId(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="">Choose a product</option>
                        {products.map((product) => (
                          <option key={product._id} value={product._id}>
                            {product.name} ({product.sku}) — Current stock: {product.quantity}
                          </option>
                        ))}
                      </select>
                    </div>

                    {adjustmentProductId && (() => {
                      const selectedProduct = products.find((item) => item._id === adjustmentProductId)
                      return selectedProduct ? (
                        <div className="rounded-xl bg-blue-50 p-4">
                          <p className="text-sm font-medium text-blue-800">{selectedProduct.name}</p>
                          <p className="mt-1 text-sm text-blue-700">
                            Current quantity: <strong>{selectedProduct.quantity}</strong> units
                          </p>
                        </div>
                      ) : null
                    })()}

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">Adjustment Type</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setAdjustmentType('add')}
                          className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                            adjustmentType === 'add'
                              ? 'border-green-300 bg-green-50 text-green-700'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <PlusCircle size={18} /> Add Stock
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdjustmentType('remove')}
                          className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                            adjustmentType === 'remove'
                              ? 'border-orange-300 bg-orange-50 text-orange-700'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <MinusCircle size={18} /> Remove Stock
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">Quantity</label>
                      <input
                        required
                        type="number"
                        min="1"
                        step="1"
                        value={adjustmentAmount}
                        onChange={(e) => setAdjustmentAmount(e.target.value)}
                        placeholder="Enter quantity to add or remove"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">Reason (optional)</label>
                      <input
                        type="text"
                        value={adjustmentReason}
                        onChange={(e) => setAdjustmentReason(e.target.value)}
                        placeholder="e.g. New stock received, damaged items"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                      <p className="mt-2 text-xs text-slate-400">
                        This reason is for your reference only and is not saved in the database.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={adjusting || !adjustmentProductId || !adjustmentAmount}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {adjusting ? <RefreshCw size={17} className="animate-spin" /> : <ArrowDownUp size={17} />}
                      {adjusting ? 'Updating Stock...' : 'Update Stock'}
                    </button>
                  </form>
                )}
              </div>
            </section>
          )}

          {activePage === 'reports' && (
            <section className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-lg font-bold">Inventory Reports</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    A live summary of your current inventory.
                  </p>
                </div>
                <button
                  onClick={exportReportsCsv}
                  disabled={loading || products.length === 0}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Download size={17} />
                  Export CSV
                </button>
              </div>

              {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-slate-500">
                  <RefreshCw className="mx-auto mb-3 animate-spin text-blue-600" size={30} />
                  Loading report data...
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-12 text-center">
                  <AlertCircle className="mx-auto mb-3 text-red-500" size={30} />
                  <p className="font-semibold text-slate-800">Unable to load reports</p>
                  <p className="mt-1 text-sm text-slate-600">{error}</p>
                  <button onClick={fetchProducts} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
                    Try Again
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard title="Total Products" value={totalProducts} icon={<Package />} color="blue" />
                    <StatCard title="Total Stock Units" value={totalQuantity} icon={<Boxes />} color="violet" />
                    <StatCard title="Inventory Value" value={`₹${totalValue.toLocaleString('en-IN')}`} icon={<IndianRupee />} color="green" />
                    <StatCard title="Products Needing Attention" value={lowStockProducts.length + outOfStockProducts.length} icon={<AlertTriangle />} color="orange" />
                  </div>

                  <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                      <h3 className="font-bold">Stock Status Summary</h3>
                      <p className="mt-1 text-sm text-slate-500">Number of products in each stock state</p>
                      <div className="mt-5 space-y-4">
                        <div className="flex items-center justify-between rounded-xl bg-green-50 p-4">
                          <span className="text-sm font-semibold text-green-700">In Stock</span>
                          <span className="text-lg font-bold text-green-700">{products.filter((product) => Number(product.quantity) > 10).length}</span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-orange-50 p-4">
                          <span className="text-sm font-semibold text-orange-700">Low Stock (1–10)</span>
                          <span className="text-lg font-bold text-orange-700">{lowStockProducts.length}</span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-red-50 p-4">
                          <span className="text-sm font-semibold text-red-700">Out of Stock</span>
                          <span className="text-lg font-bold text-red-700">{outOfStockProducts.length}</span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                      <h3 className="font-bold">Category Summary</h3>
                      <p className="mt-1 text-sm text-slate-500">Products and inventory value by category</p>
                      {categoryAnalytics.length === 0 ? (
                        <p className="py-8 text-center text-sm text-slate-400">No category data available yet.</p>
                      ) : (
                        <div className="mt-4 max-h-64 space-y-3 overflow-y-auto">
                          {categoryAnalytics.map((item) => (
                            <div key={item.category} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-800">{item.category}</p>
                                <p className="text-xs text-slate-500">{item.count} product{item.count === 1 ? '' : 's'}</p>
                              </div>
                              <p className="shrink-0 text-sm font-bold text-slate-700">₹{item.value.toLocaleString('en-IN')}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 p-5 sm:p-6">
                      <h3 className="font-bold">Products Requiring Attention</h3>
                      <p className="mt-1 text-sm text-slate-500">Low-stock and out-of-stock products</p>
                    </div>
                    {alertProducts.length === 0 ? (
                      <div className="p-8 text-center text-sm text-green-700">
                        <CheckCircle2 className="mx-auto mb-2" size={24} />
                        All products have healthy stock levels.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left">
                          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                            <tr>
                              <th className="px-5 py-3 font-semibold">Product</th>
                              <th className="px-5 py-3 font-semibold">SKU</th>
                              <th className="px-5 py-3 font-semibold">Category</th>
                              <th className="px-5 py-3 font-semibold">Quantity</th>
                              <th className="px-5 py-3 font-semibold">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {alertProducts.map((product) => (
                              <tr key={product._id}>
                                <td className="px-5 py-3 text-sm font-semibold">{product.name}</td>
                                <td className="px-5 py-3 text-sm text-slate-500">{product.sku}</td>
                                <td className="px-5 py-3 text-sm text-slate-600">{product.category}</td>
                                <td className="px-5 py-3 text-sm font-semibold">{product.quantity}</td>
                                <td className="px-5 py-3"><StockBadge quantity={product.quantity} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    Report values are calculated from the current product data. No report history is stored.
                  </p>
                </>
              )}
            </section>
          )}

          {activePage === 'reorder' && (
            <section className="space-y-6">
              <div>
                <h3 className="text-lg font-bold">Smart Reorder</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Identify products that may need restocking and view suggested quantities.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <h3 className="font-bold">Reorder Settings</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Choose when an item should appear on this list and the stock level you want to reach.
                  </p>
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Minimum Stock Threshold
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={minimumStock}
                        onChange={(e) => setMinimumStock(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Target Stock Level
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={targetStock}
                        onChange={(e) => setTargetStock(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-slate-400">
                    These settings are saved in this browser only.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 xl:grid-cols-1">
                  <StatCard
                    title="Products to Reorder"
                    value={smartReorderProducts.length}
                    icon={<ShoppingCart />}
                    color="orange"
                  />
                  <StatCard
                    title="Minimum Threshold"
                    value={`${minimumStock} units`}
                    icon={<AlertTriangle />}
                    color="blue"
                  />
                  <StatCard
                    title="Target Stock"
                    value={`${targetStock} units`}
                    icon={<Boxes />}
                    color="green"
                  />
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-5 sm:p-6">
                  <h3 className="font-bold">Recommended Reorder List</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Suggested quantities are calculated from current stock and your target level.
                  </p>
                </div>

                {loading ? (
                  <div className="py-16 text-center text-slate-500">
                    <RefreshCw className="mx-auto mb-3 animate-spin text-blue-600" size={30} />
                    Loading reorder suggestions...
                  </div>
                ) : error ? (
                  <div className="px-5 py-12 text-center">
                    <AlertCircle className="mx-auto mb-3 text-red-500" size={30} />
                    <p className="font-semibold text-slate-800">Unable to load reorder suggestions</p>
                    <p className="mt-1 text-sm text-slate-500">{error}</p>
                    <button onClick={fetchProducts} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
                      Try Again
                    </button>
                  </div>
                ) : smartReorderProducts.length === 0 ? (
                  <div className="p-10 text-center">
                    <CheckCircle2 className="mx-auto mb-3 text-green-600" size={30} />
                    <p className="font-semibold text-slate-800">No products need reordering</p>
                    <p className="mt-1 text-sm text-slate-500">
                      All products are above your minimum stock threshold.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-5 py-4 font-semibold">Product</th>
                          <th className="px-5 py-4 font-semibold">SKU</th>
                          <th className="px-5 py-4 font-semibold">Current Stock</th>
                          <th className="px-5 py-4 font-semibold">Target Stock</th>
                          <th className="px-5 py-4 font-semibold">Suggested Reorder</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {smartReorderProducts.map((product) => {
                          const quantity = Number(product.quantity || 0)
                          const suggested = Math.max(targetStock - quantity, 0)
                          return (
                            <tr key={product._id}>
                              <td className="px-5 py-4 text-sm font-semibold text-slate-800">{product.name}</td>
                              <td className="px-5 py-4 text-sm text-slate-500">{product.sku}</td>
                              <td className="px-5 py-4 text-sm font-semibold text-orange-600">{quantity}</td>
                              <td className="px-5 py-4 text-sm">{targetStock}</td>
                              <td className="px-5 py-4 text-sm font-bold text-blue-600">{suggested} units</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-400">
                These are recommendations only. No purchase order is created and no reorder history is stored.
              </p>
            </section>
          )}

          {activePage === 'settings' && (
            <section className="mx-auto max-w-3xl space-y-6">
              <div>
                <h3 className="text-lg font-bold">Settings</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Manage your StockWise preferences for inventory alerts and reorder suggestions.
                </p>
              </div>

              {notice && (
                <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                  <CheckCircle2 size={18} />
                  <span>{notice}</span>
                  <button onClick={() => setNotice('')} className="ml-auto" aria-label="Dismiss message">
                    <X size={17} />
                  </button>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                      {theme === 'light' ? <Moon size={22} /> : <Sun size={22} />}
                    </div>
                    <div>
                      <h4 className="font-bold">Appearance</h4>
                      <p className="text-sm text-slate-500">Choose the theme for your StockWise workspace.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
                    Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
                  </button>
                </div>
                <p className="mt-3 text-xs text-slate-400">Your appearance preference is saved automatically in this browser.</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <SettingsIcon size={22} />
                  </div>
                  <div>
                    <h4 className="font-bold">Inventory Preferences</h4>
                    <p className="text-sm text-slate-500">These values are also used by Smart Reorder.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Minimum Stock Threshold
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={minimumStock}
                      onChange={(e) => setMinimumStock(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                    <p className="mt-2 text-xs text-slate-400">
                      Products at or below this quantity appear in Smart Reorder.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Target Stock Level
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={targetStock}
                      onChange={(e) => setTargetStock(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                    <p className="mt-2 text-xs text-slate-400">
                      Smart Reorder uses this value to calculate suggested quantities.
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">
                    Preferences are saved automatically in this browser.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetSettings}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <RotateCcw size={16} />
                    Reset to Defaults
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm text-blue-800">
                <p className="font-semibold">Default preferences</p>
                <p className="mt-1">Minimum stock threshold: 10 units · Target stock level: 25 units.</p>
                <p className="mt-2 text-xs text-blue-700">
                  These settings are stored locally in your browser and do not change your product records or database.
                </p>
              </div>
            </section>
          )}
        </div>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:p-4">
          <div className="my-auto max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
              <div>
                <h3 className="text-xl font-bold">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the product details below.
                </p>
              </div>
              <button onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Close form">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
              {[
                { name: 'name', label: 'Product Name', placeholder: 'e.g. Wireless Mouse', type: 'text' },
                { name: 'sku', label: 'SKU', placeholder: 'e.g. WM001', type: 'text' },
                { name: 'category', label: 'Category', placeholder: 'e.g. Electronics', type: 'text' },
                { name: 'quantity', label: 'Quantity', placeholder: 'Enter quantity', type: 'number' },
                { name: 'price', label: 'Price (₹)', placeholder: 'Enter price', type: 'number' }
              ].map((field) => (
                <div key={field.name}>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {field.label}
                  </label>
                  <input
                    required
                    type={field.type}
                    min={field.type === 'number' ? '0' : undefined}
                    step={field.name === 'price' ? '0.01' : '1'}
                    value={form[field.name]}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              ))}

              {actionError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {actionError}
                </p>
              )}

              <div className="flex flex-col-reverse justify-end gap-3 pt-3 sm:flex-row">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold hover:bg-slate-50">
                  Cancel
                </button>
                <button disabled={saving} type="submit" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-xl bg-blue-600 p-2.5 shadow-lg shadow-blue-900/30">
        <Package size={25} />
      </div>
      <div>
        <h1 className="text-xl font-bold tracking-tight">StockWise</h1>
        <p className="text-xs text-slate-400">Inventory Management</p>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    violet: 'bg-violet-50 text-violet-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600'
  }

  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-6">
      <div className={`mb-5 inline-flex rounded-xl p-3 ${colors[color]}`}>
        {icon}
      </div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <h3 className="mt-2 break-words text-2xl font-bold tracking-tight text-slate-900">{value}</h3>
    </div>
  )
}

function StockBadge({ quantity }) {
  const amount = Number(quantity)

  if (amount <= 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
        <AlertCircle size={13} /> Out of Stock
      </span>
    )
  }

  if (amount <= 10) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
        <AlertTriangle size={13} /> Low Stock
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
      <CheckCircle2 size={13} /> In Stock
    </span>
  )
}

export default App
