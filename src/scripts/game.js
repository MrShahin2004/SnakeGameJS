"use strict";
const $ = document;

// Initializing Canvas
const GameCanvas = $.getElementById("GameCanvas");
const DrawingContext = GameCanvas.getContext("2d");

// Defining Grid
const GridSize = 20;
const CellSize = 20;
const CanvasSize = GridSize * CellSize;

// Defining Dimensions
GameCanvas.width = CanvasSize;
GameCanvas.height = CanvasSize;

// Snake Data
let Snake = [
  { GridX: 10, GridY: 10 },
  { GridX: 9, GridY: 10 },
  { GridX: 8, GridY: 10 },
];

// Food Data
let Food = {
  GridX: Math.floor(Math.random() * GridSize),
  GridY: Math.floor(Math.random() * GridSize),
};

// Game Over State
let IsGameOver = false;

function DrawSnake(snake) {
  DrawingContext.fillStyle = "green";
  snake.forEach((BodySegment) => {
    DrawingContext.fillRect(
      BodySegment.GridX * CellSize,
      BodySegment.GridY * CellSize,
      CellSize,
      CellSize,
    );
  });
}

function DrawFood(food) {
  DrawingContext.fillStyle = "red";
  DrawingContext.fillRect(
    food.GridX * CellSize,
    food.GridY * CellSize,
    CellSize,
    CellSize,
  );
}

function DrawGameOver() {
  DrawingContext.fillStyle = "rgba(0, 0, 0, 0.65)";
  DrawingContext.fillRect(0, 0, CanvasSize, CanvasSize);

  DrawingContext.fillStyle = "#ffffff";
  DrawingContext.font = "bold 36px Arial";
  DrawingContext.textAlign = "center";
  DrawingContext.textBaseline = "middle";

  DrawingContext.fillText("GAME OVER", CanvasSize / 2, CanvasSize / 2);
}

let CurrentMovementDirection = {
  X: 1,
  Y: 0,
};

let NextMovementDirection = {
  X: 1,
  Y: 0,
};

// Listening for keyboard inputs
function ListenKeyDown(KeyboardEvent) {
  let Key = KeyboardEvent.key.toLowerCase();
  let RequestedDirection = null;

  switch (Key) {
    case "arrowup":
    case "w":
      RequestedDirection = { X: 0, Y: -1 };
      break;

    case "arrowleft":
    case "a":
      RequestedDirection = { X: -1, Y: 0 };
      break;

    case "arrowdown":
    case "s":
      RequestedDirection = { X: 0, Y: 1 };
      break;

    case "arrowright":
    case "d":
      RequestedDirection = { X: 1, Y: 0 };
      break;

    default:
      break;
  }

  if (!RequestedDirection) return;

  KeyboardEvent.preventDefault();

  let IsOppositeDirection =
    RequestedDirection.X === -CurrentMovementDirection.X &&
    RequestedDirection.Y === -CurrentMovementDirection.Y;

  if (!IsOppositeDirection) {
    NextMovementDirection = RequestedDirection;
  }
}

// Detecting Collisions

// Detecting Wall Collision
function HasWallCollision(snake) {
  let Head = snake[0];

  return (
    Head.GridX < 0 ||
    Head.GridX >= GridSize ||
    Head.GridY < 0 ||
    Head.GridY >= GridSize
  );
}

function HasSelfCollision(snake) {
  let Head = snake[0];

  for (let i = 1; i < snake.length; i++) {
    let Segment = snake[i];

    if (Head.GridX === Segment.GridX && Head.GridY === Segment.GridY) {
      return true;
    }
  }

  return false;
}

// Getting Input
function GetInput() {
  $.addEventListener("keydown", ListenKeyDown);
}

// Updating States
function UpdateState() {
  // Updating Movement Direction
  CurrentMovementDirection = NextMovementDirection;

  let Head = Snake[0];
  let NewHead = {
    GridX: Head.GridX + CurrentMovementDirection.X,
    GridY: Head.GridY + CurrentMovementDirection.Y,
  };

  Snake.unshift(NewHead);
  Snake.pop();

  if (HasWallCollision(Snake) || HasSelfCollision(Snake)) {
    IsGameOver = true;
  }
}

// Displaying Grid Lines
function DisplayGridLines() {
  DrawingContext.strokeStyle = "#333333";
  DrawingContext.lineWidth = 1;

  for (let Index = 0; Index <= GridSize; Index++) {
    let Position = Index * CellSize;

    DrawingContext.beginPath();
    DrawingContext.moveTo(Position, 0);
    DrawingContext.lineTo(Position, CanvasSize);
    DrawingContext.stroke();

    DrawingContext.beginPath();
    DrawingContext.moveTo(0, Position);
    DrawingContext.lineTo(CanvasSize, Position);
    DrawingContext.stroke();
  }
}

// Rendering the Game
function RenderScreen() {
  // Clearing Whole Canvas First
  DrawingContext.clearRect(0, 0, CanvasSize, CanvasSize);

  DisplayGridLines();

  // Drawing Snake
  DrawSnake(Snake);

  // Drawing Food
  DrawFood(Food);

  if (IsGameOver) {
    DrawGameOver();
  }
}

let MoveInterval = 150;
let LastMoveTime = 0;

// Running the Game
function ExecuteGame(CurrentTime) {
  if (!IsGameOver) {
    if (CurrentTime - LastMoveTime >= MoveInterval) {
      UpdateState();
      LastMoveTime = CurrentTime;
    }
  }

  RenderScreen();

  if (!IsGameOver) {
    requestAnimationFrame(ExecuteGame);
  }
}

GetInput();
requestAnimationFrame(ExecuteGame);
