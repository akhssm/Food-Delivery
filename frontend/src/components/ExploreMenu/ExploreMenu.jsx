import React, { useEffect, useRef } from 'react';
import './ExploreMenu.css';
import { menu_list } from '../../assets/assets';
import { useNavigate } from 'react-router-dom';

const ExploreMenu = ({ category, setCategory, isMenuPage = false }) => {
  const navigate = useNavigate();
  const listRef = useRef(null);

  useEffect(() => {
    if (isMenuPage || category === 'All' || !listRef.current) return;
    const activeItem = listRef.current.querySelector('.explore-menu-list-item.is-active');
    if (activeItem) {
      activeItem.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [category, isMenuPage]);

  const handleShowAll = () => {
    if (!isMenuPage) {
      navigate('/menu');
      return;
    }
    setCategory('All');
  };

  return (
    <div className={`explore-menu ${isMenuPage ? 'is-menu-page' : ''}`} id='explore-menu'>
      <div className="explore-menu-header">
        <div>
          <h1>Explore our menu</h1>
          <p className='explore-menu-text'>
            Choose from a diverse menu featuring 16 cuisines. Tap any category to preview top dishes or open Menu to browse all 256 varieties.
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

      <div className="explore-menu-list" ref={listRef}>
        {menu_list.map((item, index) => {
          const isActive = category === item.menu_name;
          return (
            <button
              type="button"
              onClick={() => setCategory(prev => (prev === item.menu_name ? 'All' : item.menu_name))}
              key={index}
              className={`explore-menu-list-item ${isActive ? 'is-active' : ''}`}
            >
              <img className={isActive ? 'active' : ''} src={item.menu_image} alt={item.menu_name} />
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
