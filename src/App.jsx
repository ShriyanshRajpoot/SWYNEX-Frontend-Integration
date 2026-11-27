
import { useCallback, useEffect, useState } from 'react'
import {
  Package, LayoutDashboard, Plus, Search, RefreshCw,
  AlertCircle, Boxes, IndianRupee, Pencil, Trash2,
  X, CheckCircle2, AlertTriangle, TrendingUp
} from 'lucide-react'

const API_URL = 'http://localhost:5000/api/products'

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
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

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.sku} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const totalProducts = products.length
  const totalQuantity = products.reduce(
    (total, product) => total + Number(product.quantity || 0), 0
  )
  const totalValue = products.reduce(
    (total, product) =>
      total + Number(product.quantity || 0) * Number(product.price || 0), 0
  )
  const lowStock = products.filter(
    (product) => Number(product.quantity) > 0 && Number(product.quantity) <= 10
  ).length

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-64 bg-slate-950 p-6 text-white md:block">
        <div className="mb-12 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-2.5 shadow-lg shadow-blue-900/30">
            <Package size={25} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">StockWise</h1>
            <p className="text-xs text-slate-400">Inventory Management</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>
        <div className="flex items-center gap-3 rounded-xl bg-blue-600 px-4 py-3 font-medium shadow-lg shadow-blue-950/30">
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <p className="mb-4 mt-10 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Management
        </p>
        <button
          onClick={() => {
          document.getElementById('product-inventory')?.scrollIntoView({
          behavior: 'smooth'
    })
  }}
  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-300 transition hover:bg-slate-800 hover:text-white"
>
        <Boxes size={19} />
        Products
        </button>

        <div className="absolute bottom-7 left-6 text-xs text-slate-500">
          StockWise © 2026
        </div>
      </aside>

      <main className="min-h-screen md:ml-64">
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-5 py-5 backdrop-blur md:px-10">
          <div>
            <p className="text-sm font-medium text-blue-600">Welcome to StockWise</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">Dashboard</h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchProducts}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>
        </header>

        <div className="p-5 md:p-10">
          <div className="mb-7">
            <h3 className="text-lg font-bold">Inventory Overview</h3>
            <p className="mt-1 text-sm text-slate-500">
              Monitor and manage your stock in one place.
            </p>
          </div>

          {notice && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              <CheckCircle2 size={18} />
              {notice}
              <button onClick={() => setNotice('')} className="ml-auto">
                <X size={17} />
              </button>
            </div>
          )}

          {actionError && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} />
              {actionError}
              <button onClick={() => setActionError('')} className="ml-auto">
                <X size={17} />
              </button>
            </div>
          )}

          <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total Products" value={totalProducts} icon={<Package />} color="blue" />
            <StatCard title="Total Stock Units" value={totalQuantity} icon={<Boxes />} color="violet" />
            <StatCard title="Inventory Value" value={`₹${totalValue.toLocaleString('en-IN')}`} icon={<IndianRupee />} color="green" />
            <StatCard title="Low Stock Items" value={lowStock} icon={<TrendingUp />} color="orange" />
          </section>

          <section id="product-inventory"
           className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 md:p-6">
              <div>
                <h3 className="text-lg font-bold">Product Inventory</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Manage your products and stock levels
                </p>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
                />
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
                  {search ? 'No matching products found' : 'Your inventory is empty'}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {search ? 'Try a different search term.' : 'Add your first product to get started.'}
                </p>
                {!search && (
                  <button onClick={openAddModal} className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                    + Add Your First Product
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left">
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
                        <td className="px-6 py-4">
                          <StockBadge quantity={product.quantity} />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditModal(product)}
                              title="Edit product"
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => deleteProduct(product._id)}
                              title="Delete product"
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
            <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-400">
              Showing {filteredProducts.length} of {totalProducts} products
            </div>
          </section>
        </div>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h3 className="text-xl font-bold">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the product details below.
                </p>
              </div>
              <button onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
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

              <div className="flex justify-end gap-3 pt-3">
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

function StatCard({ title, value, icon, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    violet: 'bg-violet-50 text-violet-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600'
  }

  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className={`mb-5 inline-flex rounded-xl p-3 ${colors[color]}`}>
        {icon}
      </div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</h3>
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
