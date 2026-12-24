import React, { useState } from 'react';
import './Add.css';
import { assets } from '../../assets/assets';
import axios from 'axios';
import { toast } from 'react-toastify';

const CATEGORIES = [
  'Salad', 'Rolls', 'Deserts', 'Sandwich', 'Cake', 'Pure Veg', 'Pasta', 'Noodles',
  'Biryani', 'Pizza', 'Burgers', 'South Indian', 'North Indian', 'Momos', 'Beverages', 'Thali'
];

const Add = ({ url, adminToken, onUnauthorized }) => {
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState({
    name: '',
    flavour: '',
    description: '',
    price: '',
    category: 'South Indian',
    veg: true
  });

  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (!image) {
      toast.error('Please upload a dish image.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('image', image);
      formData.append('name', data.name.trim());
      formData.append('flavour', data.flavour.trim() || "Chef's Classic");
      formData.append('description', data.description.trim());
      formData.append('price', Number(data.price));
      formData.append('category', data.category);
      formData.append('veg', String(data.veg));

      const response = await axios.post(`${url}/api/food/add`, formData, {
        headers: { token: adminToken }
      });
      if (response.data?.success) {
        setData({
          name: '',
          flavour: '',
          description: '',
          price: '',
          category: 'South Indian',
          veg: true
        });
        setImage(null);
        toast.success(response.data.message || 'Dish added to menu');
      } else {
        toast.error(response.data?.message || 'Could not add dish');
      }
    } catch (err) {
      if ((err?.response?.status === 401 || err?.response?.status === 403) && onUnauthorized) {
        onUnauthorized();
        return;
      }
      toast.error('Network error while adding dish');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-add-page">
      <div className="admin-page-head">
        <div>
          <h1>Add New Dish</h1>
          <p>Includes Pure Veg / Non-Veg selection and Flavour tag so new dishes match the storefront catalog</p>
        </div>
      </div>

      <form className="admin-add-card" onSubmit={onSubmitHandler}>
        <div className="admin-upload-box">
          <label htmlFor="image" className="admin-upload-label">
            <img
              src={image ? URL.createObjectURL(image) : assets.upload_area}
              alt="Upload preview"
              className={image ? 'has-preview' : ''}
            />
            <div>
              <strong>{image ? image.name : 'Click to Upload Dish Image'}</strong>
              <span>PNG or JPG • Recommended square or 4:3 food photo</span>
            </div>
          </label>
          <input
            onChange={(e) => setImage(e.target.files?.[0] || null)}
            type="file"
            id="image"
            accept="image/*"
            hidden
          />
        </div>

        <div className="admin-add-two-col">
          <div className="admin-field">
            <label htmlFor="addName">Dish Name</label>
            <input
              id="addName"
              onChange={onChangeHandler}
              value={data.name}
              type="text"
              name="name"
              placeholder="e.g. Ghee Karam Dosa"
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="addFlavour">Flavour / Specialty Tag</label>
            <input
              id="addFlavour"
              onChange={onChangeHandler}
              value={data.flavour}
              type="text"
              name="flavour"
              placeholder="e.g. Spicy Ghee Roast"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="addCategory">Category (16 Cuisines)</label>
            <select
              id="addCategory"
              onChange={onChangeHandler}
              name="category"
              value={data.category}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="admin-field">
            <label htmlFor="addPrice">Price ($)</label>
            <input
              id="addPrice"
              onChange={onChangeHandler}
              value={data.price}
              type="number"
              min="1"
              name="price"
              placeholder="e.g. 12"
              required
            />
          </div>
        </div>

        <div className="admin-field">
          <label>Dietary Classification</label>
          <div className="admin-veg-toggle-row">
            <button
              type="button"
              className={`admin-veg-toggle ${data.veg ? 'active veg' : ''}`}
              onClick={() => setData((prev) => ({ ...prev, veg: true }))}
            >
              <span className="dot veg" /> Pure Veg
            </button>
            <button
              type="button"
              className={`admin-veg-toggle ${!data.veg ? 'active non-veg' : ''}`}
              onClick={() => setData((prev) => ({ ...prev, veg: false }))}
            >
              <span className="dot non-veg" /> Non-Veg
            </button>
          </div>
        </div>

        <div className="admin-field">
          <label htmlFor="addDescription">Product Description</label>
          <textarea
            id="addDescription"
            onChange={onChangeHandler}
            value={data.description}
            name="description"
            rows={4}
            placeholder="e.g. Crispy golden rice crepe brushed with pure cow ghee and spiced karam podi..."
            required
          />
        </div>

        <button type="submit" disabled={submitting} className="admin-add-submit">
          {submitting ? 'Adding Dish...' : 'Add Dish to Menu'}
        </button>
      </form>
    </div>
  );
};

export default Add;
