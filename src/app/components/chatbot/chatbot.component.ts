import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatbotService, ChatMessage } from './chatbot.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Bouton flottant pour ouvrir le chatbot -->
    <button 
      class="chatbot-toggle" 
      [class.hidden]="isOpen()"
      (click)="toggleChat()"
      aria-label="Ouvrir le chatbot">
      <span class="toggle-icon">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </span>
      <span class="toggle-badge" *ngIf="!hasOpenedOnce">1</span>
    </button>

    <!-- Fenêtre du chatbot -->
    <div class="chatbot-container" [class.open]="isOpen()">
      <!-- Header -->
      <div class="chatbot-header">
        <div class="header-info">
          <div class="bot-avatar">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              <path d="M13 8H7"></path>
              <path d="M17 12H7"></path>
            </svg>
          </div>
          <div class="header-text">
            <span class="bot-name">Assistant FacturCloud</span>
            <span class="bot-status">
              <span class="status-dot"></span>
              Disponible
            </span>
          </div>
        </div>
        <button class="close-btn" (click)="toggleChat()" aria-label="Fermer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <!-- Messages -->
      <div class="chatbot-messages" #messagesContainer>
        <div 
          *ngFor="let message of messages(); trackBy: trackByMessageId" 
          class="message" 
          [class.user]="message.sender === 'user'"
          [class.bot]="message.sender === 'bot'">
          <div class="message-avatar" *ngIf="message.sender === 'bot'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
          </div>
          <div class="message-content">
            <div class="message-bubble" [innerHTML]="formatMessage(message.content)"></div>
            <div class="message-time">{{ formatTime(message.timestamp) }}</div>
            
            <!-- Quick Replies -->
            <div class="quick-replies" *ngIf="message.sender === 'bot' && message.quickReplies && isLastBotMessage(message)">
              <button 
                *ngFor="let reply of message.quickReplies" 
                class="quick-reply-btn"
                (click)="sendQuickReply(reply)">
                {{ reply }}
              </button>
            </div>
          </div>
          <div class="message-avatar user-avatar" *ngIf="message.sender === 'user'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
        </div>

        <!-- Indicateur de frappe -->
        <div class="message bot typing-indicator" *ngIf="isTyping()">
          <div class="message-avatar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
          </div>
          <div class="message-content">
            <div class="message-bubble typing">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </div>
          </div>
        </div>
      </div>

      <!-- Input -->
      <div class="chatbot-input">
        <input 
          type="text" 
          [(ngModel)]="userInput"
          (keyup.enter)="sendMessage()"
          placeholder="Écrivez votre message..."
          [disabled]="isTyping()"
          #inputField>
        <button 
          class="send-btn" 
          (click)="sendMessage()" 
          [disabled]="!userInput.trim() || isTyping()"
          aria-label="Envoyer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </div>
    </div>
  `,
  styles: [`
    /* ========================================
       THÈME NOIR & BLANC ÉLÉGANT
       ======================================== */

    /* Bouton flottant */
    .chatbot-toggle {
      position: fixed;
      bottom: 28px;
      right: 28px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: #000000;
      border: 2px solid #ffffff;
      cursor: pointer;
      box-shadow: 
        0 4px 20px rgba(0, 0, 0, 0.3),
        0 0 0 4px rgba(0, 0, 0, 0.1);
      z-index: 9998;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
    }

    .chatbot-toggle:hover {
      transform: scale(1.08) translateY(-2px);
      box-shadow: 
        0 8px 30px rgba(0, 0, 0, 0.4),
        0 0 0 4px rgba(0, 0, 0, 0.15);
      background: #1a1a1a;
    }

    .chatbot-toggle.hidden {
      transform: scale(0);
      opacity: 0;
      pointer-events: none;
    }

    .toggle-icon {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .toggle-badge {
      position: absolute;
      top: -4px;
      right: -4px;
      width: 22px;
      height: 22px;
      background: #ffffff;
      color: #000000;
      border-radius: 50%;
      font-size: 12px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #000000;
      animation: badgePulse 2s ease-in-out infinite;
    }

    @keyframes badgePulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.1); }
    }

    /* Container du chatbot */
    .chatbot-container {
      position: fixed;
      bottom: 28px;
      right: 28px;
      width: 400px;
      height: 620px;
      max-height: calc(100vh - 56px);
      background: #ffffff;
      border-radius: 24px;
      box-shadow: 
        0 25px 60px rgba(0, 0, 0, 0.25),
        0 0 0 1px rgba(0, 0, 0, 0.08);
      display: flex;
      flex-direction: column;
      z-index: 9999;
      transform: scale(0) translateY(20px);
      transform-origin: bottom right;
      opacity: 0;
      transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      overflow: hidden;
    }

    .chatbot-container.open {
      transform: scale(1) translateY(0);
      opacity: 1;
    }

    /* Header */
    .chatbot-header {
      background: #000000;
      padding: 20px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .header-info {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .bot-avatar {
      width: 46px;
      height: 46px;
      background: #ffffff;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #000000;
    }

    .header-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .bot-name {
      color: #ffffff;
      font-weight: 700;
      font-size: 17px;
      letter-spacing: -0.3px;
    }

    .bot-status {
      color: rgba(255, 255, 255, 0.7);
      font-size: 13px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      background: #ffffff;
      border-radius: 50%;
      animation: statusBlink 2s ease-in-out infinite;
    }

    @keyframes statusBlink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }

    .close-btn {
      width: 40px;
      height: 40px;
      border: none;
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .close-btn:hover {
      background: rgba(255, 255, 255, 0.2);
      transform: rotate(90deg);
    }

    /* Messages */
    .chatbot-messages {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 18px;
      background: #fafafa;
    }

    .chatbot-messages::-webkit-scrollbar {
      width: 5px;
    }

    .chatbot-messages::-webkit-scrollbar-track {
      background: transparent;
    }

    .chatbot-messages::-webkit-scrollbar-thumb {
      background: #d0d0d0;
      border-radius: 10px;
    }

    .chatbot-messages::-webkit-scrollbar-thumb:hover {
      background: #b0b0b0;
    }

    .message {
      display: flex;
      gap: 12px;
      animation: messageAppear 0.35s ease;
    }

    @keyframes messageAppear {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .message.user {
      flex-direction: row-reverse;
    }

    .message-avatar {
      width: 36px;
      height: 36px;
      background: #000000;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      flex-shrink: 0;
    }

    .message-avatar.user-avatar {
      background: #333333;
    }

    .message-content {
      max-width: 78%;
      display: flex;
      flex-direction: column;
    }

    .message.user .message-content {
      align-items: flex-end;
    }

    .message-bubble {
      padding: 14px 18px;
      border-radius: 20px;
      font-size: 14px;
      line-height: 1.55;
      word-wrap: break-word;
    }

    .message.bot .message-bubble {
      background: #ffffff;
      color: #1a1a1a;
      border: 1px solid #e8e8e8;
      border-bottom-left-radius: 6px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    }

    .message.user .message-bubble {
      background: #000000;
      color: #ffffff;
      border-bottom-right-radius: 6px;
    }

    .message-time {
      font-size: 11px;
      color: #999999;
      margin-top: 6px;
      padding: 0 6px;
      font-weight: 500;
    }

    /* Quick Replies */
    .quick-replies {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 14px;
    }

    .quick-reply-btn {
      padding: 10px 16px;
      background: #ffffff;
      border: 1.5px solid #000000;
      border-radius: 100px;
      color: #000000;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .quick-reply-btn:hover {
      background: #000000;
      color: #ffffff;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    /* Typing indicator */
    .typing-indicator .typing {
      display: flex;
      gap: 6px;
      padding: 16px 20px;
    }

    .typing .dot {
      width: 9px;
      height: 9px;
      background: #000000;
      border-radius: 50%;
      animation: typingDot 1.4s ease-in-out infinite both;
    }

    .typing .dot:nth-child(2) {
      animation-delay: 0.2s;
    }

    .typing .dot:nth-child(3) {
      animation-delay: 0.4s;
    }

    @keyframes typingDot {
      0%, 80%, 100% { 
        transform: scale(0.6); 
        opacity: 0.4; 
      }
      40% { 
        transform: scale(1); 
        opacity: 1; 
      }
    }

    /* Input */
    .chatbot-input {
      padding: 20px;
      background: #ffffff;
      display: flex;
      gap: 12px;
      border-top: 1px solid #f0f0f0;
    }

    .chatbot-input input {
      flex: 1;
      padding: 16px 20px;
      border: 2px solid #e8e8e8;
      border-radius: 16px;
      background: #fafafa;
      color: #1a1a1a;
      font-size: 15px;
      outline: none;
      transition: all 0.2s;
    }

    .chatbot-input input::placeholder {
      color: #999999;
    }

    .chatbot-input input:focus {
      border-color: #000000;
      background: #ffffff;
      box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.05);
    }

    .send-btn {
      width: 52px;
      height: 52px;
      border: none;
      border-radius: 16px;
      background: #000000;
      color: #ffffff;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .send-btn:hover:not(:disabled) {
      background: #1a1a1a;
      transform: scale(1.05);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
    }

    .send-btn:active:not(:disabled) {
      transform: scale(0.98);
    }

    .send-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    /* Formatage du message */
    :host ::ng-deep .message-bubble strong {
      color: #000000;
      font-weight: 700;
    }

    :host ::ng-deep .message.user .message-bubble strong {
      color: #ffffff;
    }

    :host ::ng-deep .message-bubble br {
      display: block;
      margin: 6px 0;
    }

    /* Responsive */
    @media (max-width: 480px) {
      .chatbot-container {
        width: calc(100vw - 20px);
        height: calc(100vh - 20px);
        max-height: none;
        bottom: 10px;
        right: 10px;
        border-radius: 20px;
      }

      .chatbot-toggle {
        bottom: 20px;
        right: 20px;
        width: 56px;
        height: 56px;
      }

      .chatbot-header {
        padding: 16px 20px;
      }

      .chatbot-messages {
        padding: 16px;
      }

      .chatbot-input {
        padding: 16px;
      }
    }

    /* Animation d'entrée */
    @media (prefers-reduced-motion: no-preference) {
      .chatbot-container.open {
        animation: containerOpen 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
      }

      @keyframes containerOpen {
        0% {
          transform: scale(0.8) translateY(30px);
          opacity: 0;
        }
        100% {
          transform: scale(1) translateY(0);
          opacity: 1;
        }
      }
    }
  `]
})
export class ChatbotComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('inputField') inputField!: ElementRef;

  messages = signal<ChatMessage[]>([]);
  isOpen = signal(false);
  isTyping = signal(false);
  userInput = '';
  hasOpenedOnce = false;

  private shouldScroll = false;

  constructor(private chatbotService: ChatbotService) {}

  ngOnInit(): void {
    // Ouvrir automatiquement le chatbot après 2.5 secondes
    setTimeout(() => {
      if (!this.hasOpenedOnce) {
        this.openChat();
      }
    }, 2500);
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  toggleChat(): void {
    if (this.isOpen()) {
      this.closeChat();
    } else {
      this.openChat();
    }
  }

  openChat(): void {
    this.isOpen.set(true);
    this.hasOpenedOnce = true;
    
    // Ajouter le message de bienvenue si c'est la première ouverture
    if (this.messages().length === 0) {
      const welcomeMessage = this.chatbotService.getWelcomeMessage();
      this.messages.set([welcomeMessage]);
    }
    
    this.shouldScroll = true;
    
    // Focus sur l'input après ouverture
    setTimeout(() => {
      if (this.inputField) {
        this.inputField.nativeElement.focus();
      }
    }, 350);
  }

  closeChat(): void {
    this.isOpen.set(false);
  }

  sendMessage(): void {
    const messageText = this.userInput.trim();
    if (!messageText || this.isTyping()) return;

    // Ajouter le message utilisateur
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      content: messageText,
      sender: 'user',
      timestamp: new Date()
    };

    this.messages.update(msgs => [...msgs, userMessage]);
    this.userInput = '';
    this.shouldScroll = true;

    // Simuler la frappe du bot
    this.isTyping.set(true);

    // Répondre après un délai
    setTimeout(() => {
      const botResponse = this.chatbotService.processMessage(messageText);
      this.messages.update(msgs => [...msgs, botResponse]);
      this.isTyping.set(false);
      this.shouldScroll = true;
    }, 700 + Math.random() * 600);
  }

  sendQuickReply(reply: string): void {
    // Ajouter le message utilisateur (quick reply)
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      content: reply,
      sender: 'user',
      timestamp: new Date()
    };

    this.messages.update(msgs => [...msgs, userMessage]);
    this.shouldScroll = true;

    // Simuler la frappe du bot
    this.isTyping.set(true);

    // Répondre après un délai
    setTimeout(() => {
      const botResponse = this.chatbotService.handleQuickReply(reply);
      this.messages.update(msgs => [...msgs, botResponse]);
      this.isTyping.set(false);
      this.shouldScroll = true;
    }, 500 + Math.random() * 400);
  }

  formatMessage(content: string): string {
    // Convertir le markdown basique en HTML
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>')
      .replace(/•/g, '&bull;');
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  isLastBotMessage(message: ChatMessage): boolean {
    const msgs = this.messages();
    const lastBotMessage = [...msgs].reverse().find(m => m.sender === 'bot');
    return lastBotMessage?.id === message.id;
  }

  trackByMessageId(index: number, message: ChatMessage): string {
    return message.id;
  }

  private scrollToBottom(): void {
    try {
      const container = this.messagesContainer?.nativeElement;
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    } catch (err) {
      console.error('Scroll error:', err);
    }
  }
}
