import React from 'react';
import './ExploreMenu.css';
import { menu_list } from '../../assets/assets';
import { useNavigate } from 'react-router-dom';

const ExploreMenu = ({ category, setCategory, isMenuPage = false }) => {
  const navigate = useNavigate();

  const handleShowAll = () => {
    setCategory("All");
    if (!isMenuPage) {
      navigate('/menu');
    }
  };

  return (
    <div className={`explore-menu ${isMenuPage ? 'is-menu-page' : ''}`} id='explore-menu'>
      <div className="explore-menu-header">
        <div>
          <h1>Explore our menu</h1>
          <p className='explore-menu-text'>
            Choose from a diverse menu featuring a delectable array of dishes. Our mission is to satisfy your cravings and elevate your dining experience, one delicious meal at a time.
          </p>
        </div>
        <button
          type="button"
          className="explore-menu-reset"
          onClick={handleShowAll}
        >
          Show All Categories
        </button>
      </div>

      <div className="explore-menu-list">
        {menu_list.map((item, index) => {
          const isActive = category === item.menu_name;
          return (
            <button
              type="button"
              onClick={() => setCategory(prev => (prev === item.menu_name ? "All" : item.menu_name))}
              key={index}
              className={`explore-menu-list-item ${isActive ? "is-active" : ""}`}
            >
              <img className={isActive ? "active" : ""} src={item.menu_image} alt={item.menu_name} />
              <p>{item.menu_name}</p>
            </button>
          );
        })}
      </div>
      <hr />
    </div>
  );
};

export default ExploreMenu;
