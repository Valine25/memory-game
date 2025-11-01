import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Card {
  id: number;
  symbol: string;
  flipped: boolean;
  matched: boolean;
}

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="min-vh-100 d-flex justify-content-center align-items-center bg-dark text-light">
    <div class="card bg-dark text-light shadow-lg p-4 w-100" style="max-width: 800px;">
      
      <!-- Header -->
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3 class="m-0">🧠 Memory Game</h3>
        <div class="d-flex align-items-center">
          <span class="badge bg-primary me-2 fs-6">⏱ {{ timer }}s</span>
          <span class="badge bg-success fs-6">✔ {{ matchedPairs }}/{{ totalPairs }}</span>
        </div>
      </div>

      <!-- Start -->
      <div *ngIf="!started && !gameOver && !gameWon" class="text-center py-4">
        <p class="lead">Match all pairs before the time runs out!</p>
        <button class="btn btn-primary btn-lg me-2" (click)="startGame()">▶ Start (30s)</button>
        <button class="btn btn-outline-light" (click)="resetGame()">↻ Shuffle</button>
      </div>

      <!-- Game Board -->
      <div *ngIf="started && !gameOver" class="mt-3">
        <div class="row g-3 justify-content-center">
          <div class="col-4 col-sm-3 col-md-2" *ngFor="let card of cards; let i = index">
            <div class="memory-card" [class.flipped]="card.flipped || card.matched" (click)="flipCard(i)">
              <div class="front">👁️</div>
              <div class="back">{{ card.symbol }}</div>
            </div>
          </div>
        </div>

        <div class="d-flex justify-content-between align-items-center mt-4">
          <button class="btn btn-outline-light" (click)="resetGame()">Reset</button>
          <div class="small text-muted">Moves: <span class="text-light">{{ moves }}</span></div>
        </div>
      </div>

      <!-- Game Won -->
      <div *ngIf="gameWon" class="text-center py-4">
        <h4 class="text-success mb-3">🎉 You Won!</h4>
        <p>Time left: <strong>{{ timer }}s</strong></p>
        <button class="btn btn-success me-2" (click)="resetGame()">Play Again</button>
      </div>

      <!-- Game Over -->
      <div *ngIf="gameOver" class="text-center py-4">
        <h4 class="text-warning mb-3">⏰ Time's Up!</h4>
        <p>Matched: <strong>{{ matchedPairs }}/{{ totalPairs }}</strong></p>
        <button class="btn btn-primary me-2" (click)="resetGame()">Retry</button>
        <button class="btn btn-outline-light" (click)="resetGame()">Shuffle</button>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .memory-card {
      position: relative;
      width: 100%;
      padding-top: 100%;
      cursor: pointer;
      perspective: 800px;
    }
    .memory-card div {
      position: absolute;
      inset: 0;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;
      transition: transform 0.6s;
      backface-visibility: hidden;
    }
    .front {
      background: #343a40;
      color: #fff;
    }
    .back {
      background: #0d6efd;
      color: #fff;
      transform: rotateY(180deg);
    }
    .memory-card.flipped .front {
      transform: rotateY(180deg);
    }
    .memory-card.flipped .back {
      transform: rotateY(0deg);
    }
    .card.bg-dark {
      border-radius: 15px;
    }
  `]
})
export class GameBoard {
  private symbols = ['😎','🍌','🍇','🎂','🍒','🍉','🍫','🥸'];
  cards: Card[] = [];
  flippedIndices: number[] = [];
  moves = 0;
  matchedPairs = 0;
  totalPairs = 0;
  timer = 30;
  intervalRef: any;
  started = false;
  gameOver = false;
  gameWon = false;
  checking = false;

  constructor() {
    this.prepareCards();
  }

  prepareCards() {
    const selected = this.symbols.slice(0, 6);
    const doubled = [...selected, ...selected].sort(() => Math.random() - 0.5);
    this.cards = doubled.map((s, i) => ({ id: i, symbol: s, flipped: false, matched: false }));
    this.totalPairs = selected.length;
    this.moves = 0;
    this.matchedPairs = 0;
    this.timer = 30;
    this.started = false;
    this.gameOver = false;
    this.gameWon = false;
    clearInterval(this.intervalRef);
  }

  startGame() {
    if (this.started) return;
    this.started = true;
    this.timer = 30;
    this.intervalRef = setInterval(() => {
      this.timer--;
      if (this.timer <= 0) {
        clearInterval(this.intervalRef);
        this.gameOver = true;
        this.started = false;
      }
    }, 1000);
  }

  flipCard(i: number) {
    if (!this.started || this.checking || this.gameOver) return;
    const c = this.cards[i];
    if (c.flipped || c.matched) return;

    c.flipped = true;
    this.flippedIndices.push(i);

    if (this.flippedIndices.length === 2) {
      const [a, b] = this.flippedIndices;
      this.moves++;
      const ca = this.cards[a], cb = this.cards[b];

      if (ca.symbol === cb.symbol) {
        ca.matched = cb.matched = true;
        this.matchedPairs++;
        this.flippedIndices = [];
        if (this.matchedPairs === this.totalPairs) {
          clearInterval(this.intervalRef);
          this.gameWon = true;
          this.started = false;
        }
      } else {
        this.checking = true;
        setTimeout(() => {
          ca.flipped = cb.flipped = false;
          this.flippedIndices = [];
          this.checking = false;
        }, 700);
      }
    }
  }

  resetGame() {
    clearInterval(this.intervalRef);
    this.prepareCards();
  }
}
