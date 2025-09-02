import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import CardImage from './cardimage';
import { useState, useEffect } from 'react';
import { Modal, Button } from 'react-bootstrap';
import './gametable.css';
import {
  DragDropContext,
  Droppable,
  Draggable
} from '@hello-pangea/dnd';




const suits = ['spades', 'hearts', 'clubs', 'diamonds'];

const GameTable = ({ players, cards, socketRef, roomId }) => {
  const myId = socketRef.current.id;
  const myIndex = players.findIndex((p) => p.id === myId);
  const rotatedPlayers = [...players.slice(myIndex), ...players.slice(0, myIndex)];

  // Inside your GameTable component
  const [playedCard, setPlayedCard] = useState(null);
  const [trumpSuit, setTrumpSuit] = useState(null);
  const [showTrumpModal, setShowTrumpModal] = useState(false);
  const [myCards, setMyCards] = useState(cards[myId] || []);
  const [playedCards, setPlayedCards] = useState({
    top: null,
    bottom: null,
    left: null,
    right: null
  });


  useEffect(() => {
    setMyCards(cards[myId] || []);
  }, [cards, myId]);


  const playCard = (cardIndex) => {
    console.log("playing card");
    const selectedCard = cards[myId][cardIndex];
    setPlayedCard(selectedCard);

    // Remove it from the local player's hand
    const updatedHand = [...cards[myId]];
    updatedHand.splice(cardIndex, 1);
    cards[myId] = updatedHand;
  };

  const [currentTurn, setCurrentTurn] = useState(null);

  useEffect(() => {
    socketRef.current.on('turn-update', (playerId) => {
      setCurrentTurn(playerId);
    });

    socketRef.current.on('card-played', ({ playerId, card }) => {
      setPlayedCard(card);
      // optionally remove card from hand
    });
  }, []);

  useEffect(() => {
    if (rotatedPlayers[0]?.id === myId) {
      setShowTrumpModal(true);
    }
  }, [players]);


  const handleDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    const [value, suit, index] = draggableId.split("-");
    const card = myCards[parseInt(index)];

    // Only allow drop into one of the 4 card zones
    const validDrops = {
      "bottom-card": "bottom",
      "top-card": "top",
      "left-card": "left",
      "right-card": "right"
    };

    const dropZone = validDrops[destination.droppableId];

    if (dropZone && currentTurn === myId) {
      setPlayedCards((prev) => ({ ...prev, [dropZone]: card }));
      playCard(parseInt(index)); // remove from hand
      socketRef.current.emit("play-card", { roomId, card }); // optional multiplayer sync
    }
  };





  return (
    <Container fluid className="game-table position-relative text-white tabletop" style={{ height: '100vh' }}>
      {/* 3x3 Grid */}
      <Row className="align-items-center" style={{ height: "5vh" }}>
        <Col xs={1}></Col>
        <Col xs={10} className="text-center">
          {rotatedPlayers[1] && (
            <>
              <div className="card-stack-horizontal mb-2">
                {[...Array(13)].map((_, i) => (
                  <CardImage key={i} hidden={true} />
                ))}
              </div>
              <div>{rotatedPlayers[1].name}</div>
            </>
          )}
        </Col>
        <Col xs={1}></Col>
      </Row>

      <Row className="align-items-center">
        <Col xs={1} className="text-center">
          {rotatedPlayers[2] && (
            <>
              <div className="card-stack-vertical mb-2" style={{ marginTop: '100px' }}>
                {[...Array(13)].map((_, i) => (
                  <CardImage key={i} hidden={true} isVerticle={true} />
                ))}
              </div>
              <div>{rotatedPlayers[2].name}</div>
            </>
          )}
        </Col>

        <Col xs={10} className="text-center">
          <DragDropContext onDragEnd={handleDragEnd}>
            {/* Row 1: Top card */}
            <Row style={{ height: "20vh" }}>
              <Col xs={4}></Col>
              <Col xs={4}>
                <Droppable droppableId="top-card">
                  {(provided, snapshot) => (
                    <div
                      className="top-card"
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      style={{
                        height: "100%",
                        border: snapshot.isDraggingOver ? "2px solid #007bff" : "2px dashed gray",
                        borderRadius: "8px",
                        backgroundColor: snapshot.isDraggingOver ? "#e0f0ff" : "#f8f9fa",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      {/* You can render a card component here if dropped */}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </Col>
              <Col xs={4}></Col>
            </Row>

            {/* Row 2: Left and Right cards */}
            <Row style={{ height: "20vh" }}>
              <Col xs={4}>
                <Droppable droppableId="left-card">
                  {(provided, snapshot) => (
                    <div
                      className="left-card"
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      style={{
                        height: "100%",
                        border: snapshot.isDraggingOver ? "2px solid #007bff" : "2px dashed gray",
                        borderRadius: "8px",
                        backgroundColor: snapshot.isDraggingOver ? "#e0f0ff" : "#f8f9fa",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </Col>
              <Col xs={4}></Col>
              <Col xs={4}>
                <Droppable droppableId="right-card">
                  {(provided, snapshot) => (
                    <div
                      className="right-card"
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      style={{
                        height: "100%",
                        border: snapshot.isDraggingOver ? "2px solid #007bff" : "2px dashed gray",
                        borderRadius: "8px",
                        backgroundColor: snapshot.isDraggingOver ? "#e0f0ff" : "#f8f9fa",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </Col>
            </Row>

            {/* Row 3: Bottom card */}
            <Row style={{ height: "20vh" }}>
              <Col xs={4}></Col>
              <Col xs={4}>
                <Droppable droppableId="bottom-card">
                  {(provided, snapshot) => (
                    <div
                      className="bottom-card"
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      style={{
                        height: "100%",
                        border: snapshot.isDraggingOver ? "2px solid #007bff" : "2px dashed gray",
                        borderRadius: "8px",
                        backgroundColor: snapshot.isDraggingOver ? "#e0f0ff" : "#f8f9fa",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      {playedCards.bottom && (
                        <CardImage
                          value={playedCards.bottom.value}
                          suit={playedCards.bottom.suit}
                        />
                      )}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>

              </Col>
              <Col xs={4}></Col>
            </Row>
          </DragDropContext>
        </Col>


        <Col xs={1} className="text-center">
          {rotatedPlayers[3] && (
            <>
              <div className="card-stack-vertical mb-2" style={{ marginTop: '100px' }}>
                {[...Array(13)].map((_, i) => (
                  <CardImage key={i} hidden={true} isVerticle={true} />
                ))}
              </div>
              <div>{rotatedPlayers[3].name}</div>
            </>
          )}
        </Col>
      </Row>

      <Row className="align-items-center">
        <Col xs={1}></Col>
        <Col xs={10} className="text-center">
          {/* Card Hand */}
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="card-hand" direction="horizontal">
              {(provided) => (
                <div
                  className="card-stack-horizontal mt-2 d-flex justify-content-center"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  {myCards.map((card, i) => (
                    <Draggable
                      key={`${card.value}-${card.suit}-${i}`}
                      draggableId={`${card.value}-${card.suit}-${i}`}
                      index={i}
                    >
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          style={{
                            ...provided.draggableProps.style,
                            margin: '0 4px',
                            cursor: 'grab',
                          }}
                        >
                          <CardImage
                            value={card.value}
                            suit={card.suit}
                            hover={currentTurn === myId}
                            onClick={() => {
                              if (currentTurn === myId) {
                                socketRef.current.emit('play-card', {
                                  roomId,
                                  card,
                                });
                                playCard(i);
                              }
                            }}
                          />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>


          </DragDropContext>

          <div className="mt-2">You</div>
        </Col>
        <Col xs={1}></Col>
      </Row>



      <Modal show={showTrumpModal} centered backdrop="static" keyboard={false}>
        <Modal.Header style={{ backgroundColor: '#212121' }}>
          <Modal.Title className="w-100 text-center" style={{ fontFamily: 'CustomFont', fontSize: '1.5rem', color: '#deb928' }}>Select Trump Suit</Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-flex justify-content-around flex-wrap gap-3" style={{ backgroundColor: '#212121' }}>
          {suits.map((suit) => (
            <div
              key={suit}
              onClick={() => {
                setTrumpSuit(suit);
                setShowTrumpModal(false);
                socketRef.current.emit('trump-selected', { roomId, suit });
              }}
              style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
              className="hover-zoom"
            >
              <img
                src={`/cards/A_of_${suit}.png`}
                alt={suit}
                style={{
                  height: '120px',
                  border: '2px solid white',
                  borderRadius: '8px',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.5)'
                }}
              />
            </div>
          ))}
        </Modal.Body>
      </Modal>


    </Container>

  );
};

export default GameTable;
