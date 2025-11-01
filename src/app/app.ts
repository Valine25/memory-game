import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GameBoard } from './game-board/game-board'; // ✅ match the class name exactly

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, GameBoard], // ✅ consistent
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  title = 'memory-game';
}
