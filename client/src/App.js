import React, { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import './App.css';
import VantaBackground from './VantaBackground';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Container, Row, Col, Form, Button, Card, Modal } from 'react-bootstrap';
import 'animate.css';
import NameCard from './namecard';
import GameTable from './gametable'; // adjust the path if different
import CardImage from './cardimage';
import AvatarSelector from './avatar';









function App() {
  const [players, setPlayers] = useState([]);
  const [roomId, setRoomId] = useState('');
  const [joined, setJoined] = useState(false);
  const [inputRoomId, setInputRoomId] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [cards, setCards] = useState({});
  const [name, setName] = useState('');
  const [gameStarted, setGameStarted] = useState(false);
  const [showRules, setShowRules] = useState(false);

  const avatars = ['😎', '🧙‍♂️', '👸', '🧛‍♀️', '🤠', '🐱', '🐶', '🦊', '🐵'];
  const [selectedAvatar, setSelectedAvatar] = useState('😎');

  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
const audioRef = useRef(null);


  const socketRef = useRef();

  const suits = ['♠', '♥', '♣', '♦'];

  useEffect(() => {
    socketRef.current = io('http://localhost:3001');

    const socket = socketRef.current;

    socket.onAny((event, ...args) => {
      console.log('🔔 Event received:', event, args);
    });

    socket.on('players', (playerList) => setPlayers(playerList));
    socket.on('room-created', (roomId) => {
      console.log('✅ Received room-created:', roomId);
      setRoomId(roomId);
      setJoined(true);
      setIsAdmin(true);
    });
    socket.on('room-full', () => alert('Room is full.'));
    socket.on('room-not-found', () => alert('Room not found.'));
    socket.on('room-exists', () => alert('Room already exists.'));
    socket.on('admin-left', () => alert('Admin has left the game.'));
    socket.on('not-authorized', () => alert('Only the admin can start the game.'));
    socket.on('cards', setCards);

    return () => {
      socket.disconnect(); // clean up
    };
  }, []);

  useEffect(() => {
    socketRef.current.on('cards', (cards) => {
      setCards(cards);
      setGameStarted(true); // show GameTable now
    });
  }, []);

  const toggleMusic = () => {
  const audio = audioRef.current;
  if (!audio) return;

  if (isMusicPlaying) {
    audio.pause();
  } else {
    audio.play().catch((e) => console.error("Audio play blocked:", e));
  }
  setIsMusicPlaying(!isMusicPlaying);
};


  const createRoom = () => {
    if (!name) return alert("Please enter your name");
    const roomId = Math.random().toString(36).substring(2, 10);
    socketRef.current.emit('create-room', { roomId, name });
  };

  const joinRoom = () => {
    if (!name || !inputRoomId) return alert("Please enter your name and room ID");
    socketRef.current.emit('join-room', { roomId: inputRoomId, name });
    setRoomId(inputRoomId);
    setJoined(true);
  };

  const startGame = () => {
    socketRef.current.emit('start-game', roomId);
    setGameStarted(true);
  };

  return (

    <Container fluid className="game-container d-flex justify-content-center align-items-center" style={{ fontFamily: 'CustomFont', widows: '100vh', height: '100vh' }}>
      <VantaBackground />
      <Card style={{ backgroundColor: 'transparent', border: '0px', boxShadow: 'none' }}>
        <h1 className="position-absolute" style={{ top: '50px', left: '50px' }}></h1>
        {!gameStarted && (<h2 className="logo-title" style={{ fontSize: '4rem', color: 'white' }}>Court Piece</h2>)}



        {!joined && !gameStarted ?
          (
            <div className="room-join">
              <Form>
                <Form.Group controlId="playerName">
                  <Form.Control
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mb-3 name-input input-zoom"
                  />
                </Form.Group>
                <Button variant="primary" onClick={createRoom} className="mb-3 button-create">Create Room</Button>

                <Form.Group controlId="roomId">
                  <Form.Control
                    type="text"
                    placeholder="Enter Room ID"
                    value={inputRoomId}
                    onChange={(e) => setInputRoomId(e.target.value)}
                    className="mb-3 name-input input-highlight"
                  />
                </Form.Group>
                <Button variant="success" onClick={joinRoom} className='button-join'>Join Room</Button>

                <h5 className="text-white mt-4 mb-2">Choose Your Avatar</h5>
                <AvatarSelector
                  avatars={avatars}
                  selectedAvatar={selectedAvatar}
                  setSelectedAvatar={setSelectedAvatar}
                />

              </Form>
            </div>
          ) : (!gameStarted && (<>
            <p className='room-waiting'><strong>Room ID:</strong> {roomId}</p>
            {isAdmin && players.length === 4 && (
              <Button variant="warning" onClick={startGame} className="mb-4">Start Game</Button>
            )}
            <Row className="players-grid">
              {players.map((player, index) => (
                <Col key={player.id} xs={12} md={6} lg={4} className="mb-4 justify-content-center">
                  <NameCard
                    key={player.id}
                    value="A"
                    suit={suits[index % suits.length]} // cycles through all 4 suits
                    playerName={player.name}
                  />
                </Col>
              ))}
            </Row>
          </>)

          )}
      </Card>
      {gameStarted && (
        <GameTable players={players} cards={cards} socketRef={socketRef} roomId={roomId} />
      )}

      {/* Floating Question Mark Button */}
      <Button
        variant="info"
        onClick={() => setShowRules(true)}
        className="rules-button"
        style={{backgroundColor: 'transparent', color: 'white', fontSize: '3em', border: 'none', boxShadow: 'none'}}
      >
        ?
      </Button>

      {/* Modal for Rules */}
      <Modal show={showRules} onHide={() => setShowRules(false)} centered>
        <Modal.Header closeButton style={{backgroundColor:'#222', color:'white', fontFamily:'Courier New'}}>
          <Modal.Title>How to Play Court Piece</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{backgroundColor:'#222', color:'white', fontFamily:'Courier New'}}>
          <ol>
            <li>4 players form 2 teams of 2.</li>
            <li>The admin starts the first round by playing a card.</li>
            <li>Players take turns in clockwise order.</li>
            <li>Each round, the highest card of the starting suit wins the trick.</li>
            <li>The team that wins the most tricks wins the hand.</li>
            <li>Special rules like trump suits and cutting can be added later.</li>
          </ol>
        </Modal.Body>
      </Modal>

<audio ref={audioRef} loop preload="auto" src="/music/lofi-bgm.mp3" />

<Button
  variant="dark"
  onClick={toggleMusic}
  className="music-toggle-button"
>
  {isMusicPlaying ? '🔊' : '🔇'}
</Button>

    </Container>

  );
}

export default App;
