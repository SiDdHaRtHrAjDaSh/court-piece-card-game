import React from 'react';
import { Card } from 'react-bootstrap';
import './namecard.css'; // we'll define styles here


const suits = ['♠', '♥', '♦', '♣'];
const NameCard = ({ value = 'A', suit = '♠', playerName = 'Player 1' }) => {
  return (
    <Card className="playing-card text-white text-center flicker">
      <div className={`corner top-left ${['♥', '♦'].includes(suit) ? 'red-suit' : ''}`}>
        <div>{value}</div>
        <div>{suit}</div>
      </div>

      <div className={`player-name ${['♥', '♦'].includes(suit) ? 'red-suit' : ''}`}>
        {playerName}
      </div>

      <div className={`corner bottom-right ${['♥', '♦'].includes(suit) ? 'red-suit' : ''}`}>
        <div>{value}</div>
        <div>{suit}</div>
      </div>
    </Card>
  );
};

export default NameCard;
