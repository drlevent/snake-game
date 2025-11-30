import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Colors } from '../styles/colors';
import { GRID_SIZE, CELL_SIZE, BOARD_SIZE, GAME_SPEED } from '../utils/constants';

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const INITIAL_SNAKE: Point[] = [{ x: 5, y: 5 }];
const INITIAL_FOOD: Point = { x: 10, y: 10 };

export default function Game() {
    const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
    const [food, setFood] = useState<Point>(INITIAL_FOOD);
    const [direction, setDirection] = useState<Direction>('RIGHT');
    const [isGameOver, setIsGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    // Direction ref to prevent multiple direction changes in one tick
    const directionRef = React.useRef<Direction>('RIGHT');

    const generateFood = useCallback((): Point => {
        let newFood: Point;
        while (true) {
            newFood = {
                x: Math.floor(Math.random() * GRID_SIZE),
                y: Math.floor(Math.random() * GRID_SIZE),
            };
            // Check if food is on snake
            const onSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
            if (!onSnake) break;
        }
        return newFood;
    }, [snake]);

    const resetGame = () => {
        setSnake(INITIAL_SNAKE);
        setFood(INITIAL_FOOD);
        setDirection('RIGHT');
        directionRef.current = 'RIGHT';
        setIsGameOver(false);
        setScore(0);
        setIsPaused(false);
    };

    const moveSnake = useCallback(() => {
        if (isGameOver || isPaused) return;

        setSnake(prevSnake => {
            const head = prevSnake[0];
            let newHead = { ...head };

            switch (directionRef.current) {
                case 'UP': newHead.y -= 1; break;
                case 'DOWN': newHead.y += 1; break;
                case 'LEFT': newHead.x -= 1; break;
                case 'RIGHT': newHead.x += 1; break;
            }

            // Check collisions
            if (
                newHead.x < 0 || newHead.x >= GRID_SIZE ||
                newHead.y < 0 || newHead.y >= GRID_SIZE ||
                prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
            ) {
                setIsGameOver(true);
                return prevSnake;
            }

            const newSnake = [newHead, ...prevSnake];

            // Check food
            if (newHead.x === food.x && newHead.y === food.y) {
                setScore(s => s + 1);
                setFood(generateFood());
            } else {
                newSnake.pop();
            }

            return newSnake;
        });
    }, [food, isGameOver, isPaused, generateFood]);

    useEffect(() => {
        const interval = setInterval(moveSnake, GAME_SPEED);
        return () => clearInterval(interval);
    }, [moveSnake]);

    const gesture = Gesture.Pan()
        .runOnJS(true)
        .onUpdate((e) => {
            const { translationX, translationY } = e;
            if (Math.abs(translationX) > Math.abs(translationY)) {
                if (translationX > 0 && directionRef.current !== 'LEFT') {
                    if (direction !== 'RIGHT') {
                        setDirection('RIGHT');
                        directionRef.current = 'RIGHT';
                    }
                } else if (translationX < 0 && directionRef.current !== 'RIGHT') {
                    if (direction !== 'LEFT') {
                        setDirection('LEFT');
                        directionRef.current = 'LEFT';
                    }
                }
            } else {
                if (translationY > 0 && directionRef.current !== 'UP') {
                    if (direction !== 'DOWN') {
                        setDirection('DOWN');
                        directionRef.current = 'DOWN';
                    }
                } else if (translationY < 0 && directionRef.current !== 'DOWN') {
                    if (direction !== 'UP') {
                        setDirection('UP');
                        directionRef.current = 'UP';
                    }
                }
            }
        });

    return (
        <GestureDetector gesture={gesture}>
            <View style={styles.container}>
                <Text style={styles.score}>Score: {score}</Text>
                <View style={styles.board}>
                    {snake.map((segment, index) => (
                        <View
                            key={`${segment.x}-${segment.y}`}
                            style={[
                                styles.cell,
                                styles.snake,
                                {
                                    left: segment.x * CELL_SIZE,
                                    top: segment.y * CELL_SIZE,
                                    backgroundColor: index === 0 ? Colors.snakeHead : Colors.primary,
                                    zIndex: index === 0 ? 2 : 1,
                                },
                            ]}
                        />
                    ))}
                    <View
                        style={[
                            styles.cell,
                            styles.food,
                            {
                                left: food.x * CELL_SIZE,
                                top: food.y * CELL_SIZE,
                            },
                        ]}
                    />
                </View>
                {isGameOver && (
                    <View style={styles.gameOverContainer}>
                        <Text style={styles.gameOverText}>Game Over</Text>
                        <TouchableOpacity onPress={resetGame} style={styles.button}>
                            <Text style={styles.buttonText}>Restart</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </GestureDetector>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    score: {
        color: Colors.text,
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    board: {
        width: BOARD_SIZE,
        height: BOARD_SIZE,
        backgroundColor: Colors.grid,
        borderWidth: 1,
        borderColor: '#333',
        position: 'relative',
    },
    cell: {
        width: CELL_SIZE,
        height: CELL_SIZE,
        position: 'absolute',
        borderRadius: 4,
    },
    snake: {
        backgroundColor: Colors.primary,
    },
    food: {
        backgroundColor: Colors.secondary,
        borderRadius: CELL_SIZE / 2,
    },
    gameOverContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.8)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    gameOverText: {
        color: Colors.secondary,
        fontSize: 48,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    button: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    buttonText: {
        color: Colors.background,
        fontSize: 20,
        fontWeight: 'bold',
    },
});
