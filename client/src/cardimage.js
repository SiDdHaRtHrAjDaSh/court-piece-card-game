import React from 'react';
import './cardimage.css';

const CardImage = ({ value, suit, hidden = false, isVerticle = false, hover = false, onClick }) => {
  const imageSrc = hidden
    ? '/cards/cards-back.jpg'
    : `/cards/${value}_of_${suit}.png`;

  const altText = hidden ? 'Hidden card' : `${value} of ${suit}`;

  return (
    <img
      src={imageSrc}
      alt={altText}
      className={`card-image ${isVerticle ? 'card-image-verticle' : ''} ${hover ? 'card-image-hover' : ''}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    />
  );
};

export default CardImage;
