import React from 'react';
import './avatarselector.css'; // optional

const AvatarSelector = ({ avatars, selectedAvatar, setSelectedAvatar }) => {
  return (
    <div className="avatar-selector d-flex flex-wrap gap-2 justify-content-center">
      {avatars.map((avatar, index) => (
        <div
          key={index}
          className={`avatar-item ${selectedAvatar === avatar ? 'selected' : ''}`}
          onClick={() => setSelectedAvatar(avatar)}
        >
          {avatar}
        </div>
      ))}
    </div>
  );
};

export default AvatarSelector;
