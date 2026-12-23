import React, { useRef, useState } from 'react';
import './Profile.css';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

function resizeImageToDataUrl(file, maxSize = 240) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const Profile = ({ adminProfile, onUpdateProfile, onLogout }) => {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(adminProfile);
  const fileInputRef = useRef(null);

  const handleStartEdit = () => {
    setForm(adminProfile);
    setEditing(true);
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 240);
      setForm((prev) => ({ ...prev, profileImage: dataUrl }));
    } catch {
      toast.error('Could not process selected image.');
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Admin name and email are required.');
      return;
    }
    onUpdateProfile({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      kitchenName: form.kitchenName.trim(),
      hours: form.hours.trim(),
      profileImage: form.profileImage || ''
    });
    setEditing(false);
    toast.success('Admin profile updated successfully.');
  };

  const active = editing ? form : adminProfile;
  const initial = (active.name || 'A').trim().charAt(0).toUpperCase();

  return (
    <div className="admin-profile-page">
      <section className="admin-profile-hero">
        <div className="admin-profile-hero-lead">
          <div className="admin-hero-avatar">
            {active.profileImage ? (
              <img src={active.profileImage} alt={active.name} className="admin-hero-avatar-img" />
            ) : (
              initial
            )}
          </div>
          <div>
            <span className="admin-hero-badge">Kitchen Administrator</span>
            <h1>{active.name}</h1>
            <p>{active.email}{active.phone ? ` • ${active.phone}` : ''}</p>
          </div>
        </div>

        <div className="admin-hero-actions">
          <button type="button" className="admin-hero-btn-white" onClick={() => navigate('/')}>
            ← Back to Dashboard
          </button>
          <button type="button" className="admin-hero-btn-outline" onClick={onLogout}>
            Logout
          </button>
        </div>
      </section>

      <form className="admin-profile-card" onSubmit={handleSave}>
        <div className="admin-profile-card-head">
          <div>
            <h2>Admin &amp; Kitchen Profile</h2>
            <p>Manage administrator photo, contact details, and kitchen hub hours.</p>
          </div>

          {!editing ? (
            <button type="button" className="admin-primary-btn" onClick={handleStartEdit}>
              ✎ Edit Details
            </button>
          ) : (
            <div className="admin-profile-edit-btns">
              <button
                type="button"
                className="admin-confirm-no"
                onClick={() => { setForm(adminProfile); setEditing(false); }}
              >
                Cancel
              </button>
              <button type="submit" className="admin-primary-btn">
                Save Changes
              </button>
            </div>
          )}
        </div>

        {editing && (
          <div className="admin-photo-editor">
            <div className="admin-photo-preview">
              {form.profileImage ? (
                <img src={form.profileImage} alt={form.name} />
              ) : (
                <span>{initial}</span>
              )}
            </div>
            <div className="admin-photo-controls">
              <strong>Admin Profile Photo</strong>
              <span>Upload or replace your administrator avatar image.</span>
              <div className="admin-photo-btns">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  hidden
                />
                <button
                  type="button"
                  className="admin-photo-upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {form.profileImage ? 'Change Photo' : 'Add Photo'}
                </button>
                {form.profileImage && (
                  <button
                    type="button"
                    className="admin-photo-remove-btn"
                    onClick={() => setForm((p) => ({ ...p, profileImage: '' }))}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="admin-profile-grid">
          <div className="admin-field">
            <label>Admin Name</label>
            {editing ? (
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            ) : (
              <div className="admin-readonly-box">{active.name}</div>
            )}
          </div>

          <div className="admin-field">
            <label>Admin Email</label>
            {editing ? (
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
            ) : (
              <div className="admin-readonly-box">{active.email}</div>
            )}
          </div>

          <div className="admin-field">
            <label>Helpline Phone</label>
            {editing ? (
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              />
            ) : (
              <div className="admin-readonly-box">{active.phone || 'Not provided'}</div>
            )}
          </div>

          <div className="admin-field">
            <label>Kitchen Hub Name</label>
            {editing ? (
              <input
                type="text"
                value={form.kitchenName}
                onChange={(e) => setForm((p) => ({ ...p, kitchenName: e.target.value }))}
              />
            ) : (
              <div className="admin-readonly-box">{active.kitchenName}</div>
            )}
          </div>
        </div>

        <div className="admin-field">
          <label>Operating Hours</label>
          {editing ? (
            <input
              type="text"
              value={form.hours}
              onChange={(e) => setForm((p) => ({ ...p, hours: e.target.value }))}
            />
          ) : (
            <div className="admin-readonly-box">{active.hours}</div>
          )}
        </div>
      </form>
    </div>
  );
};

export default Profile;
