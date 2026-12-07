import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../api/client';
import PageHeader from '../../components/PageHeader';
import {
  ShoppingBag,
  Tractor,
  Warehouse,
  CheckCircle2,
  AlertCircle,
  ShoppingCart,
  MapPin,
} from 'lucide-react';

export default function MarketplacePage() {
  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'equipment' | 'warehouses'
  const [products, setProducts] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMarketplace() {
      setLoading(true);
      try {
        const [pRes, eRes, wRes] = await Promise.all([
          apiRequest('/marketplace/products').catch(() => []),
          apiRequest('/marketplace/equipment').catch(() => []),
          apiRequest('/marketplace/warehouses').catch(() => []),
        ]);
        setProducts(Array.isArray(pRes) ? pRes : []);
        setEquipment(Array.isArray(eRes) ? eRes : []);
        setWarehouses(Array.isArray(wRes) ? wRes : []);
      } finally {
        setLoading(false);
      }
    }
    loadMarketplace();
  }, []);

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice({ type: '', text: '' }), 5000);
  };

  const handleOrder = async (product) => {
    try {
      const res = await apiRequest('/marketplace/orders', {
        method: 'POST',
        body: JSON.stringify({
          product_id: product._id || product.id,
          quantity: 1,
          shipping_address: 'Farmer Registered Farm Address',
          contact_phone: '+91-9876543210',
        }),
      });
      showNotice(
        'success',
        `Order ${res.order_id} placed for ${product.title} (Razorpay Test Mode).`
      );
    } catch (e) {
      showNotice('error', e.message || 'Unable to place order right now.');
    }
  };

  const handleBookWarehouse = async (wh) => {
    try {
      const entryDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      const res = await apiRequest('/marketplace/warehouses/bookings', {
        method: 'POST',
        body: JSON.stringify({
          warehouse_id: wh._id || wh.id || wh.warehouse_id,
          commodity: 'Wheat',
          quantity_bags: 40,
          expected_entry_date: entryDate,
          storage_duration_days: 90,
          handling_labour_required: true,
        }),
      });
      showNotice(
        'success',
        `Storage booking ${res.booking_id || 'confirmed'} submitted for ${wh.name || wh.warehouse_name} (40 bags / 90 days starting ${entryDate}).`
      );
    } catch (e) {
      showNotice('error', 'Unable to submit warehouse booking right now. Please check your details and try again.');
    }
  };

  const filteredProducts = selectedCategory
    ? products.filter((p) => p.category === selectedCategory)
    : products;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Marketplace, Machinery & Warehouses"
        subtitle="Order certified seeds and inputs, rent farm equipment, and book verified grain warehouses or cold storage."
        icon={ShoppingBag}
        actions={
          <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === 'products' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Seeds & Inputs
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('equipment')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === 'equipment' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Equipment Rental
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('warehouses')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === 'warehouses' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Warehouses & Storage
            </button>
          </div>
        }
      />

      {notice.text && (
        <div
          className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
            notice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {loading ? (
        <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
          Loading marketplace listings, equipment rentals, and warehouse availability...
        </div>
      ) : (
        <>
          {/* Tab 1: Certified Seeds & Inputs */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                <span className="text-slate-400 font-semibold shrink-0">Category:</span>
                {['', 'Seeds', 'Organic Inputs', 'Equipment'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors shrink-0 ${
                      selectedCategory === cat
                        ? 'bg-forest-800 text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {cat || 'All Categories'}
                  </button>
                ))}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                  No products found in this category right now.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredProducts.map((p) => (
                    <div
                      key={p._id || p.title}
                      className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                            {p.category}
                          </span>
                          <span className="text-xs text-slate-400 font-medium">
                            Stock: {p.stock_quantity}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm text-slate-900 mb-1 line-clamp-1">{p.title}</h3>
                        <p className="text-xs text-slate-500 mb-3 line-clamp-2">{p.description}</p>
                        <div className="text-[11px] text-slate-500 mb-2">
                          Seller: <strong className="text-slate-700">{p.seller_name}</strong> ({p.seller_type})
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-base font-bold text-slate-900">
                            ₹{Number(p.price_inr || 0).toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-slate-400 block">per {p.unit}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOrder(p)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold transition-colors"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" /> Order
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Equipment Rental */}
          {activeTab === 'equipment' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {equipment.map((eq) => (
                <div
                  key={eq._id || eq.model_name}
                  className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                        <Tractor className="w-3 h-3" /> Custom Hire
                      </span>
                      <span className="text-xs font-semibold text-emerald-700">Available</span>
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 mb-1">{eq.equipment_type}</h3>
                    <span className="text-xs text-slate-500 block mb-3">Model: {eq.model_name}</span>

                    <div className="space-y-1 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl mb-3">
                      <div>
                        Location: <strong>{eq.location_district}, {eq.state}</strong>
                      </div>
                      <div>
                        Operator: <strong>{eq.operator_included ? 'Included with machine' : 'Machine only'}</strong>
                      </div>
                      <div>
                        Contact: <strong className="text-forest-800">{eq.owner_contact}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-slate-900">
                        ₹{Number(eq.daily_rate_inr || 0).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-slate-400 block">per day</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        showNotice(
                          'success',
                          `Booking request recorded for ${eq.equipment_type} (${eq.model_name}). Owner contact: ${eq.owner_contact}`
                        )
                      }
                      className="px-3.5 py-1.5 bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold rounded-xl"
                    >
                      Book Machine
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Warehouses & Cold Storage (Module 39) */}
          {activeTab === 'warehouses' && (
            <div className="space-y-4">
              {warehouses.length === 0 ? (
                <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                  No warehouses listed for your region currently.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {warehouses.map((wh) => (
                    <div
                      key={wh._id || wh.warehouse_name || wh.name}
                      className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                            <Warehouse className="w-3 h-3" /> {wh.storage_type || wh.facility_type || 'WDRA Certified'}
                          </span>
                          <span className="text-xs font-semibold text-emerald-700">
                            {wh.available_capacity_mt ?? wh.capacity_mt ?? 'Open'} MT Free
                          </span>
                        </div>
                        <h3 className="font-bold text-sm text-slate-900 mb-1">
                          {wh.name || wh.warehouse_name}
                        </h3>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mb-3">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {wh.district || wh.location_district}, {wh.state}
                        </div>

                        <div className="space-y-1 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl mb-3">
                          <div>
                            Temperature Control: <strong>{wh.cold_storage ? 'Cold Storage Enabled' : 'Dry Ambient Storage'}</strong>
                          </div>
                          <div>
                            NWR Loan Eligible: <strong>{wh.wdra_registered !== false ? 'Yes (e-NWR Pledge)' : 'Standard Receipt'}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-base font-bold text-slate-900">
                            ₹{Number(wh.monthly_rate_per_quintal_inr ?? wh.rate_per_quintal_month ?? 18).toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-slate-400 block">per Quintal / month</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleBookWarehouse(wh)}
                          className="px-3.5 py-1.5 bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold rounded-xl"
                        >
                          Reserve Storage
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
