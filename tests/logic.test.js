// logic.test.js
import { 
  generateDots, 
  isLineExists, 
  addLine, 
  checkTriangle, 
  switchTurn, 
  calculateScore, 
  checkGameOver, 
  getHint 
} from '../gameLogic.js';

describe('Triangles Game Logic', () => {

  test('generateDots creates correct grid', () => {
    const dots = generateDots(3, 600, 60);
    expect(dots.length).toBe(9); // 3x3 grid
    expect(dots[0]).toHaveProperty('x');
    expect(dots[0]).toHaveProperty('y');
  });

  test('isLineExists returns true if line exists', () => {
    const lines = [{a: {x:0,y:0}, b:{x:1,y:1}}];
    expect(isLineExists({a:{x:0,y:0}, b:{x:1,y:1}}, lines)).toBe(true);
  });

  test('addLine adds a new line if valid', () => {
    const lines = [];
    const dotA = {x:0, y:0};
    const dotB = {x:1, y:0};
    addLine(dotA, dotB, lines, 1);
    expect(lines.length).toBe(1);
    expect(lines[0]).toMatchObject({a: dotA, b: dotB, player: 1});
  });

  test('addLine does not add duplicate line', () => {
    const lines = [{a:{x:0,y:0},b:{x:1,y:0}, player:1}];
    addLine({x:0,y:0},{x:1,y:0}, lines, 2);
    expect(lines.length).toBe(1); // duplicate ignored
  });

  test('checkTriangle detects triangle', () => {
    const lines = [
      {a:{x:0,y:0},b:{x:1,y:0},player:1},
      {a:{x:1,y:0},b:{x:0.5,y:1},player:1},
      {a:{x:0.5,y:1},b:{x:0,y:0},player:1},
    ];
    const triangles = checkTriangle(lines);
    expect(triangles.length).toBe(1);
  });

  test('calculateScore counts triangles per player', () => {
    const triangles = [
      {player:1, dots:[{},{},{}]},
      {player:2, dots:[{},{},{}]},
      {player:1, dots:[{},{},{}]},
    ];
    const scores = calculateScore(triangles);
    expect(scores[1]).toBe(2);
    expect(scores[2]).toBe(1);
  });

  test('switchTurn changes current player', () => {
    let currentPlayer = 1;
    currentPlayer = switchTurn(currentPlayer);
    expect(currentPlayer).toBe(2);
    currentPlayer = switchTurn(currentPlayer);
    expect(currentPlayer).toBe(1);
  });

  test('checkGameOver returns true if no moves left', () => {
    const dots = generateDots(2, 600, 60); // small grid
    const lines = [
      {a:dots[0], b:dots[1], player:1},
      {a:dots[0], b:dots[2], player:2},
      {a:dots[0], b:dots[3], player:1},
      {a:dots[1], b:dots[2], player:2},
      {a:dots[1], b:dots[3], player:1},
      {a:dots[2], b:dots[3], player:2},
    ];
    expect(checkGameOver(dots, lines)).toBe(true);
  });

  test('getHint returns a valid line suggestion', () => {
    const dots = generateDots(3, 600, 60);
    const lines = [];
    const hint = getHint(dots, lines);
    expect(hint).toHaveProperty('start');
    expect(hint).toHaveProperty('end');
  });

  test('line cannot cross existing line', () => {
    const lines = [
      {a:{x:0,y:0},b:{x:1,y:1},player:1}
    ];
    const newLine = {a:{x:0, y:1}, b:{x:1,y:0}};
    expect(addLine(newLine.a, newLine.b, lines, 2)).toBe(false); // rejected
  });

  test('line cannot pass over another dot', () => {
    const dots = [
      {x:0,y:0},{x:1,y:0},{x:0.5,y:0.5}
    ];
    const lines = [];
    const result = addLine(dots[0], dots[1], lines, 1); 
    // should connect only to nearest dot if a dot is in the path
    expect(lines[0].b).toMatchObject({x:0.5,y:0.5});
  });

});
