import React, { useEffect, useMemo, useState } from 'react';
import './List.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const CATEGORIES = [
  'Salad', 'Rolls', 'Deserts', 'Sandwich', 'Cake', 'Pure Veg', 'Pasta', 'Noodles',
  'Biryani', 'Pizza', 'Burgers', 'South Indian', 'North Indian', 'Momos', 'Beverages', 'Thali'
];

const List = ({ url, adminToken, onUnauthorized }) => {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [dietFilter, setDietFilter] = useState('all'); // 'all' | 'veg' | 'non-veg'
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [editingDish, setEditingDish] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchList = async () => {
    try {
      const response = await axios.get(`${url}/api/food/list`);
      if (response.data?.success) {
        setList(response.data.data || []);
      } else {
        toast.error('Error loading menu list');
      }
    } catch {
      toast.error('Network error loading menu list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((item) => {
      if (catFilter !== 'All' && item.category !== catFilter) return false;
      const isVeg = item.veg !== false;
      if (dietFilter === 'veg' && !isVeg) return false;
      if (dietFilter === 'non-veg' && isVeg) return false;
      if (!q) return true;
      return (
        (item.name || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.flavour || '').toLowerCase().includes(q)
      );
    });
  }, [list, query, catFilter, dietFilter]);

  const removeFood = async (foodId) => {
    try {
      const response = await axios.post(
        `${url}/api/food/remove`,
        { id: foodId },
        { headers: { token: adminToken } }
      );
      setConfirmDeleteId(null);
      if (response.data?.success) {
        toast.success(response.data.message || 'Dish removed');
        await fetchList();
      } else {
        toast.error(response.data?.message || 'Could not remove dish');
      }
    } catch (err) {
      if ((err?.response?.status === 401 || err?.response?.status === 403) && onUnauthorized) {
        onUnauthorized();
        return;
      }
      toast.error('Network error removing dish');
    }
  };

  const handleOpenEdit = (item) => {
    setEditingDish({
      id: item._id,
      name: item.name || '',
      category: item.category || 'Salad',
      price: item.price || '',
      flavour: item.flavour || '',
      veg: item.veg !== false,
      description: item.description || '',
      image: item.image || '',
      newImageFile: null,
      newImagePreview: ''
    });
  };

  const handleEditImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditingDish((prev) => ({
      ...prev,
      newImageFile: file,
      newImagePreview: URL.createObjectURL(file)
    }));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingDish) return;
    setSavingEdit(true);
    try {
      const formData = new FormData();
      formData.append('id', editingDish.id);
      formData.append('name', editingDish.name);
      formData.append('category', editingDish.category);
      formData.append('price', editingDish.price);
      formData.append('flavour', editingDish.flavour);
      formData.append('veg', String(editingDish.veg));
      formData.append('description', editingDish.description);
      if (editingDish.newImageFile) {
        formData.append('image', editingDish.newImageFile);
      }

      const res = await axios.post(`${url}/api/food/update`, formData, {
        headers: { token: adminToken }
      });
      if (res.data?.success) {
        toast.success(`Updated "${editingDish.name}"`);
        setEditingDish(null);
        await fetchList();
      } else {
        toast.error(res.data?.message || 'Error updating dish');
      }
    } catch (err) {
      if ((err?.response?.status === 401 || err?.response?.status === 403) && onUnauthorized) {
        onUnauthorized();
        return;
      }
      toast.error('Network error updating dish');
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="admin-list-page">
      <div className="admin-page-head">
        <div>
          <h1>Menu Catalog ({filteredList.length} shown of {list.length})</h1>
          <p>Search, filter by 16 categories &amp; Veg/Non-Veg, edit dishes inline, or confirm before removing</p>
        </div>
        <button type="button" className="admin-primary-btn" onClick={() => navigate('/add')}>
          + Add New Dish
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="admin-catalog-toolbar">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search dish or flavour..."
          className="admin-catalog-search"
        />

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="admin-catalog-select"
        >
          <option value="All">All 16 Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <div className="admin-diet-pills">
          <button
            type="button"
            className={dietFilter === 'all' ? 'active' : ''}
            onClick={() => setDietFilter('all')}
          >
            All
          </button>
          <button
            type="button"
            className={dietFilter === 'veg' ? 'active veg' : ''}
            onClick={() => setDietFilter('veg')}
          >
            Veg
          </button>
          <button
            type="button"
            className={dietFilter === 'non-veg' ? 'active non-veg' : ''}
            onClick={() => setDietFilter('non-veg')}
          >
            Non-Veg
          </button>
        </div>
      </div>

      {loading ? (
        <div className="admin-empty-box">Loading catalog...</div>
      ) : filteredList.length === 0 ? (
        <div className="admin-empty-box">No dishes match your filter.</div>
      ) : (
        <div className="admin-catalog-grid">
          {filteredList.map((item) => {
            const isVeg = item.veg !== false;
            return (
              <article key={item._id} className="admin-dish-card">
                <div className="admin-dish-main">
                  <div className="admin-dish-top">
                    <div className="admin-dish-lead">
                      <img
                        src={`${url}/images/${item.image}`}
                        alt={item.name}
                        className="admin-dish-thumb"
                        loading="lazy"
                      />
                      <div className="admin-dish-titles">
                        <h3>{item.name}</h3>
                        <span>{item.category}</span>
                      </div>
                    </div>

                    <span
                      className={`admin-veg-mark ${isVeg ? 'veg' : 'non-veg'}`}
                      title={isVeg ? 'Pure Veg' : 'Non-Veg'}
                    >
                      <span className="admin-veg-dot" />
                    </span>
                  </div>

                  <div className="admin-dish-meta">
                    <span className="admin-flavour-pill">
                      {item.flavour || item.category}
                    </span>
                    <strong className="admin-dish-price">${item.price}</strong>
                  </div>

                  <p className="admin-dish-desc">{item.description}</p>
                </div>

                <div className="admin-dish-actions">
                  <button
                    type="button"
                    className="admin-edit-btn"
                    onClick={() => handleOpenEdit(item)}
                  >
                    ✎ Edit
                  </button>

                  {confirmDeleteId === item._id ? (
                    <div className="admin-delete-confirm">
                      <button
                        type="button"
                        className="admin-confirm-yes"
                        onClick={() => removeFood(item._id)}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        className="admin-confirm-no"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="admin-remove-btn"
                      onClick={() => setConfirmDeleteId(item._id)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Edit Dish Modal */}
      {editingDish && (
        <div className="admin-modal-backdrop" onClick={() => setEditingDish(null)}>
          <form
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEdit}
          >
            <div className="admin-modal-head">
              <h3>Edit Dish Details</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setEditingDish(null)}
              >
                ✕
              </button>
            </div>

            <div className="admin-modal-fields">
              <div className="admin-edit-image-row">
                <img
                  src={editingDish.newImagePreview || `${url}/images/${editingDish.image}`}
                  alt={editingDish.name}
                  className="admin-edit-thumb"
                />
                <div className="admin-edit-image-meta">
                  <strong>Dish Photo</strong>
                  <span>
                    {editingDish.newImageFile
                      ? editingDish.newImageFile.name
                      : 'Keep existing image or upload a new one'}
                  </span>
                  <label className="admin-edit-image-btn">
                    Change Dish Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleEditImagePick}
                      hidden
                    />
                  </label>
                </div>
              </div>

              <div className="admin-field">
                <label>Dish Name</label>
                <input
                  type="text"
                  value={editingDish.name}
                  onChange={(e) => setEditingDish((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div className="admin-modal-two">
                <div className="admin-field">
                  <label>Category</label>
                  <select
                    value={editingDish.category}
                    onChange={(e) => setEditingDish((prev) => ({ ...prev, category: e.target.value }))}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="admin-field">
                  <label>Price ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={editingDish.price}
                    onChange={(e) => setEditingDish((prev) => ({ ...prev, price: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="admin-modal-two">
                <div className="admin-field">
                  <label>Flavour Tag</label>
                  <input
                    type="text"
                    value={editingDish.flavour}
                    onChange={(e) => setEditingDish((prev) => ({ ...prev, flavour: e.target.value }))}
                    placeholder="e.g. Spicy Hyderabadi"
                  />
                </div>

                <div className="admin-field">
                  <label>Dietary</label>
                  <select
                    value={String(editingDish.veg)}
                    onChange={(e) => setEditingDish((prev) => ({ ...prev, veg: e.target.value === 'true' }))}
                  >
                    <option value="true">Pure Veg</option>
                    <option value="false">Non-Veg</option>
                  </select>
                </div>
              </div>

              <div className="admin-field">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={editingDish.description}
                  onChange={(e) => setEditingDish((prev) => ({ ...prev, description: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-confirm-no"
                onClick={() => setEditingDish(null)}
              >
                Cancel
              </button>
              <button type="submit" disabled={savingEdit} className="admin-primary-btn">
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default List;
