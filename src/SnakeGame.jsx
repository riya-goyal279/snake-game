import { useState, useEffect, useRef, useCallback } from "react";

const size = 15;
const grid = Array.from({ length: size }, () => Array(size).fill(""));
const initialSnake = [[3, 3]];

function getRandomCoordinate(blockedCoords) {
  const blockedSet = new Set(blockedCoords.map(([x, y]) => `${x},${y}`));

  while (true) {
    const x = Math.floor(Math.random() * size);
    const y = Math.floor(Math.random() * size);

    if (!blockedSet.has(`${x},${y}`)) {
      return [x, y];
    }
  }
}

const SnakeGame = () => {
  const [snake, setSnake] = useState(initialSnake);
  const foodRef = useRef([Math.floor(size / 2), Math.floor(size / 2)]);
  const directions = useRef([0, 1]);
  const timeRef = useRef(null);
  const isReset = useRef(false);
  const [score, setScore] = useState(0);
  const maxScore = useRef(0);

  useEffect(() => {
    if (isReset.current) {
      isReset.current = false;
      foodRef.current = [Math.floor(size / 2), Math.floor(size / 2)];
      directions.current = [0, 1];
      setScore(0);
    }

    if (
      snake[0][0] === foodRef.current[0] &&
      snake[0][1] === foodRef.current[1]
    ) {
      setScore((prev) => {
        maxScore.current = Math.max(prev + 1, maxScore.current);
        return prev + 1;
      });

      const blockedCoords = [...snake, foodRef.current];
      foodRef.current = getRandomCoordinate(blockedCoords);
    }
  }, [snake]);

  useEffect(() => {
    timeRef.current = setInterval(() => {
      setSnake((prev) => {
        const newSnake = prev.map((arr) => [...arr]);

        const newX = newSnake[0][0] + directions.current[0];
        const newY = newSnake[0][1] + directions.current[1];
        const isWall = newX < 0 || newX >= size || newY < 0 || newY >= size;
        if (isWall) {
          isReset.current = true;
          return initialSnake;
        }
        newSnake.unshift([newX, newY]);

        const isEat =
          foodRef.current[0] === newSnake[0][0] &&
          foodRef.current[1] === newSnake[0][1];
        if (!isEat) newSnake.pop();

        const isSelf = newSnake
          .slice(1)
          .some((fragment) => fragment[0] === newX && fragment[1] === newY);
        if (isSelf) {
          isReset.current = true;
          return initialSnake;
        }

        return newSnake;
      });
    }, 300);

    const handleKeyDown = (e) => {
      const key = e.key;
      if (key === "ArrowUp" && !directions.current[0])
        directions.current = [-1, 0];
      else if (key === "ArrowDown" && !directions.current[0])
        directions.current = [1, 0];
      else if (key === "ArrowLeft" && !directions.current[1])
        directions.current = [0, -1];
      else if (key === "ArrowRight" && !directions.current[1])
        directions.current = [0, 1];
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearInterval(timeRef.current);
    };
  }, []);

  const isSnake = useCallback(
    (x, y) => {
      return snake.some((fragment) => fragment[0] === x && fragment[1] === y);
    },
    [snake]
  );

  return (
    <div className="container">
      <div className="grid">
        {grid.map((row, rowIndex) => (
          <div className="row" key={rowIndex}>
            {row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}_${colIndex}`}
                className={`cell ${isSnake(rowIndex, colIndex) ? "active" : ""} 
                ${
                  rowIndex === foodRef.current[0] &&
                  colIndex === foodRef.current[1]
                    ? "food"
                    : ""
                }
                `}
              ></div>
            ))}
          </div>
        ))}
      </div>
      <p>
        Score: <strong>{score}</strong>
      </p>
      <p>
        Max Score: <strong>{maxScore.current}</strong>
      </p>
    </div>
  );
};

export default SnakeGame;
